import {Application, FederatedPointerEvent} from "pixi.js";
import {Point} from "./utils/math";

interface InputControllerOptions {
    canStartShot: () => boolean;
    onShot: (start: Point, end: Point) => void;
}

export class InputController {
    private startPoint: Point | null = null;

    constructor(
        private readonly app: Application,
        private readonly options: InputControllerOptions
    ) {
        this.app.stage.eventMode = "static";
        this.app.stage.hitArea = this.app.screen;

        this.app.stage.on("pointerdown", this.handlePointerDown);
        this.app.stage.on("pointerup", this.handlePointerUp);
        this.app.stage.on("pointerupoutside", this.handlePointerUp);
    }

    resize() {
        this.app.stage.hitArea = this.app.screen;
    }

    private readonly handlePointerDown = (event: FederatedPointerEvent) => {
        if (!this.options.canStartShot()) {
            this.startPoint = null;
            return;
        }

        this.startPoint = {
            x: event.global.x,
            y: event.global.y
        };
    };

    private readonly handlePointerUp = (event: FederatedPointerEvent) => {
        if (!this.startPoint) {
            return;
        }

        if (!this.options.canStartShot()) {
            this.startPoint = null;
            return;
        }

        this.options.onShot(this.startPoint, {
            x: event.global.x,
            y: event.global.y
        });

        this.startPoint = null;
    };
}
