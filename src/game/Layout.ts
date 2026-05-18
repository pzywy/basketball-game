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
        clamp(shortestSide / 390, 0.82, 1.28);

    const ballRadius =
        clamp(shortestSide * 0.087, 30, 46);

    const rimWidth =
        ballRadius * 3.15;

    const hoopX =
        width / 2;

    const hoopY =
        clamp(height * 0.2, ballRadius * 3.2, height * 0.3);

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
            x: width / 2,
            y: height - ballRadius * 3.6
        },
        floorHeight: Math.max(36, ballRadius * 1.15)
    };
}
