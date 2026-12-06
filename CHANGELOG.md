# Changelog

All notable changes to this project are documented here. Versions follow [Semantic Versioning](https://semver.org/):
patch = nicer transitions and fixes, minor = new icon sets or options (and small corrections to a drawing, named
here), major = API changes or an icon redrawn into a clearly different look.

## Unreleased

- `face()`: `pupilColor: 'transparent'` cuts the pupils out of the eyes instead of painting them, so whatever is
  behind the face shows through — one setting for any background and for light and dark themes (a color is an SVG
  attribute and can't follow a CSS variable). Follows looking, blinking and reactions like painted pupils.
- `menu` icon set: a fourth state, `forward` (→, Lucide "arrow-right"). From `menu` and `close` it morphs like
  `back`, mirrored; `back` ↔ `forward` flips the arrowhead across the shaft.
- `clip()`: a new shape, `key` (Lucide "key-round", without the dot in its bow). 31 shapes now.

## 1.7.0

- `face()`: two new reactions, `react('wink-left')` and `react('wink-right')` — one eye (as seen) closes into the
  arc of the wink expressions, on top of any expression: the brow on that side drops, the other eye narrows a little,
  the mouth corner on that side lifts (a round "o" mouth shrinks a little instead) and the head tilts towards the
  winking eye. The expression keeps its mood: on a smile the wink is playful, on an angry face it is more of a
  twitch — tense and weary expressions (`angry`, `irritated`, `disgusted`, `scornful`, `tired`, `bored`) squeeze the
  eye shut instead of closing it into the happy arc. Nothing happens when that eye is shut already (`asleep`,
  `laughing`, or the same wink expression). The `wink-left` / `wink-right` expressions stay.
- `face()`: `react(reaction, { duration })` — how long a reaction takes in ms (a quick wink or a slow, teasing
  one; a slow nod). Without it every reaction keeps its own length.

## 1.6.0

- Digit sets: ten new characters, drawn in each set's style — `_` `|` `#` `*` `=` `(` `)` `[` `]` `°` (`(12)`, `#4`,
  `2+2=4`, `23°`). In `text()`, `_` `#` `*` `=` are as wide as a digit and morph with digits (pressed onto their lines,
  like `-`); `|` `(` `)` `[` `]` `°` are half as wide and morph with `.` `,` `:` and each other.
- `text()`: the line is padded at both ends by as much as a character's ink can stick out of its cell, so the first
  and last character are no longer cut off inside a container with `overflow: hidden` (e.g. the condensed set, whose
  digits are as wide as their cell plus their line).
- `text()`: a space between characters takes half the room of a digit (`123 34.99`, `1 000`); spaces at the start or end
  still pad by a whole digit, so counters padded with `padStart` keep morphing.
- Digit sets: `.` `,` `:` are drawn with a line 1.8 × as thick, so the dots are easy to see (a morph to or from
  them changes the width gradually); `+` and `-` are longer (0.55 of the digits' height, never wider than the
  digits — they were 5 grid units in every set).
- `countdown()`: new format `'ss'` — seconds only, e.g. the 30-second window of a two-factor code (TOTP). Only when
  chosen; `'auto'` picks as before.

## 1.5.0

- `face()`: new `react(reaction)` — a short movement of the whole face on top of the expression: `'nod'` (yes,
  approval) or `'shake'` (no, disapproval). Combine it with an expression: `to('smiling')` + `react('nod')`. The names
  are exported as `faceReactionNames` (type `FaceReaction`).

## 1.4.0

- `clip()`: six new shapes — `arrow` (turn it with `rotation` to point anywhere), `cross`, `zap`, `flame`, `crown`,
  `gem`. 30 shapes now.
- `clip()`: at roundness 0 the heart's top is sharp too (its dip stayed round before).

## 1.3.0

- Seven new icon sets (from Lucide): `status` (success, error, warning, info — the sign changes inside the circle),
  `thumbs` (up, down — the hand turns over), `search` (search, close — the lens flattens into the ✕), `view` (grid,
  list), `align` (left, center, right, justify), `heart` (on, off), `maximize` (maximize,
  minimize). Import from `morphico/sets/<name>`.

## 1.2.0

- New `countdown(element, until, options)`: a `text()` line that counts down by itself, every changed digit morphing.
  `until` is a moment (a `Date` or a date string, `'2026-12-31T00:00'`) or a number of seconds (a timer). The format
  (`mm:ss`, `hh:mm:ss`, `d:hh:mm:ss`) is chosen from the time left at the start and then kept, or set with `format`.
  `onEnd` is called once at 0; `pause()`, `resume()`, `to(until)` (start again), `destroy()`.
- Digits: 0 ↔ 5 in all five sets opens the 0 where the 5's top bar starts and runs along the bar.
- Condensed digits: **the 0 looks a little different** — it has the same rounded corners as 6, 8 and 9 (it had
  half-circle ends and stood out next to them). 0 → 6 is 0 → 9 turned around.

## 1.1.0

- `face()`: new `look()` — the pupils turn towards a point on the page (`look(event.clientX, event.clientY)`), towards
  an element (`look(emailInput)`), or back to the expression's own (`look()`). It stays on through `to()` and
  `blink()`, and the pupils follow smoothly, so following the pointer is a single `pointermove` listener.
- Round digits: 1 ↔ 4 morphs like the slim set — the stem stays, the 1's flag folds out into the 4's crossbar and
  diagonal (before, the stem bent sideways half-way).
- Inside: the source is split into smaller files, one job each. Nothing changes for users: same API, same import
  paths, every shape and morph frame identical.

## 1.0.0

- First stable release: the API of 0.6.0 is now fixed. From here on, breaking changes only come with a new major
  version.
- Demo and examples: https://morphico.rastiv.dev (linked from the README and the package's homepage).

## 0.6.0

- Digit sets: new symbols `+` `%` `$` `€` `£` for prices and discounts (`text(el, '€39.99', …)`, `'-20%'`), drawn in
  each set's own style. They morph into each other (`$` ↔ `€` ↔ `£`, `-` ↔ `+`) and into digits.
- Every layer's default `duration` is 300 ms (was 400, face 500).
- `clip()`: by default the shape sits in the middle at 70 % of the element's shorter side (was as large as fits).
  Its shape names are exported as `clipShapeNames` with the type `ClipShape` (like `faceExpressionNames` /
  `FaceExpression`): editors suggest them, TypeScript catches typos. The `set` option is gone (only the built-in
  shapes).
- **Breaking (small):** `text().to()` resolves with `{ state, interrupted }` like the other layers (was
  `{ value, interrupted }`; the type `TextResult` is gone, it's `MorphResult`). `ChangeOptions` is now
  `IconChangeOptions`. `IconSet` and `TextLayout` are no longer exported: only the built-in sets are supported.

## 0.5.0

- **Breaking: sets are imported, not named.** Every set is its own import, and `set` takes the set object:
  ```ts
  // before                                  // now
  icon(el, { set: 'weather', state: 'sunny' })  import { iconsWeather } from 'morphico/sets/weather';
                                             icon(el, 'sunny', { set: iconsWeather })
  ```
  Names: `morphico/sets/<name>` exports `digits<Name>` (round, square, condensed, slim, handwritten) or
  `icons<Name>` (media, menu, weather …). `set` is now required for `icon()` and `text()` (it was `'round'`).
  The `iconSets` export (sets by name) moved to `morphico/all`; the classic script (`morphico.js`) keeps everything
  in one file, with `morphico.iconSets`. `IconSetName` moved there too.
- The package now ships ES modules file by file (`dist/esm/`), so bundlers keep only what a page uses: `icon()`
  with one set is about 13–21 KB gzipped instead of 63 KB. `dist/morphico.mjs` is gone (use `morphico` /
  `dist/esm/index.js`).
- **Breaking: every layer is created as `layer(element, init, options)`** — what it shows first is the second
  argument (was the option `state`, or `value` for `text()`), the settings come third, and every change is `to()`:
  ```ts
  icon(el, '4', { set: digitsRound })            text(el, '04:59', { set: digitsRound })
  clip(el, 'star', { x: 50, size: '80%' })       face(el, 'normal', { duration: 300 })
  ```
  `text().set(value)` is now `text().to(value)` (type `SetOptions` → `TextChangeOptions`); `clip().set(changes)` is
  gone — `clip().to({ …changes, duration: 0 })` jumps the same way. The `state` properties of `icon()`, `clip()` and
  `face()` and `text().value` are gone: the page knows what it asked for (the promise of `to()` still resolves with it).
  Passing options second throws an error that explains the new order.

## 0.4.0

- New `face(element, options)`: a face of 7 soft pieces (brows, eyes, pupils, mouth) that morphs between 32
  expressions (`normal`, `smiling`, `angry`, `sad`, `surprised`, `wink-left` …; list in `faceExpressionNames`) and
  blinks — by itself every few seconds (`blink` option) or on `blink()`. Features take the CSS color, pupils
  `pupilColor`.
- `clip()` shapes: new `club` (♣, without its stem). Removed `rectangle-vertical` and `diamond`: use
  `rectangle-horizontal` with `rotation: 90` and `square` with `rotation: 45`.
- `clip()`: new option `inverted` — the shape (or the outlined band) becomes a hole and the rest of the element
  shows.

## 0.3.0

- New `clip(element, options)`: cuts any element out by a morphing shape (25 shapes based on Lucide: circle, heart,
  star, shield, speech bubbles, puzzle …). `to(shape, { x, y, size, rotation, roundness })` morphs, moves, resizes and
  turns together; `to({ … })` moves without changing the shape; `set()` jumps; `outline: { width, band }` shows only a
  band along the edge. Positions are the shape's centre in % or px; the shape stays square (1:1).

## 0.2.0

- The built files carry the full Lucide (ISC) and Feather (MIT) license notices in their header comment;
  `package.json` declares `"license": "MIT AND ISC"` (the code is MIT, the icon data comes from Lucide).
- `-` `/` `.` `,` `:` are morphing states of every digit set (in `icon()` and `text()`); a digit morphs into them by
  being pressed flat onto the line (or split into the two dots of `:`).
- New icon sets (based on Lucide): `eye`, `volume`, `toggle` (plus / minus / close / check), `lock`, `bell`, `mic`,
  `chevron`, `copy`, `wifi`, `battery`.
- New icon set `weather`: `sunny`, `frosty`, `partly-cloudy`, `showers`, `cloudy`, `thunder`, `rain`, `snow`, `drizzle` (based on Lucide).
- New icon set `theme`: `light` (sun), `dark` (moon) (based on Lucide).
- New icon set `folder`: `closed`, `open` (based on Lucide).
- New icon set `radio`: `unchecked`, `checked`, `checked-big` (based on Lucide).
- New icon set `checkbox`: `unchecked`, `checked`, `checked-big` (based on Lucide).
- New icon set `menu`: `menu`, `close`, `back` (based on Lucide).
- New icon set `media`: `play`, `pause`, `stop` (based on Lucide, see LICENSE-lucide).
- Icons can be made of several pieces (e.g. pause = two bars); a piece can appear by being drawn along its path, like
  a pen writing it (the checkbox's check).
- Style options for `icon()` and `text()`: `strokeWidth` (grid units, or a CSS length such as `'2px'` that stays fixed
  at any size), `lineCap`, `lineJoin`, `fill`; `icon()` also `roundness`
  (0 = sharp … 1 = the icon's own corners; icon sets only).

## 0.1.0

- `icon(element, options)`: one morphing icon with `to(state)` and `destroy()`.
- `text(element, options)`: a line of characters with `set(value)` and `destroy()`; only changed digits morph.
- Five digit sets: `round` (default), `square`, `condensed`, `slim`, `handwritten`, each with `0`–`9`, `-` and the
  empty state; `text()` also shows `:` `.` `,` `/`.
- Promises and `onEnd` callbacks, interruptible morphs, reduced-motion support, `aria-label`.

## 0.0.2

- Published by GitHub Actions through npm Trusted Publishing (no token). No public API yet.

## 0.0.1

- Project skeleton and release pipeline test. No public API yet.
