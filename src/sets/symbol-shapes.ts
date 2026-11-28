// Shapes the symbols and marks of the digit sets are drawn with (symbols.ts, marks.ts): elliptical arcs, small rings,
// and the shared types that describe where a set's digits stand.
import { DEGREE } from '../geometry/math.ts';
import { cubic, roundedPolyline } from '../geometry/strokes.ts';
import type { Point, Stroke } from '../types.ts';

/** Where a set's digits stand (middle of the line) and how its corners look. */
export interface SymbolStyle {
  left: number;
  right: number;
  top: number;
  bottom: number;
  /** `'round'` = elliptical bowls; a number = rounded corners with that radius. */
  corners: 'round' | number;
}

/** The pieces of one symbol: piece 1, and the optional pieces 2 and 3 (left out = a copy of piece 1, invisible). */
export type SymbolPieces = [Stroke[], Stroke[]?, Stroke[]?];

/**
 * Part of an ellipse as cubics of at most 90° each. Angles in degrees (0 = right, 90 = down: y points down);
 * `endAngle > startAngle` runs clockwise on screen. Each cubic matches the ellipse at both ends (an exact circle's
 * quarter handles, stretched).
 */
export const ellipticArc = (centerX: number, centerY: number, radiusX: number, radiusY: number, startAngle: number, endAngle: number): Stroke[] => {
  const count = Math.max(1, Math.ceil(Math.abs(endAngle - startAngle) / 90 - 1e-9));
  const step = (endAngle - startAngle) / count;
  const handle = (4 / 3) * Math.tan((step * DEGREE) / 4);
  const pointAt = (angle: number): Point => [centerX + radiusX * Math.cos(angle * DEGREE), centerY + radiusY * Math.sin(angle * DEGREE)];
  const directionAt = (angle: number): Point => [-radiusX * Math.sin(angle * DEGREE), radiusY * Math.cos(angle * DEGREE)];
  return Array.from({ length: count }, (_, index) => {
    const from = startAngle + step * index;
    const to = from + step;
    const [startX, startY] = pointAt(from);
    const [endX, endY] = pointAt(to);
    const [startDirectionX, startDirectionY] = directionAt(from);
    const [endDirectionX, endDirectionY] = directionAt(to);
    return cubic(
      startX, startY,
      startX + handle * startDirectionX, startY + handle * startDirectionY,
      endX - handle * endDirectionX, endY - handle * endDirectionY,
      endX, endY,
    );
  });
};

/** A small closed loop (the rings of `%`, the `°`): a circle, or a rounded box for boxy sets — clockwise from the top. */
export const symbolRing = (style: SymbolStyle, centerX: number, centerY: number, radius: number): Stroke[] => {
  if (style.corners === 'round') return ellipticArc(centerX, centerY, radius, radius, -90, 270);
  const corner = Math.min(style.corners, radius);
  const [left, right, top, bottom] = [centerX - radius, centerX + radius, centerY - radius, centerY + radius];
  return roundedPolyline(
    [[centerX, top], [right, top], [right, bottom], [left, bottom], [left, top], [centerX, top]],
    [0, corner, corner, corner, corner, 0],
  );
};

/** Length of the bars of `+`, `-` and `=`: this share of the digits' height, but never wider than the digits. */
const BAR_SHARE = 0.55;

export const barHalfLength = ({ left, right, top, bottom }: SymbolStyle): number =>
  Math.min((bottom - top) * BAR_SHARE, right - left) / 2;
