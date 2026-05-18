import {clamp, Point} from "./utils/math";
import {GAME_CONFIG} from "./GameConfig";

//TODO on pwa there is an issue with layout - top of the page is overlayed by phone UI. How to fix it?
//TODO move types to seperate file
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

    const {layout, hoop} =
        GAME_CONFIG;

    const scale =
        clamp(shortestSide / layout.baseWidth, layout.minScale, layout.maxScale);

    const ballRadius =
        clamp(
            shortestSide * layout.ballRadiusByWidth,
            layout.minBallRadius,
            layout.maxBallRadius
        );

    const rimWidth =
        ballRadius * 2 * hoop.initialWidthInBallDiameters;

    const hoopX =
        width / 2;

    const hoopY =
        clamp(
            height * layout.hoopYByHeight,
            ballRadius * layout.minHoopYInBallRadii,
            height * layout.maxHoopYByHeight
        );

    return {
        width,
        height,
        scale,
        ballRadius,
        hoop: {
            x: hoopX,
            y: hoopY,
            rimWidth,
            rimThickness: ballRadius * hoop.rimThicknessInBallRadii,
            sensorHeight: Math.max(
                hoop.minSensorHeight,
                ballRadius * hoop.sensorHeightInBallRadii
            )
        },
        ballSpawn: {
            x: width / 2,
            y: height - ballRadius * layout.ballSpawnBottomOffsetInRadii
        },
        floorHeight: Math.max(
            layout.minFloorHeight,
            ballRadius * layout.floorHeightInRadii
        )
    };
}
