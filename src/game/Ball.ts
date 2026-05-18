import {Application, Graphics} from "pixi.js";
import {Bodies, Body, World} from "matter-js";
import {GameLayout} from "./Layout";
import {clamp, Point} from "./utils/math";
import {GAME_CONFIG} from "./GameConfig";

//TODO make ball slightly smaller, on the way up to simulate 'going away'. Remember to reset it on reset
//To consider (maybe make it as an option in GameConfig) - ball could slowly disappear instead of dropping after scoring
export class Ball {
    readonly body: Body;

    private readonly graphic: Graphics;
    private radius: number;

    constructor(
        private readonly app: Application,
        private readonly world: Matter.World,
        layout: GameLayout
    ) {
        this.radius = layout.ballRadius;

        this.graphic = new Graphics();
        this.graphic.zIndex = 40;
        this.draw();
        this.app.stage.addChild(this.graphic);

        this.body = Bodies.circle(
            layout.ballSpawn.x,
            layout.ballSpawn.y,
            this.radius,
            {
                friction: 0.3,
                restitution: 0.72,
                frictionAir: 0.012,
                density: 0.002
            }
        );

        World.add(this.world, this.body);
    }

    resize(layout: GameLayout) {
        const nextRadius =
            layout.ballRadius;

        const scale =
            nextRadius / this.radius;

        this.radius = nextRadius;
        Body.scale(this.body, scale, scale);
        this.draw();
    }

    renderAboveHoop() {
        this.graphic.zIndex = 40;
    }

    renderInsideHoop() {
        this.graphic.zIndex = 10;
    }

    shootFromDrag(start: Point, end: Point, layout: GameLayout) {
        const dx =
            end.x - start.x;

        const dy =
            start.y - end.y;

        const {shot,} =
            GAME_CONFIG;

        const force =
            shot.force * layout.scale;

        const velocityY = dy > 0 ? clamp(dy * force * shot.verticalBoost, shot.minYVelocity, shot.maxYVelocity) : 0;

        Body.setVelocity(this.body, {
            x: dx * force,
            y: -velocityY
        });

        Body.setAngularVelocity(this.body, dx * shot.spin);
    }

    slowAfterScore() {
        Body.setVelocity(this.body, {
            x: this.body.velocity.x * 0.2,
            y: Math.max(1.2, this.body.velocity.y * 0.22)
        });

        Body.setAngularVelocity(
            this.body,
            this.body.angularVelocity * 0.25
        );
    }

    respawn(layout: GameLayout) {
        this.renderAboveHoop();

        Body.setPosition(this.body, layout.ballSpawn);

        Body.setVelocity(this.body, {
            x: 0,
            y: 0
        });

        Body.setAngularVelocity(this.body, 0);
        Body.setAngle(this.body, 0);
    }

    update() {
        this.graphic.x =
            this.body.position.x;

        this.graphic.y =
            this.body.position.y;

        this.graphic.rotation =
            this.body.angle;
    }

    private draw() {
        const r =
            this.radius;

        this.graphic
            .clear()
            .circle(0, 0, r)
            .fill(0xf28f18)
            .circle(-r * 0.24, -r * 0.32, r * 0.28)
            .fill({color: 0xffb14a, alpha: 0.45})
            .circle(0, 0, r)
            .stroke({width: Math.max(2, r * 0.075), color: 0x402214})
            .moveTo(-r, 0)
            .bezierCurveTo(-r * 0.34, -r * 0.12, r * 0.34, -r * 0.12, r, 0)
            .stroke({width: Math.max(1.5, r * 0.052), color: 0x3a2116})
            .moveTo(-r, 0)
            .bezierCurveTo(-r * 0.34, r * 0.12, r * 0.34, r * 0.12, r, 0)
            .stroke({width: Math.max(1.5, r * 0.052), color: 0x3a2116})
            .moveTo(0, -r)
            .bezierCurveTo(-r * 0.2, -r * 0.36, -r * 0.2, r * 0.36, 0, r)
            .stroke({width: Math.max(1.5, r * 0.052), color: 0x3a2116})
            .moveTo(0, -r)
            .bezierCurveTo(r * 0.2, -r * 0.36, r * 0.2, r * 0.36, 0, r)
            .stroke({width: Math.max(1.5, r * 0.052), color: 0x3a2116});
    }
}
