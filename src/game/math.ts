import {Graphics} from "pixi.js";

export function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(max, value));
}

export interface Point {
    x: number;
    y: number;
}


export function drawHalfEllipse(
    g: Graphics,
    rx: number,
    ry: number,
    bottom = true
) {
    const k = 0.5523;
    const cx = rx * k;
    const cy = ry * k;
    const y = bottom ? ry : -ry;
    const cyDir = bottom ? cy : -cy;

    return g
        .clear()
        .moveTo(-rx, 0)
        .bezierCurveTo(-rx, cyDir, -cx, y, 0, y)
        .bezierCurveTo(cx, y, rx, cyDir, rx, 0);
}
