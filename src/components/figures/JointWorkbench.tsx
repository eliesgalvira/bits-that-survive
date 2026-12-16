import { useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Choice, Readouts } from '@/components/controls.tsx'
import { MathText, Tex, TexBlock } from '@/components/math/Tex.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { Figure } from '@/components/Section.tsx'
import { useLessonParam, useStepParam } from '@/components/useStepParam.ts'
import { useWidth } from '@/components/useWidth.ts'
import { IE54, IE78, type CourseTable } from '@/content/tables.ts'
import {
  analyzeJoint,
  splitColumns,
  surprisal,
  type JointAnalysis,
} from '@/domain/entropy.ts'
import { formatExact, texExact } from '@/domain/fraction.ts'
import { cn } from '@/lib/cn.ts'

const TABLES: readonly CourseTable[] = [IE54, IE78]

const STEPS = ['Square', 'Zoom', 'Surprisal', 'Average', 'Chain rule']

/** Neutral tints that tell the columns y apart without claiming a role. */
const Y_TINTS = [
  'var(--tint-1)',
  'var(--tint-2)',
  'var(--tint-3)',
  'var(--tint-4)',
]

const sub = (label: string) =>
  label
    .replace(/_(\d)/g, (_, d: string) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)] ?? d)
    .replace(/_/g, '')

/** Where each of a run of lengths starts, laid end to end from `origin`. */
function starts(lengths: readonly number[], origin: number, gap = 0): number[] {
  const out: number[] = []
  let at = origin
  for (const len of lengths) {
    out.push(at)
    at += len + gap
  }
  return out
}

/** `x₁` for a named value, `F₂=2` for a bare number, so a label never stands alone. */
const named = (variable: string, label: string) =>
  /^\d+$/.test(label) ? `${sub(variable)}=${label}` : sub(label)
const rowName = (t: CourseTable, i: number) =>
  named(t.rowVar, t.rowLabels[i] ?? '')
const colName = (t: CourseTable, j: number) =>
  named(t.colVar, t.colLabels[j] ?? '')

/** KaTeX for the same label. */
const namedTex = (variable: string, label: string) =>
  /^\d+$/.test(label) ? `${variable}=${label}` : label

type Geometry = { readonly width: number }

/* ------------------------------------------------------------------ */
/* Step 1: the unit square, one strip per row, cells stacked by y.     */
/* ------------------------------------------------------------------ */

