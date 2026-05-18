import {BasketballGame}
    from "../src";

const canvas =
    document.querySelector(
        "#game"
    ) as HTMLCanvasElement;

const game =
    new BasketballGame(canvas);

game.start();
