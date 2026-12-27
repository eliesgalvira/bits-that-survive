# AGENTS

Bits That Survive: interactive figures for a data transmission course (Vite, React 19, TypeScript, Tailwind v4, KaTeX). Read `PRODUCT.md` for intent and `DESIGN.md` for tokens and layout before touching anything a reader sees. Sibling project with the same stack: `~/Repos/worlds-through-noise`.

## Layout

- `src/domain/` pure math with tests: `entropy.ts` (joint tables, zoom, chain-rule split), `channel.ts` (Blahut-Arimoto), `markov.ts`, `vernam.ts`, `modular.ts` (Euclid, powers, phi, lambda, order, CRT), `rsa.ts`, `fraction.ts` (exact display such as `27/8`, `log₂3`). For coding: `prefix.ts` (Kraft, unique decodability), `huffman.ts`, `arithmetic.ts`, `lempel-ziv.ts`, `gf2.ts` (bits and matrices), `block-code.ts`, `poly2.ts` (polynomials over GF(2) as bigints, bit i is the power D^i), `convolutional.ts` (states read newest bit first), `long-blocks.ts` and `random.ts` (seeded).
- `src/content/` exam tables and worked problems. Steps are built from the domain functions, so a wrong number fails the tests instead of shipping.
- `src/content/practice/` question templates for `/practice`. A template builds a question from a seeded generator and computes its answer; `paper.test.ts` tries 200 seeds of each.
- `src/components/figures/` one file per figure; `controls.tsx`, `ExamStepper.tsx`, `Toc.tsx`, `Section.tsx` are the shared pieces.
- `src/pages/render-smoke.test.tsx` renders every page on the server and fails on leftover `$`, `NaN`, KaTeX errors, em dashes, `·` and curly quotes.

Course sources are private and never enter this public repository: no PDFs, slides, scans, grades, names or local paths. Quote statements of past controls as printed; label original ones as exam-style.

## Commands

- `pnpm check` runs typecheck, lint, prettier and tests.
- `pnpm build` for a production build.
- `pnpm dev --port 5199` only in the background; then `node scripts/screenshots.ts http://localhost:5199 /entropy` writes full-page PNGs to `shots/` in both themes at 1440, 1100 and 390 px (`THEMES=light`, `WIDTHS=…`, `SELECTOR=figure` for one element, `CHROMIUM=/path/to/chromium` for an installed browser). Stop the server when done.
- `pnpm wordmark` regenerates `src/components/wordmark-paths.ts`.

## Code rules

ESLint and `tsconfig.base.json` are strict: no `as`, no `!`, type-only imports, local imports with `.ts`/`.tsx`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`. Files that export components export only components. Compute figure layouts in plain loops or with `starts()` before the JSX; the React compiler lint rejects counters mutated inside `.map` during render.

## Copy rules

Apply `unslop` and `clean-copy` to every string. No em dashes, no `·` as a separator, no "X, not Y", no teaser headings, no captions that answer a question nobody asked. Headings name the topic plainly. Text starts from what the figure shows.
