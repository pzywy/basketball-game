export const GAME_CONFIG = {
    game: {
        gravity: 1.2,
    },
    layout: {
        baseWidth: 390,
        minScale: 0.9,
        maxScale: 1.4,
        ballRadiusByWidth: 0.16,
        minBallRadius: 54,
        maxBallRadius: 86,
        hoopYByHeight: 0.18,
        minHoopYInBallRadii: 2.55,
        maxHoopYByHeight: 0.32,
        ballSpawnBottomOffsetInRadii: 2.65,
        floorHeightInRadii: 0.95,
        minFloorHeight: 42
    },
    hoop: {
        initialWidthInBallDiameters: 1.5,
        minWidthInBallDiameters: 1.1,
        rimThicknessInBallRadii: 0.22,
        sensorHeightInBallRadii: 0.16,
        minSensorHeight: 5
    },
    shot: {
        force: 0.06,
        verticalBoost: 2.05,
        spin: 0.0018,
        minYVelocity: 20,
        maxYVelocity: 40,
    },
    difficulty: {
        slowHorizontalSpeed: 0.0015,
        fastHorizontalSpeed: 0.0027,
        sinusSpeed: 0.003,
        horizontalMoveInBallRadii: 1.15,
        fastHorizontalMoveInBallRadii: 1.55,
        verticalMoveInBallRadii: 0.95,
        sinusHorizontalMoveInBallRadii: 1.65,
        sinusVerticalMoveInBallRadii: 0.9,
        shrinkWidthInBallDiameters: 1.25
    }
} as const;

export interface DifficultySettings {
    horizontalMove: number;
    verticalMove: number;
    horizontalSpeed: number;
    verticalSpeed: number;
    hoopWidthInBallDiameters: number;
}

export function getDifficultySettings(score: number): DifficultySettings {
    const {difficulty, hoop} =
        GAME_CONFIG;

    const scoreMod = 5;

    if (score >= 5 * scoreMod) {
        return {
            horizontalMove: difficulty.sinusHorizontalMoveInBallRadii,
            verticalMove: difficulty.sinusVerticalMoveInBallRadii,
            horizontalSpeed: difficulty.sinusSpeed,
            verticalSpeed: difficulty.sinusSpeed * 1.27,
            hoopWidthInBallDiameters: hoop.minWidthInBallDiameters
        };
    }

    if (score >= 4 * scoreMod) {
        return {
            horizontalMove: difficulty.fastHorizontalMoveInBallRadii,
            verticalMove: difficulty.verticalMoveInBallRadii,
            horizontalSpeed: difficulty.fastHorizontalSpeed,
            verticalSpeed: difficulty.fastHorizontalSpeed * 1.17,
            hoopWidthInBallDiameters: difficulty.shrinkWidthInBallDiameters
        };
    }

    if (score >= 3 * scoreMod) {
        return {
            horizontalMove: difficulty.fastHorizontalMoveInBallRadii,
            verticalMove: difficulty.verticalMoveInBallRadii,
            horizontalSpeed: difficulty.fastHorizontalSpeed,
            verticalSpeed: difficulty.fastHorizontalSpeed * 1.17,
            hoopWidthInBallDiameters: hoop.initialWidthInBallDiameters
        };
    }

    if (score >= 2 * scoreMod) {
        return {
            horizontalMove: difficulty.fastHorizontalMoveInBallRadii,
            verticalMove: 0,
            horizontalSpeed: difficulty.fastHorizontalSpeed,
            verticalSpeed: 0,
            hoopWidthInBallDiameters: hoop.initialWidthInBallDiameters
        };
    }

    if (score >= 1 * scoreMod) {
        return {
            horizontalMove: difficulty.horizontalMoveInBallRadii,
            verticalMove: 0,
            horizontalSpeed: difficulty.slowHorizontalSpeed,
            verticalSpeed: 0,
            hoopWidthInBallDiameters: hoop.initialWidthInBallDiameters
        };
    }

    return {
        horizontalMove: 0,
        verticalMove: 0,
        horizontalSpeed: 0,
        verticalSpeed: 0,
        hoopWidthInBallDiameters: hoop.initialWidthInBallDiameters
    };
}
