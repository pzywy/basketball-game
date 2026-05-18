import {Application, Container, Graphics} from "pixi.js";
import {Bodies, Body, World} from "matter-js";
import {GameLayout} from "./Layout";
import {GAME_CONFIG, getDifficultySettings} from "./GameConfig";
import {clamp} from "./utils/math";
import {drawHalfEllipse} from "./utils/drawHalfEllipse";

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
    //TODO not all of this constants are used
    private rimBodySize = 10;
    private sensorBodyWidth = 80;
    private sensorBodyHeight = 5;
    private currentRimWidth = 80;

    constructor(
        private readonly app: Application,
        private readonly world: Matter.World,
        private layout: GameLayout
    ) {
        this.leftRim = Bodies.rectangle(0, 0, 10, 10, {isStatic: true});
        this.rightRim = Bodies.rectangle(0, 0, 10, 10, {isStatic: true});
        //TODO sensor should scale with rim width
        this.sensor = Bodies.rectangle(0, 0, 80, 5, {
            isStatic: true,
            isSensor: true
        });

        World.add(this.world, [
            this.leftRim,
            this.rightRim,
            this.sensor
        ]);

        //TODO we should have some configuration with zIndexes to keep track of it
        this.backLayer.zIndex = 5;
        this.frontLayer.zIndex = 30;
        this.backLayer.addChild(this.backboard, this.netBack, this.rimBack);
        this.frontLayer.addChild(this.netFront, this.rimFront);
        this.app.stage.addChild(this.backLayer, this.frontLayer);
        this.resize(layout);
    }

    resize(layout: GameLayout) {
        this.layout = layout;
        this.currentRimWidth = layout.hoop.rimWidth;
        this.resizePhysics();
        this.draw();
        this.setPosition(layout.hoop.x, layout.hoop.y);
    }

    //TODO when pausing and unpausing, now is absolute (should use delta) - need to fix it
    update(score: number, now: number) {
        const settings =
            getDifficultySettings(score);

        const nextRimWidth =
            this.getRimWidth(settings.hoopWidthInBallDiameters);

        if (nextRimWidth !== this.currentRimWidth) {
            this.currentRimWidth = nextRimWidth;
            this.resizePhysics();
            this.draw();
        }

        const xOffset =
            Math.sin(now * settings.horizontalSpeed)
            * settings.horizontalMove
            * this.layout.ballRadius;

        const yOffset =
            Math.sin(now * settings.verticalSpeed)
            * settings.verticalMove
            * this.layout.ballRadius;

        const nextX =
            clamp(
                this.layout.hoop.x + xOffset,
                this.currentRimWidth * 0.55,
                this.layout.width - this.currentRimWidth * 0.55
            );

        const nextY =
            clamp(
                this.layout.hoop.y + yOffset,
                this.layout.ballRadius * 2.2,
                this.layout.height * 0.42
            );

        this.setPosition(nextX, nextY);
    }

    setRimCollisionEnabled(enabled: boolean) {
        this.leftRim.isSensor = !enabled;
        this.rightRim.isSensor = !enabled;
    }

    private setPosition(x: number, y: number) {
        const {rimThickness} =
            this.layout.hoop;

        this.backLayer.x = x;
        this.backLayer.y = y;
        this.frontLayer.x = x;
        this.frontLayer.y = y;

        Body.setPosition(this.leftRim, {
            x: x - this.currentRimWidth / 2,
            y
        });

        Body.setPosition(this.rightRim, {
            x: x + this.currentRimWidth / 2,
            y
        });

        Body.setPosition(this.sensor, {
            x,
            y: y + rimThickness * 1.8
        });
    }

    //TODO this name seems off
    private resizePhysics() {
        const {rimThickness, sensorHeight} =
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
            this.currentRimWidth / this.sensorBodyWidth,
            sensorHeight / this.sensorBodyHeight
        );

        this.sensorBodyWidth = this.currentRimWidth;
        this.sensorBodyHeight = sensorHeight;
    }

    private getRimWidth(widthInBallDiameters: number) {
        const {initialWidthInBallDiameters, minWidthInBallDiameters} =
            GAME_CONFIG.hoop;

        const safeWidthInBallDiameters =
            clamp(
                widthInBallDiameters,
                minWidthInBallDiameters,
                initialWidthInBallDiameters
            );

        return this.layout.ballRadius * 2 * safeWidthInBallDiameters;
    }

    private draw() {
        const {rimThickness} =
            this.layout.hoop;

        const rimWidth =
            this.currentRimWidth;

        const boardWidth =
            rimWidth * 1.65;

        const boardHeight =
            rimWidth * 1.15;
        this.backboard
            .clear()
            .roundRect(
                -boardWidth * 0.5,
                -boardHeight * 0.70,
                boardWidth,
                boardHeight,
                8
            )
            .fill({color: 0xf7fbff, alpha: 0.82})
            .stroke({width: 4, color: 0x5d7890})
            .roundRect(
                -boardWidth * 0.25,
                -boardHeight * 0.47,
                boardWidth * 0.5,
                boardHeight * 0.4,
                4
            )
            .stroke({width: 3, color: 0xc3532f});

        this.rimBack
            .clear()
            .ellipse(0, 0, rimWidth / 2, rimThickness)
            .stroke({width: Math.max(4, rimThickness * 0.72), color: 0x9f2f18});

        drawHalfEllipse(
            this.rimFront,
            rimWidth / 2,
            rimThickness
        ).stroke({
            width: Math.max(4, rimThickness * 0.82),
            color: 0x9f2f18
        });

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
