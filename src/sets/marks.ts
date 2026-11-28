// The marks of the digit sets: `_` `|` `#` `*` `=` `(` `)` `[` `]` `°` (user's list, 2026-11-28). Like the symbols
// (symbols.ts) they are drawn from each set's own box and corner style: round sets (round, slim, handwritten) get
// elliptical parentheses, boxy sets (square, condensed) parentheses with rounded corners; `[` `]` have sharp corners
// everywhere. Every mark is at most three pieces, one continuous line each (see characters.ts); the straight ones are
// what a digit is pressed onto (flatten), like `-`.
// Text widths (text.ts): `_` `#` `*` `=` are as wide as a digit and morph with digits and symbols; `|` `(` `)` `[` `]`
// `°` are half as wide and morph with `.` `,` `:` and each other.
import { line, roundedPolyline } from '../geometry/strokes.ts';
import { barHalfLength, ellipticArc, symbolRing } from './symbol-shapes.ts';
import type { SymbolPieces, SymbolStyle } from './symbol-shapes.ts';
import type { Point, Stroke } from '../types.ts';

/** How far `|` `(` `)` `[` `]` reach above and below the digits, as a share of their height. */
const TALL_MARK_OVERHANG = 0.06;
/** How deep `(` `)` curve and `[` `]` reach sideways, as a share of the digits' height. */
const BRACKET_DEPTH = 0.17;

const pointBetween = ([fromX, fromY]: Point, [toX, toY]: Point, share: number): Point =>
  [fromX + (toX - fromX) * share, fromY + (toY - fromY) * share];

/** `_` `|` `#` `*` `=` `(` `)` `[` `]` `°` drawn in a set's style. */
export const markStrokes = (style: SymbolStyle): Record<string, SymbolPieces> => {
  const { left, right, top, bottom } = style;
  const width = right - left;
  const height = bottom - top;
  const middleY = (top + bottom) / 2;
  const round = style.corners === 'round';

  // _ : as wide as the digits, a little below them
  const underscoreY = bottom + height * 0.15;
  const underscore: SymbolPieces = [[line(left, underscoreY, right, underscoreY)]];

  // | ( ) [ ] : a little taller than the digits
  const tallTop = top - height * TALL_MARK_OVERHANG;
  const tallBottom = bottom + height * TALL_MARK_OVERHANG;
  const pipe: SymbolPieces = [[line(12, tallTop, 12, tallBottom)]];

  // = : two bars as long as `-`, around the middle
  const barHalf = barHalfLength(style);
  const equalsGap = height * 0.12;
  const equals: SymbolPieces = [
    [line(12 - barHalf, middleY - equalsGap, 12 + barHalf, middleY - equalsGap)],
    [line(12 - barHalf, middleY + equalsGap, 12 + barHalf, middleY + equalsGap)],
  ];

  // * : three arms through a centre in the upper part (as in type), each drawn left to right
  const starCenter: Point = [12, top + height * 0.32];
  const armLength = height * 0.2;
  const armAcross = armLength * Math.sin(Math.PI / 3);
  const armDown = armLength * Math.cos(Math.PI / 3);
  const [starX, starY] = starCenter;
  const asterisk: SymbolPieces = [
    [line(starX, starY - armLength, starX, starY + armLength)],
    [line(starX - armAcross, starY - armDown, starX + armAcross, starY + armDown)],
    [line(starX - armAcross, starY + armDown, starX + armAcross, starY - armDown)],
  ];

  // # : two bars across and two slightly slanted uprights; the uprights are one line: up the left one, back down to
  // the upper bar, along it (on top of the bar), up the right one and down it
  const hashBarY = height * 0.16;
  const hashBarHalf = width * 0.45;
  const uprightX = width * 0.2;
  const uprightHalf = height * 0.42;
  const slant = width * 0.08;
  const leftTop: Point = [12 - uprightX + slant, middleY - uprightHalf];
  const leftBottom: Point = [12 - uprightX - slant, middleY + uprightHalf];
  const rightTop: Point = [12 + uprightX + slant, middleY - uprightHalf];
  const rightBottom: Point = [12 + uprightX - slant, middleY + uprightHalf];
  const upperBarShare = (uprightHalf - hashBarY) / (2 * uprightHalf); // where the upper bar crosses an upright
  const leftCrossing = pointBetween(leftTop, leftBottom, upperBarShare);
  const rightCrossing = pointBetween(rightTop, rightBottom, upperBarShare);
  const segment = (from: Point, to: Point): Stroke => line(from[0], from[1], to[0], to[1]);
  const hash: SymbolPieces = [
    [line(12 - hashBarHalf, middleY - hashBarY, 12 + hashBarHalf, middleY - hashBarY)],
    [line(12 - hashBarHalf, middleY + hashBarY, 12 + hashBarHalf, middleY + hashBarY)],
    [
      segment(leftBottom, leftTop), segment(leftTop, leftCrossing), segment(leftCrossing, rightCrossing),
      segment(rightCrossing, rightTop), segment(rightTop, rightBottom),
    ],
  ];

  // ( ) : drawn from the top; round sets a part of an ellipse (60° on each side of its widest point), boxy sets a
  // bracket with round corners
  const depth = height * BRACKET_DEPTH;
  const outer = (side: -1 | 1) => 12 + (side * depth) / 2;
  const parenthesis = (side: -1 | 1): Stroke[] => {
    if (round) {
      const radiusX = 2 * depth;
      const radiusY = (tallBottom - tallTop) / 2 / Math.sin(Math.PI / 3);
      const centerX = outer(side) - side * radiusX;
      return side < 0
        ? ellipticArc(centerX, middleY, radiusX, radiusY, 240, 120)
        : ellipticArc(centerX, middleY, radiusX, radiusY, -60, 60);
    }
    const corner = depth * 0.85;
    return roundedPolyline(
      [[outer(-side as -1 | 1), tallTop], [outer(side), tallTop], [outer(side), tallBottom], [outer(-side as -1 | 1), tallBottom]],
      [0, corner, corner, 0],
    );
  };

  // [ ] : sharp corners, from the top
  const squareBracket = (side: -1 | 1): Stroke[] => {
    const inner = outer(-side as -1 | 1);
    return [
      line(inner, tallTop, outer(side), tallTop),
      line(outer(side), tallTop, outer(side), tallBottom),
      line(outer(side), tallBottom, inner, tallBottom),
    ];
  };

  // ° : a small ring at the top of the digits
  const degreeRadius = height * 0.12;
  const degree: SymbolPieces = [symbolRing(style, 12, top + degreeRadius, degreeRadius)];

  return {
    _: underscore, '|': pipe, '=': equals, '*': asterisk, '#': hash,
    '(': [parenthesis(-1)], ')': [parenthesis(1)], '[': [squareBracket(-1)], ']': [squareBracket(1)], '°': degree,
  };
};
