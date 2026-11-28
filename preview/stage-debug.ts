// The Inspect layers of the stage: the 24×24 grid, and every segment of the shape with its control handles.
import { pieceLengthOf } from '../src/geometry/pairs.ts';
import { splitPieces, toSegments } from '../src/geometry/path-numbers.ts';
import type { PathNumbers } from '../src/types.ts';
import { current } from './current.ts';
import { elementById } from './page.ts';

const debugLayer = elementById<SVGGElement>('debug-layer');
const gridLayer = elementById<SVGGElement>('grid-layer');

/** Every segment in its own color, with control handles; the white dot marks each piece's start point. */
export function renderDebug(path: PathNumbers): void {
  debugLayer.innerHTML = splitPieces(path, pieceLengthOf(current.iconSet)).map((piece) => {
    const segments = toSegments(piece);
    return segments.map(([start, control1, control2, end], segmentIndex) => {
      const color = `hsl(${(segmentIndex * 360) / segments.length} 85% 65%)`;
      return `<path d="M${start} C${control1} ${control2} ${end}" stroke="${color}" stroke-width="0.6"/>`
        + `<path d="M${start} L${control1} M${end} L${control2}" stroke="${color}" stroke-width="0.06" opacity="0.7"/>`
        + `<circle cx="${control1[0]}" cy="${control1[1]}" r="0.18" fill="${color}"/>`
        + `<circle cx="${control2[0]}" cy="${control2[1]}" r="0.18" fill="${color}"/>`
        + `<circle cx="${end[0]}" cy="${end[1]}" r="0.28" fill="var(--bg)" stroke="${color}" stroke-width="0.1"/>`;
    }).join('') + `<circle cx="${piece[0]}" cy="${piece[1]}" r="0.45" fill="#fff"/>`;
  }).join('');
}

// 24×24 grid: a thin line every unit, stronger every 4 units, strongest through the center
gridLayer.innerHTML = Array.from({ length: 25 }, (_, position) => {
  const lineWidth = position === 12 ? 0.08 : position % 4 === 0 ? 0.05 : 0.02;
  return `<path d="M${position} 0V24M0 ${position}H24" stroke-width="${lineWidth}"/>`;
}).join('');

export const clearDebug = (): void => debugLayer.replaceChildren();