function Square({
  table,
  a,
  row,
  width,
  onRow,
}: {
  readonly table: CourseTable
  readonly a: JointAnalysis
  readonly row: number
  readonly onRow: (i: number) => void
} & Geometry) {
  const side = Math.min(width - 8, 336)
  const top = 6
  const x0 = 4
  const xs = starts(
    a.px.map((p) => p * side),
    x0,
  )
  return (
    <svg
      width={side + 8}
      height={side + top + 44}
      role="group"
      aria-label="The joint table drawn as a unit square"
    >
      {table.cells.map((cells, i) => {
        const w = (a.px[i] ?? 0) * side
        const sx = xs[i] ?? x0
        const heights = cells.map((_, j) => (a.yGivenX[i]?.[j] ?? 0) * side)
        const ys = starts(heights, top)
        const selected = i === row
        return (
          <g
            key={i}
            role="button"
            tabIndex={0}
            aria-pressed={selected}
            aria-label={`Select row ${rowName(table, i)}, probability ${formatExact(a.px[i] ?? 0)}`}
            onClick={() => onRow(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onRow(i)
              }
            }}
            className="cursor-pointer"
          >
            {cells.map((cell, j) => {
              const h = heights[j] ?? 0
              const cy = ys[j] ?? top
              if (h <= 0) return null
              return (
                <g key={j}>
                  <rect
                    x={sx}
                    y={cy}
                    width={w}
                    height={h}
                    fill={Y_TINTS[j]}
                    stroke="var(--sheet)"
                    strokeWidth={1.5}
                  />
                  {h >= 18 && w >= 34 && (
                    <text
                      x={sx + w / 2}
                      y={cy + h / 2 + 4}
                      textAnchor="middle"
                      className="fig-text"
                    >
                      {formatExact(cell)}
                    </text>
                  )}
                </g>
              )
            })}
            <rect
              x={sx}
              y={top}
              width={w}
              height={side}
              fill={selected ? 'var(--focus)' : 'none'}
              fillOpacity={0.075}
              stroke="var(--rule-strong)"
            />
            <text
              x={sx + w / 2}
              y={top + side + 18}
              textAnchor="middle"
              className="fig-text"
              style={{ fill: selected ? 'var(--focus)' : 'var(--text)' }}
              fontWeight={selected ? 600 : 400}
            >
              {rowName(table, i)}
            </text>
            <text
              x={sx + w / 2}
              y={top + side + 34}
              textAnchor="middle"
              className="fig-text-sm"
            >
              {formatExact(a.px[i] ?? 0)}
            </text>
          </g>
        )
      })}
      <rect
        x={xs[row]}
        y={top}
        width={(a.px[row] ?? 0) * side}
        height={side}
        fill="none"
        stroke="var(--focus)"
        strokeWidth={3}
        pointerEvents="none"
      />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Step 2: the chosen strip stretched to width 1.                      */
/* ------------------------------------------------------------------ */

function Zoom({
  table,
  a,
  row,
  width,
}: {
  readonly table: CourseTable
  readonly a: JointAnalysis
  readonly row: number
} & Geometry) {
  const share = a.px[row] ?? 0
  const gap = width < 500 ? 34 : 80
  const big = Math.min(410, (width - gap - 8) / (1 + share))
  const thin = big * share
  const side = Math.min(big, 320)
  const top = 34
  const cells = table.cells[row] ?? []
  const zoomed = a.yGivenX[row] ?? []
  const label = rowName(table, row)
  const heights = cells.map((_, j) => (zoomed[j] ?? 0) * side)
  const ys = starts(heights, top)
  const stack = cells.map((cell, j) => ({
    j,
    cell,
    h: heights[j] ?? 0,
    y: ys[j] ?? top,
  }))
  const bx = thin + gap + 4
  return (
    <svg
      width={bx + big + 4}
      height={side + top + 44}
      className="mx-auto"
      role="img"
      aria-label={`Row ${label} stretched to width 1`}
    >
      <text x={4} y={14} className="fig-text-sm">
        {label}
      </text>
      <text x={bx} y={14} className="fig-text-sm">
        Width 1
      </text>
      {stack.map(({ j, h, y: cy }) =>
        h > 0 ? (
          <g key={j}>
            <path
              d={`M${4 + thin} ${cy}H${bx}`}
              stroke="var(--rule-strong)"
              strokeDasharray="3 3"
            />
            <rect
              x={4}
              y={cy}
              width={thin}
              height={h}
              fill={Y_TINTS[j]}
              stroke="var(--sheet)"
              strokeWidth={1.5}
            />
            <rect
              x={bx}
              y={cy}
              width={big}
              height={h}
              fill={Y_TINTS[j]}
              stroke="var(--sheet)"
              strokeWidth={1.5}
            />
            {h >= 20 && (
              <>
                <text x={bx + 10} y={cy + h / 2 + 4} className="fig-text-sm">
                  {colName(table, j)}
                </text>
                <text
                  x={bx + big / 2 + 14}
                  y={cy + h / 2 + 4}
                  textAnchor="middle"
                  className="fig-text"
                >
                  <tspan>{formatExact(cells[j] ?? 0)}</tspan>
                  <tspan className="fig-text-sm">
                    {' '}
                    ÷ {formatExact(a.px[row] ?? 0)} ={' '}
                  </tspan>
                  <tspan fontWeight={600}>{formatExact(zoomed[j] ?? 0)}</tspan>
                </text>
              </>
            )}
          </g>
        ) : null,
      )}
      <rect
        x={4}
        y={top}
        width={thin}
        height={side}
        fill="none"
        stroke="var(--focus)"
        strokeWidth={3}
      />
      <rect
        x={bx}
        y={top}
        width={big}
        height={side}
        fill="none"
        stroke="var(--focus)"
        strokeWidth={3}
      />
      <path
        d={`M${4 + thin + 8} ${top + side / 2}H${bx - 10}`}
        stroke="var(--focus)"
        strokeWidth={1.5}
        markerEnd="url(#arrow-focus)"
      />
      <defs>
        <marker
          id="arrow-focus"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 0L10 5L0 10z" fill="var(--focus)" />
        </marker>
      </defs>
      <text
        x={4 + thin / 2}
        y={top + side + 18}
        textAnchor="middle"
        className="fig-text-sm"
      >
        {formatExact(a.px[row] ?? 0)}
      </text>
      <text
        x={bx + big / 2}
        y={top + side + 18}
        textAnchor="middle"
        className="fig-text-sm"
      >
        1
      </text>
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Bits axis shared by steps 3 to 5.                                   */
/* ------------------------------------------------------------------ */

function BitsAxis({
  x,
  base,
  unit,
  max,
}: {
  readonly x: number
  readonly base: number
  readonly unit: number
  readonly max: number
}) {
  return (
    <g>
      <line
        x1={x}
        x2={x}
        y1={base}
        y2={base - max * unit}
        stroke="var(--rule-strong)"
      />
      {Array.from({ length: max + 1 }, (_, b) => (
        <g key={b}>
          <line
            x1={x - 4}
            x2={x}
            y1={base - b * unit}
            y2={base - b * unit}
            stroke="var(--rule-strong)"
          />
          <text
            x={x - 8}
            y={base - b * unit + 4}
            textAnchor="end"
            className="fig-text-sm"
          >
            {b}
          </text>
        </g>
      ))}
      <text x={x - 30} y={base - max * unit - 12} className="fig-text-sm">
        bits
      </text>
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* Step 3: the zoomed row as columns of width p and height log2(1/p).  */
/* ------------------------------------------------------------------ */

function Surprisal({
  table,
  a,
  row,
  width,
}: {
  readonly table: CourseTable
  readonly a: JointAnalysis
  readonly row: number
} & Geometry) {
  const zoomed = a.yGivenX[row] ?? []
  const left = 34
  const span = Math.min(width - left - 8, 520)
  const maxBits = Math.max(
    2,
    Math.ceil(Math.max(...zoomed.filter((p) => p > 0).map(surprisal), 0)),
  )
  const unit = Math.min(60, 220 / maxBits)
  const top = 34
  const base = top + maxBits * unit
  const xs = starts(
    zoomed.map((p) => p * span),
    left,
  )
  return (
    <svg
      className="mx-auto"
      width={span + left + 8}
      height={base + 48}
      role="img"
      aria-label={`Row ${rowName(table, row)} as columns: width p, height log2 of 1 over p`}
    >
      <BitsAxis x={left} base={base} unit={unit} max={maxBits} />
      {zoomed.map((p, j) => {
        const w = p * span
        const cx = xs[j] ?? left
        if (p <= 0) return null
        const bits = surprisal(p)
        const ch = bits * unit
        return (
          <g key={j}>
            <rect
              x={cx}
              y={base - ch}
              width={w}
              height={ch}
              fill="var(--gold)"
              fillOpacity={0.55}
              stroke="var(--gold-ink)"
              strokeWidth={1.25}
            />
            {ch === 0 && (
              <line
                x1={cx}
                x2={cx + w}
                y1={base}
                y2={base}
                stroke="var(--gold-ink)"
                strokeWidth={3}
              />
            )}
            {w >= 28 && (
              <text
                x={cx + w / 2}
                y={base - ch - 6}
                textAnchor="middle"
                className="fig-text"
              >
                {formatExact(bits)}
              </text>
            )}
            {w >= 28 && (
              <text
                x={cx + w / 2}
                y={base + 16}
                textAnchor="middle"
                className="fig-text-sm"
              >
                {formatExact(p)}
              </text>
            )}
            {w >= 28 && (
              <text
                x={cx + w / 2}
                y={base + 30}
                textAnchor="middle"
                className="fig-text-sm"
              >
                {colName(table, j)}
              </text>
            )}
          </g>
        )
      })}
      <line
        x1={left}
        x2={left + span}
        y1={base}
        y2={base}
        stroke="var(--ink)"
      />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Step 4: every row flattened to one block of height H(Y | x).        */
/* ------------------------------------------------------------------ */

function Average({
  table,
  a,
  width,
  level,
}: {
  readonly table: CourseTable
  readonly a: JointAnalysis
  readonly level: boolean
} & Geometry) {
  const left = 34
  const span = Math.min(width - left - 8, 560)
  const maxBits = Math.max(2, Math.ceil(Math.max(...a.rowEntropies)))
  const unit = Math.min(60, 200 / maxBits)
  const top = 54
  const base = top + maxBits * unit
  const avgY = base - a.hYgX * unit
  const xs = starts(
    a.px.map((p) => p * span),
    left,
  )
  return (
    <svg
      className="mx-auto"
      width={span + left + 8}
      height={base + 48}
      role="img"
      aria-label={
        level
          ? `Blocks leveled at ${formatExact(a.hYgX)} bits, preserving the total area`
          : 'Each row as a block of width p(x) and height H(Y given x)'
      }
    >
      <BitsAxis x={left} base={base} unit={unit} max={maxBits} />
      {a.rowEntropies.map((rowHeight, i) => {
        const h = level ? a.hYgX : rowHeight
        const w = (a.px[i] ?? 0) * span
        const cx = xs[i] ?? left
        const bh = h * unit
        return (
          <g key={i}>
            <rect
              x={cx}
              y={base - bh}
              width={w}
              height={bh}
              className="transition-[y,height] duration-500"
              fill="var(--gold)"
              fillOpacity={0.55}
              stroke="var(--gold-ink)"
              strokeWidth={1.25}
            />
            {bh === 0 && (
              <line
                x1={cx}
                x2={cx + w}
                y1={base}
                y2={base}
                stroke="var(--gold-ink)"
                strokeWidth={3}
              />
            )}
            <text
              x={cx + w / 2}
              y={base - bh - 6}
              textAnchor="middle"
              className="fig-text transition-[y] duration-500"
            >
              {formatExact(h)}
            </text>
            <text
              x={cx + w / 2}
              y={base + 16}
              textAnchor="middle"
              className="fig-text-sm"
            >
              {formatExact(a.px[i] ?? 0)}
            </text>
            <text
              x={cx + w / 2}
              y={base + 30}
              textAnchor="middle"
              className="fig-text-sm"
            >
              {rowName(table, i)}
            </text>
          </g>
        )
      })}
      <line
        x1={left}
        x2={left + span}
        y1={base}
        y2={base}
        stroke="var(--ink)"
      />
      <line
        x1={left}
        x2={left + span}
        y1={avgY}
        y2={avgY}
        stroke="var(--ink)"
        strokeDasharray="5 4"
        strokeWidth={1.5}
      />
      <text x={left + span} y={16} textAnchor="end" className="fig-text">
        mean height {formatExact(a.hYgX)} bits
      </text>
      <path
        d={`M${left + span} 22 V${avgY - 4}`}
        stroke="var(--ink)"
        strokeWidth={1}
      />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Step 5: every cell as a column split into two pieces.               */
/* ------------------------------------------------------------------ */

function Chain({
  table,
  by,
  width,
}: { readonly table: CourseTable; readonly by: 'row' | 'col' } & Geometry) {
  const cols = splitColumns(table.cells, by)
  const ordered =
    by === 'row'
      ? cols
      : [...cols].sort((p, q) => p.col - q.col || p.row - q.row)
  const left = 34
  const span = Math.min(width - left - 8, 600)
  const maxBits = Math.ceil(Math.max(...ordered.map((c) => c.bottom + c.top)))
  const unit = Math.min(44, 230 / maxBits)
  const top = 32
  const base = top + maxBits * unit
  const groupGap = 6
  const usable =
    span -
    groupGap * (Math.max(table.rowLabels.length, table.colLabels.length) - 1)
  const placed: { c: (typeof ordered)[number]; x: number; w: number }[] = []
  const groupSpans: { g: number; x0: number; x1: number }[] = []
  {
    let x = left
    let lastGroup = -1
    for (const c of ordered) {
      const g = by === 'row' ? c.row : c.col
      if (g !== lastGroup) {
        if (lastGroup !== -1) x += groupGap
        groupSpans.push({ g, x0: x, x1: x })
        lastGroup = g
      }
      const w = c.width * usable
      placed.push({ c, x, w })
      x += w
      const span0 = groupSpans[groupSpans.length - 1]
      if (span0 !== undefined) span0.x1 = x
    }
  }
  return (
    <svg
      className="mx-auto"
      width={span + left + 8}
      height={base + 40}
      role="img"
      aria-label="Every cell as a column of height log2 of 1 over p(x, y), split in two"
    >
      <BitsAxis x={left} base={base} unit={unit} max={maxBits} />
      {placed.map(({ c, x: cx, w }, k) => {
        const hb = c.bottom * unit
        const ht = c.top * unit
        return (
          <g key={k}>
            <rect
              x={cx}
              y={base - hb}
              width={w}
              height={hb}
              fill="var(--known)"
              fillOpacity={0.75}
              stroke="var(--sheet)"
              strokeWidth={1}
            />
            {ht > 0 && (
              <rect
                x={cx}
                y={base - hb - ht}
                width={w}
                height={ht}
                fill="var(--gold)"
                fillOpacity={0.75}
                stroke="var(--sheet)"
                strokeWidth={1}
              />
            )}
          </g>
        )
      })}
      <line
        x1={left}
        x2={left + span}
        y1={base}
        y2={base}
        stroke="var(--ink)"
      />
      {groupSpans.map((s) => (
        <text
          key={s.g}
          x={(s.x0 + s.x1) / 2}
          y={base + 18}
          textAnchor="middle"
          className="fig-text-sm"
        >
          {by === 'row' ? rowName(table, s.g) : colName(table, s.g)}
        </text>
      ))}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* The exam table under the figure, linked to the chosen row.          */
/* ------------------------------------------------------------------ */

function PrintedTable({
  table,
  a,
  row,
  onRow,
  showZoom,
}: {
  readonly table: CourseTable
  readonly a: JointAnalysis
  readonly row: number | null
  readonly onRow?: (i: number) => void
  readonly showZoom: boolean
}) {
  const xv = table.rowVar.toLowerCase()
  const yv = table.colVar.toLowerCase()
  const interactive = onRow !== undefined
  return (
    <Scrollable>
      <table className="w-full border-collapse font-mono text-[0.8rem] tabular-nums sm:text-[0.9rem] max-[370px]:[&_th]:px-0.5 max-[370px]:[&_td]:px-0.5">
        <caption className="mb-2 text-left text-mute">
          <span className="folio">
            {showZoom ? 'Row entropies' : 'Joint probabilities'}
          </span>
          {!showZoom && (
            <Tex className="ml-3 text-base">{`p(${xv},${yv})`}</Tex>
          )}
        </caption>
        <thead>
          <tr className="text-mute">
            <th scope="col" className="px-1.5 py-1 sm:px-2" />
            {table.colLabels.map((l) => (
              <th
                key={l}
                scope="col"
                className="px-1.5 py-1 font-normal sm:px-3"
              >
                <Tex>{namedTex(table.colVar, l)}</Tex>
              </th>
            ))}
            <th
              scope="col"
              className="border-l border-rule px-1.5 py-1 font-normal sm:px-3"
            >
              <Tex>{`p(${xv})`}</Tex>
            </th>
            {showZoom && (
              <th scope="col" className="px-1.5 py-1 font-normal sm:px-3">
                <Tex>{`H(${table.colVar}\\mid ${xv})`}</Tex>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {table.cells.map((cells, i) => (
            <tr
              key={i}
              onClick={interactive ? () => onRow(i) : undefined}
              className={cn(
                'border-t border-rule',
                interactive && 'cursor-pointer hover:bg-paper',
                row === i &&
                  'bg-focus/5 text-focus outline-2 -outline-offset-2 outline-focus',
              )}
            >
              <th
                scope="row"
                className="px-1.5 py-1.5 font-normal text-mute sm:px-2"
              >
                {interactive ? (
                  <button
                    type="button"
                    aria-pressed={row === i}
                    aria-label={`Select row ${rowName(table, i)}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      onRow(i)
                    }}
                    className="cursor-pointer rounded-sm px-0.5 text-inherit hover:text-ink"
                  >
                    <Tex>
                      {namedTex(table.rowVar, table.rowLabels[i] ?? '')}
                    </Tex>
                  </button>
                ) : (
                  <Tex>{namedTex(table.rowVar, table.rowLabels[i] ?? '')}</Tex>
                )}
              </th>
              {cells.map((c, j) => (
                <td
                  key={j}
                  className="whitespace-nowrap px-1.5 py-1.5 text-center sm:px-3"
                >
                  {formatExact(c)}
                </td>
              ))}
              <td className="whitespace-nowrap border-l border-rule px-1.5 py-1.5 text-center font-semibold text-ink sm:px-3">
                {formatExact(a.px[i] ?? 0)}
              </td>
              {showZoom && (
                <td className="whitespace-nowrap px-1.5 py-1.5 text-center text-gold-ink sm:px-3">
                  {formatExact(a.rowEntropies[i] ?? 0)}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </Scrollable>
  )
}

/* ------------------------------------------------------------------ */

function formatSumFormula(
  lhs: string,
  terms: readonly string[],
  result: string,
  narrow: boolean,
): string {
  if (!narrow || terms.length <= 1) {
    return `${lhs} = ${terms.join(' + ')} = ${result}`
  }
  const first = terms.slice(0, 2).join(' + ')
  const rest = terms.slice(2)
  if (rest.length === 0) {
    return `\\begin{aligned} ${lhs} &= ${first} \\\\ &= ${result} \\end{aligned}`
  }
  return `\\begin{aligned} ${lhs} &= ${first} \\\\ &\\quad + ${rest.join(' + ')} = ${result} \\end{aligned}`
}

function rowFormula(
  a: JointAnalysis,
  row: number,
  table: CourseTable,
  narrow: boolean,
): string {
  const zoomed = a.yGivenX[row] ?? []
  const d = (v: number) => texExact(v, 3, 64, true)
  const terms = zoomed
    .filter((p) => p > 0)
    .map((p) => `${d(p)}\\,(${d(surprisal(p))})`)
  return formatSumFormula(
    `H(${table.colVar}\\mid ${table.rowVar}=${table.rowLabels[row] ?? ''})`,
    terms,
    d(a.rowEntropies[row] ?? 0),
    narrow,
  )
}

function averageFormula(
  a: JointAnalysis,
  table: CourseTable,
  narrow: boolean,
): string {
  const d = (v: number) => texExact(v, 3, 64, true)
  const terms = a.px.map((p, i) => `${d(p)}\\,(${d(a.rowEntropies[i] ?? 0)})`)
  return formatSumFormula(
    `H(${table.colVar}\\mid ${table.rowVar})`,
    terms,
    d(a.hYgX),
    narrow,
  )
}

export function JointWorkbench() {
  const [tableId, selectTable] = useLessonParam('table', IE54.id)
  const table = TABLES.find((t) => t.id === tableId) ?? IE54
  const a = useMemo(() => analyzeJoint(table.cells), [table])
  const [step, setStep] = useStepParam('step', STEPS.length)
  const [rowState, setRow] = useState(0)
  const row = Math.min(rowState, table.cells.length - 1)
  const [by, setBy] = useState<'row' | 'col'>('row')
  const [ref, width] = useWidth<HTMLDivElement>(720)
  const X = table.rowVar
  const Y = table.colVar
  const x = X.toLowerCase()
  const y = Y.toLowerCase()
  const firstVar = by === 'row' ? X : Y
  const secondVar = by === 'row' ? Y : X
  const [level, setLevel] = useState(false)
  const firstCell = table.cells[row]?.[0] ?? 0
  const conditional = a.yGivenX[row]?.[0] ?? 0
  const group = by === 'row' ? 'row' : 'column'

  const setTable = (id: string) => {
    setRow(0)
    selectTable(id)
  }

  const rowChoice = (
    <Choice
      label="Row"
      value={row}
      onChange={setRow}
      options={table.rowLabels.map((l, i) => ({ value: i, label: `$${l}$` }))}
    />
  )

  const captions = [
    table === IE54
      ? 'Each strip represents a row. Its width is the row probability. Each piece has area equal to its table entry. Pick $x_3$, then $x_4$. Which row tells you the column for certain?'
      : 'Each strip is a message. Add a uniform key from 1, 2 and 3, then take the remainder modulo 3. Switch rows and see if the chance of receiving 0 changes.',
    `Only the selected strip remains possible. Stretch its width from $${texExact(a.px[row] ?? 0)}$ to 1. Each piece grows by the same factor. Its new area is its share of the row, $p(${y}\\mid ${x}) = p(${x},${y})/p(${x})$.`,
    conditional === 1
      ? `The row has only one possible outcome. It fills the entire width, but its height is $\\log_2(1/1)=0$. No gold area remains. Switch rows to see what uncertainty adds.`
      : `Each halving of a probability adds one bit of surprise. A column of width $p=p(${y}\\mid ${x})$ rises $\\log_2(1/p)$ bits. Width counts how often you pay that cost. Multiply width by height and add the gold areas to get the row entropy $H(${Y}\\mid ${x})$.`,
    `Each block has its row's entropy as its height. Its width $p(${x})$ counts how often that row occurs. ${table === IE54 ? 'Level the blocks without changing the gold area. ' : 'The blocks are already level. '}Across a total width of 1, the mean height is the conditional entropy $H(${Y}\\mid ${X})$.`,
    `Identify the ${group} first. Each cell's probability is a product, so its log cost splits into a sum. Green pays for $${firstVar}$ and gold pays for $${secondVar}$ given $${firstVar}$. Switch the order. The total area $H(${X},${Y})$ stays fixed. Subtract the green area $H(${firstVar})$ to recover the gold.`,
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="folio text-mute">Table</span>
        <Choice
          label="Table"
          value={table.id}
          onChange={setTable}
          options={TABLES.map((t) => ({ value: t.id, label: t.source }))}
        />
      </div>

      <Figure label={STEPS[step - 1] ?? ''}>
        <ol
          className="-mx-4 -mt-4 mb-5 grid grid-cols-5 border-b border-rule sm:-mx-7 sm:-mt-7 sm:mb-6"
          aria-label="Steps"
        >
          {STEPS.map((title, i) => {
            const n = i + 1
            const on = n === step
            return (
              <li key={title}>
                <button
                  type="button"
                  aria-label={`Step ${n}, ${title}`}
                  aria-current={on ? 'step' : undefined}
                  onClick={() => setStep(n)}
                  className={cn(
                    'flex h-full w-full cursor-pointer items-center justify-center gap-2 py-3 transition-colors',
                    on ? 'bg-ink text-paper' : 'hover:bg-gold-wash',
                  )}
                >
                  <span
                    className={cn(
                      'font-mono text-sm',
                      on ? 'text-gold-on-ink' : 'text-gold-ink',
                    )}
                  >
                    0{n}
                  </span>
                  <span className="hidden text-base sm:block">{title}</span>
                </button>
              </li>
            )
          })}
        </ol>
        <h3 className="mb-2 text-xl sm:hidden">{STEPS[step - 1]}</h3>
        <p className="max-w-[46rem] text-[1.1rem] leading-relaxed">
          <MathText text={captions[step - 1] ?? ''} />
        </p>

        <div ref={ref} className="mt-5 min-w-0">
          {step === 1 && (
            <div className="grid items-center justify-items-center gap-5 min-[850px]:grid-cols-[auto_1fr] min-[850px]:gap-9">
              <Square
                table={table}
                a={a}
                row={row}
                width={width}
                onRow={setRow}
              />
              <div className="w-full min-w-0">
                <PrintedTable
                  table={table}
                  a={a}
                  row={row}
                  onRow={setRow}
                  showZoom={false}
                />
                <div
                  className="mt-6 border-t border-rule pt-4"
                  aria-live="polite"
                >
                  <div className="text-[1.05rem]">
                    <MathText
                      text={`Chance of $${namedTex(Y, table.colLabels[0] ?? '')}$ within $${namedTex(X, table.rowLabels[row] ?? '')}$`}
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-3 font-mono text-lg text-ink">
                    <span>
                      {formatExact(firstCell)} ÷ {formatExact(a.px[row] ?? 0)}
                    </span>
                    <ArrowRight className="size-4 text-mute" aria-hidden />
                    <strong className="font-semibold text-focus">
                      {formatExact(conditional)}
                    </strong>
                  </div>
                  <div className="mt-2 h-2.5 bg-rule">
                    <div
                      className="h-full bg-focus transition-[width]"
                      style={{ width: `${conditional * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
          {step === 2 && <Zoom table={table} a={a} row={row} width={width} />}
          {step === 3 && (
            <Surprisal table={table} a={a} row={row} width={width} />
          )}
          {step === 4 && (
            <Average table={table} a={a} width={width} level={level} />
          )}
          {step === 5 && <Chain table={table} by={by} width={width} />}
        </div>

        <div className="mt-5 space-y-4 border-t border-rule pt-4">
          {step > 1 && step <= 3 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[0.95rem] text-mute">Row</span>
              {rowChoice}
            </div>
          )}
          {step === 2 && (
            <Readouts
              items={[
                { tex: `p(${x})`, value: formatExact(a.px[row] ?? 0) },
                {
                  tex: `p(${Y.toLowerCase()}\\mid ${X}=${table.rowLabels[row] ?? ''})`,
                  value: (a.yGivenX[row] ?? [])
                    .map((p) => formatExact(p))
                    .join(', '),
                },
                { tex: '\\text{sum}', value: '1' },
              ]}
            />
          )}
          {step === 3 && (
            <TexBlock className="text-left text-[0.92rem] max-[370px]:text-[0.84rem] sm:text-base">
              {rowFormula(a, row, table, width < 520)}
            </TexBlock>
          )}
          {step === 4 && (
            <>
              {table === IE54 && (
                <Choice
                  label="Block heights"
                  value={level ? 'level' : 'rows'}
                  options={[
                    { value: 'rows', label: 'Row heights' },
                    { value: 'level', label: 'Level the blocks' },
                  ]}
                  onChange={(v) => setLevel(v === 'level')}
                />
              )}
              <TexBlock className="text-[0.92rem] max-[370px]:text-[0.84rem] sm:text-base">
                {averageFormula(a, table, width < 520)}
              </TexBlock>
              <PrintedTable table={table} a={a} row={null} showZoom />
            </>
          )}
          {step === 5 && (
            <>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="text-[0.95rem] text-mute">Say first</span>
                <Choice
                  label="Say first"
                  value={by}
                  onChange={setBy}
                  options={[
                    { value: 'row', label: `the row, $${X}$` },
                    { value: 'col', label: `the column, $${Y}$` },
                  ]}
                />
              </div>
              <TexBlock className="text-[0.94rem] max-[370px]:text-[0.83rem]">
                {`\\log_2\\frac1{p(${x},${y})}=\\htmlClass{text-known}{\\log_2\\frac1{p(${firstVar.toLowerCase()})}}+\\htmlClass{text-gold-ink}{\\log_2\\frac1{p(${secondVar.toLowerCase()}\\mid ${firstVar.toLowerCase()})}}`}
              </TexBlock>
              <Readouts
                items={
                  by === 'row'
                    ? [
                        {
                          tex: `\\htmlClass{text-known}{H(${X})}`,
                          value: formatExact(a.hX),
                          unit: 'bits',
                        },
                        {
                          tex: `\\htmlClass{text-gold-ink}{H(${Y}\\mid ${X})}`,
                          value: formatExact(a.hYgX),
                          unit: 'bits',
                        },
                        {
                          tex: `H(${X},${Y})`,
                          value: formatExact(a.hXY),
                          unit: 'bits',
                          emphasis: true,
                        },
                      ]
                    : [
                        {
                          tex: `\\htmlClass{text-known}{H(${Y})}`,
                          value: formatExact(a.hY),
                          unit: 'bits',
                        },
                        {
                          tex: `\\htmlClass{text-gold-ink}{H(${X}\\mid ${Y})}`,
                          value: formatExact(a.hXgY),
                          unit: 'bits',
                        },
                        {
                          tex: `H(${X},${Y})`,
                          value: formatExact(a.hXY),
                          unit: 'bits',
                          emphasis: true,
                        },
                      ]
                }
              />
              <TexBlock>
                {by === 'row'
                  ? `\\begin{aligned} H(${Y}\\mid ${X}) &= H(${X},${Y}) - H(${X}) \\\\ &= ${texExact(a.hXY, 3, 64, true)} - ${texExact(a.hX, 3, 64, true)} = ${texExact(a.hYgX, 3, 64, true)} \\end{aligned}`
                  : `\\begin{aligned} H(${X}\\mid ${Y}) &= H(${X},${Y}) - H(${Y}) \\\\ &= ${texExact(a.hXY, 3, 64, true)} - ${texExact(a.hY, 3, 64, true)} = ${texExact(a.hXgY, 3, 64, true)} \\end{aligned}`}
              </TexBlock>
            </>
          )}
          {step < STEPS.length && (
            <button
              type="button"
              className="flex w-full cursor-pointer items-center justify-between text-ink hover:underline"
              onClick={(event) => {
                const figure = event.currentTarget.closest('figure')
                if (figure && figure.getBoundingClientRect().top < 0)
                  figure.scrollIntoView()
                setStep(step + 1)
              }}
            >
              {step === 1 ? `Zoom into ${rowName(table, row)}` : STEPS[step]}
              <ArrowRight className="size-5" aria-hidden />
            </button>
          )}
        </div>
      </Figure>
    </div>
  )
}
