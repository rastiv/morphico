// Face tab: the Look panel. The pupils follow the pointer (look()) and, optionally, the expression changes with the
// pointer's direction around the face — app code, not the library's.
import type { Face } from '../src/face/face.ts';
import type { FaceExpression } from '../src/face/expressions.ts';

/** One expression per 30° around the face, from the top, clockwise. */
const EXPRESSIONS_AROUND: readonly FaceExpression[] = [
  'normal', 'tired', 'angry', 'surprised', 'smiling', 'sad',
  'curious', 'suspicious', 'wonder', 'worried', 'excited', 'bored',
];

export interface FaceLookingControls {
  faceView: HTMLElement;
  faceTarget: HTMLElement;
  followCheckbox: HTMLInputElement;
  byDirectionCheckbox: HTMLInputElement;
  /** The face shown now (the page rebuilds it when creation-only options change). */
  currentFace(): Face;
  morphTo(state: FaceExpression): unknown;
  /** A checkbox changed: the Code panel shows the matching calls. */
  onChange(): void;
}

export const setUpFaceLooking = (controls: FaceLookingControls): void => {
  const { faceView, faceTarget, followCheckbox, byDirectionCheckbox } = controls;
  let shownSector = -1;

  document.addEventListener('pointermove', (event) => {
    if (faceView.hidden || !followCheckbox.checked) return;
    controls.currentFace().look(event.clientX, event.clientY);
    if (!byDirectionCheckbox.checked) return;
    const faceBox = faceTarget.getBoundingClientRect();
    const offsetX = event.clientX - (faceBox.left + faceBox.width / 2);
    const offsetY = event.clientY - (faceBox.top + faceBox.height / 2);
    // close to the middle the direction jumps around: keep the expression
    if (Math.hypot(offsetX, offsetY) < faceBox.width / 4) return;
    const angleFromTop = (Math.atan2(offsetX, -offsetY) * 180 / Math.PI + 360) % 360;
    const sector = Math.floor(angleFromTop / 30);
    if (sector === shownSector) return;
    shownSector = sector;
    controls.morphTo(EXPRESSIONS_AROUND[sector]);
  });

  followCheckbox.onchange = () => {
    byDirectionCheckbox.disabled = !followCheckbox.checked;
    if (!followCheckbox.checked) controls.currentFace().look();
    controls.onChange();
  };
  byDirectionCheckbox.onchange = () => {
    shownSector = -1;
    controls.onChange();
  };
  byDirectionCheckbox.disabled = true;
};
