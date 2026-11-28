// The wink reaction of face(): one eye closes into the happy arc of the 'wink-left' / 'wink-right' expressions — on top
// of any expression — and the face plays along: the brow on that side drops (after a small lift), the other brow rises a
// little, the other eye narrows as the cheek pushes up, the mouth corner on that side lifts and the head tilts towards
// the winking eye. The expression keeps its mood (user, 2026-11-28): on a smile the lifted corner is a half smile, on an
// angry face a twitch — an earlier lean towards 'smiling' made every wink cheerful. Tense expressions
// (SQUEEZED_WINK_EXPRESSIONS) shut the eye tight instead of into the happy arc. Left / right = as seen.
import type { Point } from '../types.ts';
import { band } from './band.ts';
import { keyframeValueAt } from './keyframes.ts';
import type { Keyframes } from './keyframes.ts';
import type { FaceExpression } from './expressions.ts';
import type { FacePieces } from './pieces.ts';
import type { ReactionPose } from './reactions.ts';
import { boxCentre, boxHalfSize } from './transforms.ts';

export type WinkSide = 'left' | 'right';

/** Expressions that wink with the eye squeezed shut (a flat, thick line along the lid), not the happy arc (∩). */
export const SQUEEZED_WINK_EXPRESSIONS: readonly FaceExpression[] = ['angry', 'irritated', 'disgusted', 'scornful', 'tired', 'bored'];

/** One eye closing: which one, and how far (0 = open as drawn, 1 = shut). */
export interface Wink {
  side: WinkSide;
  amount: number;
}

// the eye closes quickly, stays shut for a moment, opens a little slower
const CLOSING: Keyframes = [[0, 0], [0.1, 0], [0.3, 1], [0.64, 1], [0.86, 0], [1, 0]];
// the brow lifts a little first, drops with the eye, comes back up slightly past rest
const BROW: Keyframes = [[0, 0], [0.1, -0.25], [0.3, 1], [0.64, 1], [0.88, -0.12], [1, 0]];

/** The pose of a wink at `progress` 0…1 of it. */
export const winkPoseAt = (side: WinkSide, progress: number): ReactionPose => {
  const direction = side === 'right' ? 1 : -1;
  const closing = keyframeValueAt(CLOSING, progress);
  const brow = keyframeValueAt(BROW, progress);
  const winkingBrow: Point = [0, 1.4 * brow];
  const otherBrow: Point = [0, -0.35 * brow];
  const still: Point = [0, 0];
  return {
    shifts: {
      leftBrow: side === 'left' ? winkingBrow : otherBrow,
      rightBrow: side === 'right' ? winkingBrow : otherBrow,
      leftEye: still, rightEye: still, leftPupil: still, rightPupil: still,
      mouth: [0.3 * direction * closing, 0],
    },
    scaleX: 1, scaleY: 1, tilt: 3 * direction * brow, openness: 1,
    mood: 'normal', moodAmount: 0,
    wink: { side, amount: closing },
  };
};

/** The happy closed eye (∩) where `eye` is: as wide as most of it, a little below its middle. */
const closedEyeAt = (eye: Point[]): Point[] => {
  const [centreX, centreY] = boxCentre(eye);
  const [halfWidth, halfHeight] = boxHalfSize(eye);
  const lineY = centreY + 0.19 * halfHeight;
  return band({
    from: [centreX - 0.76 * halfWidth, lineY], to: [centreX + 0.76 * halfWidth, lineY],
    bend: 0.33 * halfWidth, thickness: 1.6, endShare: 0.7,
  });
};

/** How steep the eye's upper lid is (y per x, from its highest point on the left half to the one on the right). */
const lidSlopeOf = (eye: Point[]): number => {
  const [centreX] = boxCentre(eye);
  const highestOf = (points: Point[]): Point => points.reduce((highest, point) => (point[1] < highest[1] ? point : highest));
  const [leftX, leftY] = highestOf(eye.filter(([x]) => x < centreX));
  const [rightX, rightY] = highestOf(eye.filter(([x]) => x >= centreX));
  return rightX - leftX > 0.1 ? (rightY - leftY) / (rightX - leftX) : 0;
};

