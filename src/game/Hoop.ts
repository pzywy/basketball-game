import {Application, Container, Graphics} from "pixi.js";
import {Bodies, Body, World} from "matter-js";
import {GameLayout} from "./Layout";

export class Hoop {
    readonly leftRim: Body;
    readonly rightRim: Body;
    readonly sensor: Body;

    private readonly backLayer = new Container();
    private readonly frontLayer = new Container();
    private readonly backboard = new Graphics();
    private readonly rimBack = new Graphics();
    private readonly rimFront = new Graphics();
    private readonly netBack = new Graphics();
    private readonly netFront = new Graphics();
    private rimBodySize = 10;
    private sensorBodyWidth = 80;
    private sensorBodyHeight = 5;

    constructor(
        private readonly app: Application,
        private readonly world: Matter.World,
        private layout: GameLayout
    ) {
        this.leftRim = Bodies.rectangle(0, 0, 10, 10, {isStatic: true});
        this.rightRim = Bodies.rectangle(0, 0, 10, 10, {isStatic: true});
        this.sensor = Bodies.rectangle(0, 0, 80, 5, {
            isStatic: true,
            isSensor: true
        });

        World.add(this.world, [
            this.leftRim,
            this.rightRim,
            this.sensor
        ]);

        this.backLayer.zIndex = 5;
        this.frontLayer.zIndex = 30;
        this.backLayer.addChild(this.backboard, this.netBack, this.rimBack);
        this.frontLayer.addChild(this.netFront, this.rimFront);
        this.app.stage.addChild(this.backLayer, this.frontLayer);
        this.resize(layout);
    }

    resize(layout: GameLayout) {
        this.layout = layout;
        this.resizePhysics();
        this.draw();
        this.setX(layout.hoop.x);
    }

    update(score: number, now: number) {
        if (score < 10) {
            return;
        }

        const offset =
            Math.sin(now * 0.002) * this.layout.ballRadius * 2.1;

        this.setX(this.layout.hoop.x + offset);
    }

    setRimCollisionEnabled(enabled: boolean) {
        this.leftRim.isSensor = !enabled;
        this.rightRim.isSensor = !enabled;
    }

    private setX(x: number) {
        const {y, rimWidth, rimThickness} =
            this.layout.hoop;

        this.backLayer.x = x;
        this.backLayer.y = y;
        this.frontLayer.x = x;
        this.frontLayer.y = y;

        Body.setPosition(this.leftRim, {
            x: x - rimWidth / 2,
            y
        });

        Body.setPosition(this.rightRim, {
            x: x + rimWidth / 2,
            y
        });

        Body.setPosition(this.sensor, {
            x,
            y: y + rimThickness * 1.8
        });
    }

    private resizePhysics() {
        const {rimWidth, rimThickness, sensorHeight} =
            this.layout.hoop;

        const rimBodySize =
            Math.max(10, rimThickness * 1.7);

        const rimScale =
            rimBodySize / this.rimBodySize;

        Body.scale(this.leftRim, rimScale, rimScale);
        Body.scale(this.rightRim, rimScale, rimScale);
        this.rimBodySize = rimBodySize;

        Body.scale(
            this.sensor,
            rimWidth / this.sensorBodyWidth,
            sensorHeight / this.sensorBodyHeight
        );

        this.sensorBodyWidth = rimWidth;
        this.sensorBodyHeight = sensorHeight;
    }

    private draw() {
        const {rimWidth, rimThickness} =
            this.layout.hoop;

        const boardWidth =
            rimWidth * 1.65;

        const boardHeight =
            rimWidth * 1.15;

        this.backboard
            .clear()
            .roundRect(
                -boardWidth * 0.35,
                -boardHeight * 0.98,
                boardWidth,
                boardHeight,
                8
            )
            .fill({color: 0xf7fbff, alpha: 0.82})
            .stroke({width: 4, color: 0x5d7890})
            .roundRect(
                -rimWidth * 0.24,
                -boardHeight * 0.68,
                rimWidth * 0.58,
                boardHeight * 0.42,
                4
            )
            .stroke({width: 3, color: 0xc3532f});

        this.rimBack
            .clear()
            .ellipse(0, 0, rimWidth / 2, rimThickness)
            .stroke({width: Math.max(4, rimThickness * 0.72), color: 0x9f2f18});

        this.rimFront
            .clear()
            .moveTo(-rimWidth / 2, 0)
            .lineTo(rimWidth / 2, 0)
            .stroke({width: Math.max(4, rimThickness * 0.82), color: 0xff6b35});

        this.netBack.clear();
        this.netFront.clear();

        const netTop =
            rimThickness * 0.65;

        const netBottom =
            this.layout.ballRadius * 1.45;

        const strandCount =
            6;

        for (let i = 0; i <= strandCount; i++) {
            const t =
                i / strandCount;

            const topX =
                -rimWidth / 2 + rimWidth * t;

            const bottomX =
                -rimWidth * 0.28 + rimWidth * 0.56 * t;

            const target =
                i % 2 === 0
                    ? this.netFront
                    : this.netBack;

            target
                .moveTo(topX, netTop)
                .lineTo(bottomX, netBottom)
                .stroke({width: 2, color: 0xf4f7fb, alpha: 0.82});
        }

        this.netFront
            .moveTo(-rimWidth * 0.38, netBottom * 0.48)
            .lineTo(rimWidth * 0.38, netBottom * 0.48)
            .stroke({width: 2, color: 0xf4f7fb, alpha: 0.6});
    }
}
