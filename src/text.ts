// Layer 2: a line of characters (clock, counter, date) in narrow cells; changed digits morph.
// Every character reuses the 24×24 icon drawing; only the viewBox is narrowed to its cell.
import { createMorphingPath, EMPTY_STATE, hasState } from './morph.ts';
import { horizontalReachesOf } from './text-ink.ts';
import type { MorphingPath, MorphOptions, MorphResult } from './morph.ts';
import { checkedIconSet, checkedInit } from './roundness.ts';
import { createIconSvg, createStrokedElement } from './svg.ts';
import type { StyleOptions } from './svg.ts';
import type { IconSet } from './types.ts';

/** Characters `text()` can show: digits, space, `-` `:` `.` `,` `/`, `+` `%` `$` `€` `£`, `_` `|` `#` `*` `=` `(` `)`
 * `[` `]` `°` — all of them morph. Anything else is removed. */
const UNSUPPORTED_CHARACTERS = /[^0-9 :.,\/+%$€£_|#*=()\[\]°-]/g;
/** Characters in a cell half as wide as a digit's. */
const HALF_WIDTH_CHARACTERS = ':.,|()[]°';

/** Vertical part of the 24×24 grid shown in a cell: y 3…21 holds every digit including its stroke. */
const CELL_TOP = 3;
const CELL_HEIGHT = 18;

export interface TextOptions extends MorphOptions, StyleOptions {
  /** A digit set, e.g. `digitsRound` from `'morphico/sets/round'`. */
  set: IconSet;
  /** CSS height of the line (default `'1em'`: it follows the font size). */
  size?: string;
  /** Width of a digit cell in grid units, where a digit is 16 high (default: the set's own). */
  cellWidth?: number;
  /** Gap between cells in grid units (default: the set's own). The CSS variable `--morphico-spacing` overrides it. */
  spacing?: number;
}

export interface TextChangeOptions extends MorphOptions {
  /** Called when every changed digit has finished, with the same result the promise resolves to. */
  onEnd?: (result: MorphResult) => void;
}

export interface Text {
  /**
   * Morphs to `value`. Unsupported characters are removed first. If the length and every cell's width stay the same,
   * the changed characters morph; otherwise the line is rebuilt without animation. Cells: digits, `-`, `+` `%` `$`
   * `€` `£` `_` `#` `*` `=` and spaces at the start or end are one width; `:` `.` `,` `|` `(` `)` `[` `]` `°` half of
   * it; `/` 0.7 of it; a space between characters (`'1 000'`) takes half a digit's room with the gaps — so `5` ↔ `-`
   * or `.` ↔ `(` morph, `5` ↔ `:` rebuilds. Pad with spaces (e.g. `String(count).padStart(3, ' ')`) to keep counters
   * morphing.
   */
  to(value: string, options?: TextChangeOptions): Promise<MorphResult>;
  /** Stops all morphs and removes the line from the page. */
  destroy(): void;
}

interface Cell {
  svg: SVGSVGElement;
  morphingPath: MorphingPath;
  /** Cell width in grid units: a change morphs only between characters of the same width. */
  width: number;
}

const formatNumber = (value: number): string => String(+value.toFixed(4));

/** Adds a line of morphing characters (a <span> of <svg> cells) to `element`, showing `init` first. */
export const text = (element: Element, init: string, options: TextOptions): Text => {
  const firstValue = checkedInit(init, 'text');
  const {
    set, size = '1em', cellWidth, spacing, strokeWidth, lineCap, lineJoin, fill, ...defaultMorphOptions
  } = options;
  const style: StyleOptions = { strokeWidth, lineCap, lineJoin, fill };
  const iconSet = checkedIconSet(set, 'text');
  const { textLayout } = iconSet;
  if (!textLayout) throw new Error('morphico: text() needs a digit set (this set has no text layout)');
  const digitCellWidth = cellWidth ?? textLayout.cellWidth;
  const cellSpacing = spacing ?? textLayout.spacing;
  const unitWidth = typeof strokeWidth === 'number' ? strokeWidth : iconSet.strokeWidth; // a CSS length: about the set's own
  const inkBottom = textLayout.baselineY + unitWidth / 2;
  const line = document.createElement('span');
  line.setAttribute('role', 'img');
  line.style.whiteSpace = 'nowrap';
  element.appendChild(line);
  let cells: Cell[] = [];
  let value = '';

  /** Cell width of a character that is not a space. */
  const cellWidthOf = (character: string): number => {
    if (character === '/') return digitCellWidth * 0.7;
    return HALF_WIDTH_CHARACTERS.includes(character) ? digitCellWidth / 2 : digitCellWidth;
  };
  // a space between characters takes half a digit's room: its cell plus one gap = half of a digit cell plus one gap
  const separatingSpaceWidth = Math.max(0, (digitCellWidth - cellSpacing) / 2);
  /** Cell widths of a line: a space pads (a digit's width) at the start or end, and separates (half the room) between characters. */
  const widthsOf = (characters: string[]): number[] => {
    const joined = characters.join(''); // every supported character is one UTF-16 unit
    const contentStart = joined.length - joined.trimStart().length;
    const contentEnd = joined.trimEnd().length;
    return characters.map((character, index) => {
      if (character !== EMPTY_STATE) return cellWidthOf(character);
      return index >= contentStart && index < contentEnd ? separatingSpaceWidth : digitCellWidth;
    });
  };
  /** CSS length: `units` grid units at the line's size. */
  const scaled = (units: number) => `calc(${size} * ${formatNumber(units / CELL_HEIGHT)})`;

  // the line's box holds the ink of its first and last character too (see text-ink.ts)
  const inkOverhang = Math.max(0, ...Object.entries(horizontalReachesOf(iconSet))
    .filter(([state]) => state !== EMPTY_STATE)
    .map(([state, reach]) => reach + (unitWidth * (iconSet.strokeScales?.[state] ?? 1)) / 2 - cellWidthOf(state) / 2));
  if (inkOverhang > 0) line.style.paddingInline = scaled(inkOverhang);

  const createCell = (character: string, index: number, width: number): Cell => {
    const svg = createIconSvg(iconSet, `${formatNumber(12 - width / 2)} ${CELL_TOP} ${formatNumber(width)} ${CELL_HEIGHT}`, style);
    svg.setAttribute('aria-hidden', 'true');
    Object.assign(svg.style, {
      width: scaled(width),
      height: size,
      overflow: 'visible',
      verticalAlign: scaled(inkBottom - CELL_TOP - CELL_HEIGHT), // digit bottom on the text baseline
      marginLeft: index ? `var(--morphico-spacing, ${scaled(cellSpacing)})` : '0',
    });
    const morphingPath = createMorphingPath(svg.appendChild(createStrokedElement('path', style)), iconSet, character, strokeWidth);
    return { svg, morphingPath, width };
  };

  const rebuild = (characters: string[]): void => {
    for (const cell of cells) cell.morphingPath.stop();
    const widths = widthsOf(characters);
    cells = characters.map((character, index) => createCell(character, index, widths[index]));
    line.replaceChildren(...cells.map((cell) => cell.svg));
  };

  const show = (nextValue: string, { onEnd, ...morphOptions }: TextChangeOptions = {}): Promise<MorphResult> => {
    value = [...nextValue.replace(UNSUPPORTED_CHARACTERS, '')].filter((character) => hasState(iconSet, character)).join('');
    line.setAttribute('aria-label', value.trim());
    const characters = [...value];
    const widths = widthsOf(characters);
    const sameLayout = characters.length === cells.length && widths.every((width, index) => width === cells[index].width);
    let change: Promise<MorphResult>;
    if (sameLayout) {
      const morphs = cells.map((cell, index) =>
        cell.morphingPath.morphTo(characters[index], { ...defaultMorphOptions, ...morphOptions }));
      const finishedValue = value;
      change = Promise.all(morphs).then((results) =>
        ({ state: finishedValue, interrupted: results.some((result) => result.interrupted) }));
    } else {
      rebuild(characters);
      change = Promise.resolve({ state: value, interrupted: false });
    }
    if (onEnd) change.then(onEnd);
    return change;
  };

  show(firstValue);

  return {
    to: show,
    destroy() {
      for (const cell of cells) cell.morphingPath.stop();
      line.remove();
    },
  };
};