/** The eye squeezed shut where `eye` is: a thick, nearly flat line sagging a little, tilted half as much as its lid. */
const squeezedEyeAt = (eye: Point[]): Point[] => {
  const [centreX, centreY] = boxCentre(eye);
  const [halfWidth, halfHeight] = boxHalfSize(eye);
  const reach = 0.8 * halfWidth;
  const rise = Math.max(-0.6, Math.min(0.6, 0.5 * lidSlopeOf(eye))) * reach;
  const lineY = centreY + 0.1 * halfHeight;
  return band({
    from: [centreX - reach, lineY - rise], to: [centreX + reach, lineY + rise],
    bend: -0.1 * halfWidth, thickness: 1.9, endShare: 0.6,
  });
};

/**
 * The face with one eye closing by `amount` (into the happy arc, or `squeezed` shut), the other eye narrowed and the
 * mouth corner on that side lifted.
 */
export const winkedFace = (face: FacePieces, { side, amount }: Wink, squeezed: boolean): FacePieces => {
  if (amount <= 0) return face;
  const winkingEye = side === 'left' ? 'leftEye' : 'rightEye';
  const winkingPupil = side === 'left' ? 'leftPupil' : 'rightPupil';
  const otherEye = side === 'left' ? 'rightEye' : 'leftEye';
  const direction = side === 'right' ? 1 : -1;

  const closedEye = squeezed ? squeezedEyeAt(face[winkingEye]) : closedEyeAt(face[winkingEye]);
  const closingEye = face[winkingEye].map(([x, y], index): Point =>
    [x + (closedEye[index][0] - x) * amount, y + (closedEye[index][1] - y) * amount]);
  // the pupil is gone before the eye is shut (it would show as a spot in the closed arc)
  const pupilScale = Math.max(0, 1 - 1.4 * amount);
  const [pupilCentreX, pupilCentreY] = boxCentre(face[winkingPupil]);
  const shrunkPupil = face[winkingPupil].map(([x, y]): Point =>
    [pupilCentreX + (x - pupilCentreX) * pupilScale, pupilCentreY + (y - pupilCentreY) * pupilScale]);
  // the cheek pushes the other eye's lower edge up (more when the face is tense)
  const otherTop = Math.min(...face[otherEye].map(([, y]) => y));
  const narrowing = (squeezed ? 0.22 : 0.14) * amount;
  const narrowedEye = face[otherEye].map(([x, y]): Point => [x, otherTop + (y - otherTop) * (1 - narrowing)]);
  return {
    ...face, [winkingEye]: closingEye, [winkingPupil]: shrunkPupil, [otherEye]: narrowedEye,
    mouth: winkingMouth(face.mouth, direction, amount),
  };
};

/** A mouth this much wider than tall, or less, is round (an "o": surprised, curious). */
const ROUND_MOUTH_ASPECT = 1.3;

/**
 * The mouth during a wink: the corner on the winking side (`direction` 1 = right) lifts — a half smile or a twitch, by
 * the mouth it lifts — and the other stays. A round mouth has no corner (lifting one bent it into a drop, user
 * 2026-11-28): it shrinks a little into a flat ellipse instead.
 */
const winkingMouth = (mouth: Point[], direction: number, amount: number): Point[] => {
  const [centreX, centreY] = boxCentre(mouth);
  const [halfWidth, halfHeight] = boxHalfSize(mouth);
  if (halfWidth < ROUND_MOUTH_ASPECT * halfHeight) {
    const widthScale = 1 - 0.08 * amount;
    const heightScale = 1 - 0.3 * amount;
    return mouth.map(([x, y]): Point => [centreX + (x - centreX) * widthScale, centreY + (y - centreY) * heightScale]);
  }
  return mouth.map(([x, y]): Point => {
    const towardsCorner = Math.min(Math.max(((x - centreX) * direction) / Math.max(halfWidth, 0.1), 0), 1);
    return [x, y - 0.9 * amount * towardsCorner * towardsCorner];
  });
};
