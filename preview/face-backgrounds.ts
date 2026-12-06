// Face tab: the background swatches on the stage. They show only with transparent pupils — the stage's background is
// what shows through the pupils, so trying a few makes the holes obvious. The backgrounds themselves are CSS
// (index.html, `data-background` on the stage and on each swatch).
const DEFAULT_BACKGROUND = 'default';

export interface FaceStageBackgrounds {
  /** Show the swatches and the chosen background (transparent pupils), or hide them and go back to the default. */
  setShown(shown: boolean): void;
}

export const createFaceStageBackgrounds = (stage: HTMLElement, swatches: HTMLElement): FaceStageBackgrounds => {
  let chosenBackground = DEFAULT_BACKGROUND;
  let shown = false;

  const update = (): void => {
    swatches.hidden = !shown;
    stage.dataset.background = shown ? chosenBackground : DEFAULT_BACKGROUND;
    for (const swatch of swatches.querySelectorAll<HTMLButtonElement>('button')) {
      swatch.classList.toggle('active', swatch.dataset.background === chosenBackground);
    }
  };

  swatches.onclick = (event) => {
    const swatch = (event.target as Element).closest<HTMLButtonElement>('button[data-background]');
    if (!swatch) return;
    chosenBackground = swatch.dataset.background ?? DEFAULT_BACKGROUND;
    update();
  };
  update();

  return {
    setShown(isShown) {
      shown = isShown;
      update();
    },
  };
};
