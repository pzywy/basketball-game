import {Application, Graphics} from "pixi.js";
import {Bodies, Body, World} from "matter-js";
import {GameLayout} from "./Layout";

export class Court {
    private readonly background = new Graphics();
    private readonly floorGraphic = new Graphics();
    readonly floorBody: Body;

    constructor(
        private readonly app: Application,
        private readonly world: Matter.World,
        layout: GameLayout
    ) {
        this.floorBody = Bodies.rectangle(0, 0, 10, 10, {
            isStatic: true
        });

        World.add(this.world, this.floorBody);
        this.background.zIndex = 0;
        this.floorGraphic.zIndex = 1;
        this.app.stage.addChild(this.background, this.floorGraphic);
        this.resize(layout);
    }

    resize(layout: GameLayout) {
        const {width, height, floorHeight, ballRadius} =
            layout;

        this.background
            .clear()
            .rect(0, 0, width, height)
            .fill(0x182d3a)
            .rect(0, height * 0.62, width, height * 0.38)
            .fill(0xb97835)
            .moveTo(0, height * 0.62)
            .lineTo(width, height * 0.62)
            .stroke({width: 3, color: 0xf3d4a1, alpha: 0.9})
            .arc(width * 0.28, height + ballRadius * 1.1, ballRadius * 4.8, Math.PI, Math.PI * 2)
            .stroke({width: 3, color: 0xf3d4a1, alpha: 0.72})
            .circle(width * 0.28, height * 0.62, Math.max(3, ballRadius * 0.13))
            .fill(0xf3d4a1);

        this.floorGraphic
            .clear()
            .rect(0, height - floorHeight, width, floorHeight)
            .fill({color: 0x8e542b, alpha: 0.92});

        Body.setPosition(this.floorBody, {
            x: width / 2,
            y: height + floorHeight / 2
        });

        const currentWidth =
            this.floorBody.bounds.max.x - this.floorBody.bounds.min.x;

        const currentHeight =
            this.floorBody.bounds.max.y - this.floorBody.bounds.min.y;

        Body.scale(
            this.floorBody,
            width / currentWidth,
            floorHeight / currentHeight
        );
    }
}
