// How far each character of a digit set reaches sideways from the middle of its cell (x 12), measured from the drawing.
// A character's ink may be wider than its cell (condensed digits are 8 wide in a cell of 8, plus their line): inside a
// line that only overlaps the gap, but at the line's ends it would stick out of the line's box, and a container with
// `overflow: hidden` would cut it off. text() pads the line by the most any character sticks out.
import { pieceLengthOf } from './geometry/pairs.ts';
import { shapesOf } from './morph.ts';
import type { IconSet, PathNumbers } from './types.ts';

/** Points sampled along every cubic segment to find how far it reaches. */
const SAMPLES_PER_SEGMENT = 12;

/** The largest distance from x 12 the centre line of `path` reaches. */
const reachOf = (path: PathNumbers, pieceLength: number): number => {
  let reach = 0;
  for (let pieceStart = 0; pieceStart < path.length; pieceStart += pieceLength) {
    let startX = path[pieceStart];
    for (let offset = pieceStart + 2; offset < pieceStart + pieceLength; offset += 6) {
      const [control1X, control2X, endX] = [path[offset], path[offset + 2], path[offset + 4]];
      for (let sample = 0; sample <= SAMPLES_PER_SEGMENT; sample++) {
        const along = sample / SAMPLES_PER_SEGMENT;
        const rest = 1 - along;
        const x = rest ** 3 * startX + 3 * rest ** 2 * along * control1X + 3 * rest * along ** 2 * control2X + along ** 3 * endX;
        reach = Math.max(reach, Math.abs(x - 12));
      }
      startX = endX;
    }
  }
  return reach;
};

// measured once per set on first use
const reachesBySet = new WeakMap<IconSet, Record<string, number>>();

/** How far each state's centre line reaches from x 12, in grid units (the line's own width not included). */
export const horizontalReachesOf = (iconSet: IconSet): Record<string, number> => {
  let reaches = reachesBySet.get(iconSet);
  if (!reaches) {
    const pieceLength = pieceLengthOf(iconSet);
    reaches = Object.fromEntries(Object.entries(shapesOf(iconSet)).map(([state, path]) => [state, reachOf(path, pieceLength)]));
    reachesBySet.set(iconSet, reaches);
  }
  return reaches;
};
