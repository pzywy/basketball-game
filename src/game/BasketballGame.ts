import {
    Application,
    FederatedPointerEvent,
    Graphics
} from "pixi.js";

import {
    Engine,
    Events,
    Runner,
    Bodies,
    Body,
    World
} from "matter-js";

export class BasketballGame {
    private canScore = true;

    private app!: Application;

    private engine!: Engine;

    private runner!: Runner;

    private ballGraphic!: Graphics;

    private ballBody!: Body;

    private basket!: Graphics;

    private leftRim!: Matter.Body;
    private rightRim!: Matter.Body;
    private basketSensor!: Matter.Body;

    private score = 0;

    private startX = 0;
    private startY = 0;

    async start() {

        this.app = new Application();

        await this.app.init({
            canvas: this.canvas,
            resizeTo: this.canvas
        });

        this.createPhysics();

        this.createBall();

        this.createBasket();

        this.setupScoreDetection()

        this.handleInputs();

        this.startLoop();

    }

    constructor(
        private canvas: HTMLCanvasElement
    ) {
    }

    private createPhysics() {

        this.engine = Engine.create();

        this.runner = Runner.create();

        Runner.run(
            this.runner,
            this.engine
        );

        const width = this.canvas.width
        const height = this.canvas.height
        const floorHeight = 40

        const floor = Bodies.rectangle(
            width / 2,
            height + floorHeight / 2,
            width,
            floorHeight,
            {
                isStatic: true
            }
        );

        World.add(
            this.engine.world,
            floor
        );

    }

    private createBall() {

        this.ballGraphic =
            new Graphics()
                .circle(0, 0, 30)
                .fill("orange");

        this.app.stage.addChild(
            this.ballGraphic
        );

        this.ballBody =
            Bodies.circle(
                300,
                500,
                30,
                {
                    restitution: .8
                }
            );

        World.add(
            this.engine.world,
            this.ballBody
        );

    }

    private createBasket() {

        const x = 600;
        const y = 250;

        this.leftRim = Bodies.rectangle(
            x - 50,
            y,
            10,
            10,
            {
                isStatic: true
            }
        );

        this.rightRim = Bodies.rectangle(
            x + 50,
            y,
            10,
            10,
            {
                isStatic: true
            }
        );

        this.basketSensor = Bodies.rectangle(
            x,
            y + 20,
            80,
            5,
            {
                isStatic: true,
                isSensor: true
            }
        );

        World.add(
            this.engine.world,
            [
                this.leftRim,
                this.rightRim,
                this.basketSensor
            ]
        );

        // prosta wizualizacja obręczy
        this.basket = new Graphics()
            .moveTo(-50, 0)
            .lineTo(50, 0)
            .stroke({
                width: 5,
                color: "red"
            });

        this.basket.x = x;
        this.basket.y = y;

        this.app.stage.addChild(
            this.basket
        );
    }

    private handleInputs() {

        this.app.stage.eventMode =
            "static";

        this.app.stage.hitArea =
            this.app.screen;

        this.app.stage.on(
            "pointerdown",
            e => {

                this.startX =
                    e.global.x;

                this.startY =
                    e.global.y;

            }
        );

        const release = (e: FederatedPointerEvent) => {

            const dx =
                e.global.x
                - this.startX;

            const dy =
                this.startY
                - e.global.y;

            const force = .02;

            Body.setVelocity(
                this.ballBody,
                {
                    x: dx * force,
                    y: -dy * force * 2
                }
            );

        };

        this.app.stage.on(
            "pointerup",
            release
        );

        this.app.stage.on(
            "pointerupoutside",
            release
        );

    }

    private startLoop() {

        this.app.ticker.add(() => {

            this.ballGraphic.x =
                this.ballBody.position.x;

            this.ballGraphic.y =
                this.ballBody.position.y;


            if (
                this.ballBody.position.y
                < this.basketSensor.position.y
            ) {

                this.canScore = true;

            }

            this.checkRespawn();

            this.updateBasket();

        });

    }

    private checkRespawn() {

        const x =
            this.ballBody.position.x;

        const y =
            this.ballBody.position.y;

        const w =
            this.canvas.width;

        const h =
            this.canvas.height;

        const offLeft =
            x < -100;

        const offRight =
            x > w + 100;

        const offBottom =
            y > h + 100;

        const tooHigh =
            y < -200;

        if (
            !tooHigh &&
            (
                offLeft
                || offRight
                || offBottom
            )
        ) {

            this.respawnBall();

        }

    }

    private updateBasket() {

        if (
            this.score < 10
        ) {
            return;
        }

        const offset =

            Math.sin(
                performance.now()
                * 0.002
            ) * 80;

        const x =
            600 + offset;

        this.basket.x = x;

        Body.setPosition(
            this.leftRim,
            {
                x: x - 50,
                y: 250
            }
        );

        Body.setPosition(
            this.rightRim,
            {
                x: x + 50,
                y: 250
            }
        );

        Body.setPosition(
            this.basketSensor,
            {
                x: x,
                y: 270
            }
        );

    }

    private respawnBall() {

        Body.setPosition(
            this.ballBody,
            {
                x:
                    this.canvas.width / 2,

                y:
                    this.canvas.height - 150
            }
        );

        Body.setVelocity(
            this.ballBody,
            {
                x: 0,
                y: 0
            }
        );

        Body.setAngularVelocity(
            this.ballBody,
            0
        );

    }

    private setupScoreDetection() {

        Events.on(
            this.engine,
            "collisionStart",
            (event) => {

                for (
                    const pair of event.pairs
                    ) {

                    const bodies = [
                        pair.bodyA,
                        pair.bodyB
                    ];

                    const collision =

                        bodies.includes(
                            this.ballBody
                        )

                        &&

                        bodies.includes(
                            this.basketSensor
                        );

                    if (
                        collision
                        && this.canScore
                    ) {

                        // tylko gdy piłka spada
                        if (
                            this.ballBody.velocity.y > 0
                        ) {

                            this.score++;

                            console.log(
                                "score",
                                this.score
                            );

                            this.canScore = false;

                        }

                    }

                }

            }
        );

    }
}
