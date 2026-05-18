import {Application, Text} from "pixi.js";
import Matter, {Engine, Events} from "matter-js";
import {Ball} from "./Ball";
import {Court} from "./Court";
import {Hoop} from "./Hoop";
import {InputController} from "./InputController";
import {createLayout, GameLayout} from "./Layout";
import {GAME_CONFIG} from "./GameConfig";

type BallState =
    "ready"
    | "shot"
    | "scored";

//TODO we need to prvent ball 'lock on the hoop' - either add some force that will make it always fall or make countdown on ball with no move and reset
//TODO very rare but sometimes ball scores double - we need to make sure it won't happen
//TODO we could add option to have 'lifes' - add this as gameConfig (-1 means infinite, as it is now) if other number, we have xBalls to use (represent it bellow score with small ball), after we run out of balls and fail to shoot we get game over and final score
//TODO sometimes ball stays long time on hoop (because hoop is moving), thing how to avoid that
export class BasketballGame {
    private readonly app = new Application();

    private engine!: Engine;
    private layout!: GameLayout;

    private ball!: Ball;
    private hoop!: Hoop;
    private court!: Court;
    private input!: InputController;
    private scoreText!: Text;

    private canScore = true;
    private score = 0;
    private activeDifficultyScore = 0;
    //TODO consider keeping ballState in Ball class
    private ballState: BallState = "ready";
    private floorResetAt: number | null = null;
    private paused = false;

    constructor(
        private readonly canvas: HTMLCanvasElement
    ) {
    }

    async start() {
        const resizeTarget =
            this.canvas.parentElement ?? this.canvas;

        await this.app.init({
            canvas: this.canvas,
            resizeTo: resizeTarget,
            antialias: true,
            backgroundAlpha: 1,
            resolution: Math.min(window.devicePixelRatio || 1, 2),
            autoDensity: true
        });

        this.layout = this.createCurrentLayout();
        this.app.stage.sortableChildren = true;
        this.createPhysics();
        this.createWorld();
        this.createScoreboard();
        this.setupScoreDetection();
        this.startLoop();

        window.addEventListener("resize", this.handleResize);
    }

    restart() {
        //TODO score could be moved to new class
        this.score = 0;
        this.activeDifficultyScore = 0;
        this.scoreText.text = "0";
        this.resetBall();
    }

    setPaused(paused: boolean) {
        this.paused = paused;
    }

    private createPhysics() {
        this.engine = Engine.create();
        this.engine.gravity.y = GAME_CONFIG.game.gravity;
    }

    private createWorld() {
        this.court = new Court(this.app, this.engine.world, this.layout);
        this.hoop = new Hoop(this.app, this.engine.world, this.layout);
        this.ball = new Ball(this.app, this.engine.world, this.layout);

        this.input = new InputController(this.app, {
            canStartShot: () => this.ballState === "ready",
            onShot: (start, end) => {
                this.ballState = "shot";
                this.ball.shootFromDrag(start, end, this.layout);
            }
        });
    }

    //TODO move scoreboard to independent file
    private createScoreboard() {
        this.scoreText = new Text({
            text: "0",
            style: {
                fill: 0xffffff,
                fontFamily: "Arial, sans-serif",
                fontSize: Math.max(24, this.layout.ballRadius * 0.86),
                fontWeight: "700"
            }
        });

        this.updateScorePosition()
        this.app.stage.addChild(this.scoreText);
    }

    private setupScoreDetection() {
        Events.on(this.engine, "collisionStart", (event: Matter.IEventCollision<Engine>) => {
            for (const pair of event.pairs) {
                const bodies = [
                    pair.bodyA,
                    pair.bodyB
                ];

                const scored =
                    bodies.includes(this.ball.body)
                    && bodies.includes(this.hoop.sensor)
                    && this.canScore
                    && this.ball.body.velocity.y > 0;

                if (scored) {
                    this.score++;
                    this.scoreText.text = String(this.score);
                    this.canScore = false;
                    this.ballState = "scored";
                    this.ball.slowAfterScore();
                }

                const hitFloorAfterShot =
                    this.ballState !== "ready"
                    && bodies.includes(this.ball.body)
                    && bodies.includes(this.court.floorBody)
                    && this.floorResetAt === null;

                if (hitFloorAfterShot) {
                    this.floorResetAt = performance.now() + 280;
                }
            }
        });
    }

    private startLoop() {
        this.app.ticker.add((ticker) => {
            if (this.paused) {
                return;
            }

            Engine.update(this.engine, ticker.deltaMS)

            const now =
                performance.now();

            if (this.ball.body.position.y < this.hoop.sensor.position.y) {
                this.canScore = true;
            }

            this.hoop.update(this.activeDifficultyScore, now);
            this.updateBallHoopInteraction();
            this.checkRespawn(now);
            this.ball.update();
        });
    }

    private updateBallHoopInteraction() {
        const movingUp =
            this.ball.body.velocity.y < 0;

        this.hoop.setRimCollisionEnabled(!movingUp);

        if (this.ballState === "scored") {
            this.ball.renderInsideHoop();
            return;
        }

        this.ball.renderAboveHoop();
    }

    private checkRespawn(now: number) {
        const {x, y} =
            this.ball.body.position;

        const offscreen =
            x < -this.layout.ballRadius * 4
            || x > this.layout.width + this.layout.ballRadius * 4
            || y > this.layout.height + this.layout.ballRadius * 4;

        //TODO moving ball on the floor should allow to change it's position, without resetting state. only letting it go should reset
        const rollingOnFloor =
            this.ballState !== "ready"
            && this.floorResetAt === null
            && y + this.layout.ballRadius >= this.layout.height - 2
            && Math.abs(this.ball.body.velocity.y) < 1.2;

        if (rollingOnFloor) {
            this.floorResetAt = now + 280;
        }

        if (
            offscreen
            || (
                this.floorResetAt !== null
                && now >= this.floorResetAt
            )
        ) {
            this.resetBall();
        }
    }

    private resetBall() {
        this.canScore = false;
        this.floorResetAt = null;
        this.activeDifficultyScore = this.score;
        this.ballState = "ready";
        this.hoop.setRimCollisionEnabled(true);
        this.ball.respawn(this.layout);
    }

    private readonly handleResize = () => {
        this.layout = this.createCurrentLayout();
        this.court.resize(this.layout);
        this.hoop.resize(this.layout);
        this.ball.resize(this.layout);
        this.resetBall();
        this.input.resize();

    };

    updateScorePosition() {
        this.scoreText.style.fontSize = Math.max(24, this.layout.ballRadius * 0.86);
        //TODO move this to configuration
        this.scoreText.x = 5;
        this.scoreText.y = 5;
    }

    private createCurrentLayout() {
        return createLayout(
            this.app.screen.width,
            this.app.screen.height
        );
    }
}
