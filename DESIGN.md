# Design

Warm paper with phthalo ink and old gold, taken from elies.site. Figures are the content, prose sits right above them and says what they show.

## Color

Tokens live in `src/index.css` (`:root`, exposed to Tailwind through `@theme inline`). One color, one role in a figure.

| Token                                           | Value                                      | Role                                                                                              |
| ----------------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `paper` / `sheet`                               | `#f6f5ee` / `#fbfaf6`                      | page / figure surface                                                                             |
| `ink`                                           | `#0b2d26`                                  | headings, primary buttons, axis lines                                                             |
| `text` / `mute`                                 | `#1c2b27` / `#4f625b`                      | body / secondary text                                                                             |
| `gold`                                          | `#d2ae5e`                                  | fills and strokes only, never text on paper                                                       |
| `gold-ink`                                      | `#7a5a10`                                  | gold text on paper; the conditioned quantity, $H(Y\mid X)$; parity bits                           |
| `known`                                         | `#2e6b5c`                                  | the variable already known, the bottom piece of the chain rule; message bits and the decoded path |
| `focus`                                         | `#9e2a4f`                                  | the row, cell or bit the reader picked, and the syndrome                                          |
| `wrong`                                         | `#9b2c1f`                                  | an invalid input, a flipped bit or a wrong answer                                                 |
| `plate`, `plate-fg`, `plate-mute`, `plate-rule` | `#0b2d26`, `#efe6d0`, `#a9b8ae`, `#1d4a40` | the dark home figure                                                                              |

The table shows the light theme. Dark is the default and redefines every token under `[data-theme='dark']`; `src/theme-tokens.test.ts` fails when one theme lacks a token the source uses. Bits always go through `BitRow`, whose tones carry these roles, and an erased bit is a question mark in a dashed cell.

Neutral stone tints tell the values of $Y$ apart in the joint square without claiming a role.

## Type

Source Serif 4 (400, 400 italic, 600) for everything, Source Code Pro for numbers in tables, SVG labels and readouts. Both are self-hosted with `font-display: block` and preloaded. Math in HTML is KaTeX through `MathText`/`Tex`; SVG labels are plain Unicode (`x₁`, `3¹²`). The wordmark is outlined paths (`scripts/wordmark.ts`), so it never shifts while fonts load.

## Wordmark

`BITS THAT SURVIVE` with a diagram on its baseline. Over BITS, the code words of a source with probabilities $\frac12, \frac14, \frac18, \frac18$, each column as wide as its probability and as tall as its length in bits; the gold area is 1.75 bits. Over THAT, the bits of one coded message as ticks. A gold ⊕ adds a key, and over SURVIVE the cryptogram comes out as evenly spaced bits.

## Layout

- Figures take the full width of the article column; controls and readouts go directly underneath. No control rail beside a figure.
- Lesson pages have a sticky table of contents on the right from 76rem up, and a collapsed list above the article below that.
- Figures lay out in CSS pixels from their measured width (`useWidth`), so labels are 11 to 12 px on every screen. Check 1440, 1100 and 390 px wide.
- Step state and the chosen table live in the URL query (`?step=3&table=ie78`, `?rsa=4`) and replace the history entry.
- Procedures step through `StepTabs` when the reader may jump between views, and `StepButtons` when each step needs the one before.
- A figure wider than a phone scrolls inside `Scrollable`; pass `focusX` so the active step stays in view.
- No card grids on the home page and no colored left-edge stripes on any box.

## Copy

Each figure's text is one paragraph above it that starts from what is on screen. Labels inside SVGs are short and point at the thing they name. Every symbol is introduced before it is used. A count carries its unit ("4 steps", "8 of 15").
