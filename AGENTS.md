# AGENTS

Bits That Survive: interactive figures for a data transmission course (Vite, React 19, TypeScript, Tailwind v4, KaTeX). Read `PRODUCT.md` for intent and `DESIGN.md` for tokens and layout before touching anything a reader sees. Sibling project with the same stack: `~/Repos/worlds-through-noise`.

## Layout

- `src/domain/` pure math with tests: `entropy.ts` (joint tables, zoom, chain-rule split), `channel.ts` (Blahut-Arimoto), `markov.ts`, `vernam.ts`, `modular.ts` (Euclid, powers, phi, lambda, order, CRT), `rsa.ts`, `fraction.ts` (exact display such as `27/8`, `log₂3`).
- `src/content/` exam tables and worked problems. Steps are built from the domain functions, so a wrong number fails the tests instead of shipping.
- `src/components/figures/` one file per figure; `controls.tsx`, `ExamStepper.tsx`, `Toc.tsx`, `Section.tsx` are the shared pieces.
- `src/pages/render-smoke.test.tsx` renders every page on the server and fails on leftover `$`, `NaN`, KaTeX errors, em dashes, `·` and curly quotes.

Course sources (not in the repo): `~/Documents/UNI/TD/materiales/2026-tardor/` for statements, `~/Documents/UNI/TD/estudio/` for the solved inventories. Quote statements as printed.

## Commands

- `pnpm check` runs typecheck, lint, prettier and tests.
- `pnpm build` for a production build.
- `pnpm dev --port 5199` only in the background; then `node scripts/screenshots.ts http://localhost:5199 /entropy` writes full-page PNGs to `shots/` at 1440, 1100 and 390 px (`WIDTHS=…`, `SELECTOR=figure` for one element). Stop the server when done.
- `pnpm wordmark` regenerates `src/components/wordmark-paths.ts`.

## Code rules

ESLint and `tsconfig.base.json` are strict: no `as`, no `!`, type-only imports, local imports with `.ts`/`.tsx`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`. Files that export components export only components. Compute figure layouts in plain loops or with `starts()` before the JSX; the React compiler lint rejects counters mutated inside `.map` during render.

## Copy rules

Apply `unslop` and `clean-copy` to every string. No em dashes, no `·` as a separator, no "X, not Y", no teaser headings, no captions that answer a question nobody asked. Headings name the topic plainly. Text starts from what the figure shows.
