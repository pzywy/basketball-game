import {clamp, Point} from "./math";

export interface GameLayout {
    width: number;
    height: number;
    scale: number;
    ballRadius: number;
    hoop: {
        x: number;
        y: number;
        rimWidth: number;
        rimThickness: number;
        sensorHeight: number;
    };
    ballSpawn: Point;
    floorHeight: number;
}

export function createLayout(width: number, height: number): GameLayout {
    const shortestSide =
        Math.min(width, height);

    const scale =
        clamp(shortestSide / 430, 0.82, 1.35);

    const ballRadius =
        clamp(shortestSide * 0.082, 30, 48);

    const rimWidth =
        ballRadius * 3.15;

    const hoopX =
        clamp(width * 0.72, rimWidth * 0.75, width - rimWidth * 0.58);

    const hoopY =
        clamp(height * 0.28, ballRadius * 3, height * 0.42);

    return {
        width,
        height,
        scale,
        ballRadius,
        hoop: {
            x: hoopX,
            y: hoopY,
            rimWidth,
            rimThickness: ballRadius * 0.22,
            sensorHeight: Math.max(5, ballRadius * 0.16)
        },
        ballSpawn: {
            x: clamp(width * 0.28, ballRadius * 1.6, width * 0.5),
            y: height - ballRadius * 3.3
        },
        floorHeight: Math.max(36, ballRadius * 1.15)
    };
}
