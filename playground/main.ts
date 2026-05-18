import {BasketballGame}
    from "../src";
import {registerServiceWorker}
    from "./registerServiceWorker";

registerServiceWorker();

const canvas =
    document.querySelector(
        "#game"
    ) as HTMLCanvasElement;

const game =
    new BasketballGame(canvas);

game.start();

//TODO panel should be inside game (here is just playground for testing) Make this as new class, make sure to make this open for adding more elements to click in menu

const menuToggle =
    document.querySelector(
        "#menu-toggle"
    ) as HTMLButtonElement;

const menuPanel =
    document.querySelector(
        "#menu-panel"
    ) as HTMLDivElement;

const restartButton =
    document.querySelector(
        "#restart-game"
    ) as HTMLButtonElement;

const setMenuOpen = (open: boolean) => {
    menuPanel.hidden = !open;
    game.setPaused(open);
    menuToggle.setAttribute(
        "aria-expanded",
        String(open)
    );
};

menuToggle.addEventListener("pointerdown", event => {
    event.stopPropagation();
});

menuPanel.addEventListener("pointerdown", event => {
    event.stopPropagation();
});

menuToggle.addEventListener("click", event => {
    event.stopPropagation();
    setMenuOpen(menuPanel.hidden);
});

restartButton.addEventListener("click", event => {
    event.stopPropagation();
    game.restart();
    setMenuOpen(false);
});
