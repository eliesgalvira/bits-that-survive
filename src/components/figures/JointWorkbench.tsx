import { type ReactNode, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Choice, Readouts } from '@/components/controls.tsx'
import { MathText, Tex, TexBlock } from '@/components/math/Tex.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { Figure } from '@/components/Section.tsx'
import { useStepParam } from '@/components/useStepParam.ts'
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

const STEPS = [
  { title: 'The table as a square' },
  { title: 'Zoom into one row' },
  { title: 'One row in bits' },
  { title: 'Average the rows' },
  { title: 'The chain rule' },
] as const

/** Neutral tints that tell the columns y apart without claiming a role. */
const Y_TINTS = ['#ece8da', '#ddd8c6', '#cec7b1', '#beb69d']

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
  const side = Math.min(width - 8, 380)
  const top = 30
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
      <text x={x0} y={14} className="fig-text-sm">
        each strip is one row, as wide as p(
        {table.rowVar.toLowerCase().replace('_', '')})
      </text>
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
                    fill={Y_TINTS[j] ?? '#ddd'}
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
              fill="none"
              stroke={selected ? 'var(--focus)' : 'var(--ink)'}
              strokeWidth={selected ? 3 : 1}
            />
            <text
              x={sx + w / 2}
              y={top + side + 18}
              textAnchor="middle"
              className="fig-text"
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
  const side = Math.min(width - 8, 380)
  const narrow = width < 520
  const thin = Math.max(24, (a.px[row] ?? 0) * side * (narrow ? 0.5 : 1))
  const gap = narrow ? 44 : 64
  const big = Math.min(
    width - thin - gap - 8,
    narrow ? width - thin - gap - 8 : 360,
  )
  const top = 30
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
      width={width}
      height={side + top + 44}
      role="img"
      aria-label={`Row ${label} stretched to width 1`}
    >
      <text x={4} y={14} className="fig-text-sm">
        strip {label}
      </text>
      <text x={bx} y={14} className="fig-text-sm">
        the same strip, 1 wide
      </text>
      {stack.map(({ j, h, y: cy }) =>
        h > 0 ? (
          <g key={j}>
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
                  x={bx + big / 2}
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
      width={width}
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
}: { readonly table: CourseTable; readonly a: JointAnalysis } & Geometry) {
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
      width={width}
      height={base + 48}
      role="img"
      aria-label="Each row as a block of width p(x) and height H(Y given x)"
    >
      <BitsAxis x={left} base={base} unit={unit} max={maxBits} />
      {a.rowEntropies.map((h, i) => {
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
              className="fig-text"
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
        d={`M${left + span - 30} 22L${left + span - 30} ${avgY - 4}`}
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
  const top = 20
  const base = top + maxBits * unit
  const groupGap = 6
  const groups = by === 'row' ? table.rowLabels.length : table.colLabels.length
  const usable = span - groupGap * (groups - 1)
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
      width={width}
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
      <table className="border-collapse font-mono text-[0.8rem] tabular-nums sm:text-[0.9rem]">
        <caption className="mb-2 text-left font-serif text-[0.95rem] text-mute">
          <MathText
            text={
              showZoom
                ? `The same table with each row's entropy`
                : `The table as printed in the exam, $p(${xv},${yv})$, with its row sums`
            }
          />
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
                interactive && 'cursor-pointer',
                row === i && 'outline-3 -outline-offset-3 outline-focus',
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
  const [params, setParams] = useSearchParams()
  const table = TABLES.find((t) => t.id === params.get('table')) ?? IE54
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
  const firstLower = firstVar.toLowerCase()
  const secondLower = secondVar.toLowerCase()
  const firstGroup = by === 'row' ? 'row' : 'column'

  const setTable = (id: string) => {
    setRow(0)
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (id === IE54.id) next.delete('table')
        else next.set('table', id)
        return next
      },
      { replace: true, preventScrollReset: true },
    )
  }

  const rowChoice = (
    <Choice
      label="Row"
      value={row}
      onChange={setRow}
      options={table.rowLabels.map((l, i) => ({ value: i, label: `$${l}$` }))}
    />
  )

  const captions: Record<number, ReactNode> = {
    1: (
      <>
        <MathText
          text={`Every vertical strip in the unit square is one row of the table, with width equal to its row sum $p(${x})$. Inside each strip, the cells stack in table order so `}
        />
        <strong className="font-semibold text-ink">
          <MathText
            text={`each rectangle's area is its joint probability $p(${x},${y})$`}
          />
        </strong>
        <MathText text=", and the whole square has area 1." />
      </>
    ),
    2: (
      <>
        <MathText
          text={`Once you know $${X}$, only the outlined strip is still possible. Stretching that strip to width 1 scales every cell by $1/p(${x})$, so `}
        />
        <strong className="font-semibold text-ink">
          <MathText
            text={`each cell becomes the conditional probability $p(${y}\\mid ${x}) = p(${x},${y})/p(${x})$`}
          />
        </strong>
        <MathText text=" and the strip adds up to 1 again." />
      </>
    ),
    3: (
      <>
        <MathText
          text={`Lay the stretched strip flat as gold columns of width $p(${y}\\mid ${x})$ and height $\\log_2\\frac{1}{p(${y}\\mid ${x})}$, the surprisal in bits of seeing that $${y}$ once you know $${x}$. A likelier outcome draws a wider, shorter column, and `}
        />
        <strong className="font-semibold text-ink">
          <MathText
            text={`the total gold area is the row entropy $H(${Y}\\mid ${x})$`}
          />
        </strong>
        .
      </>
    ),
    4: (
      <>
        <MathText
          text={`Replace each row's columns by one flat block of height $H(${Y}\\mid ${x})$ and shrink its width back to the row's share $p(${x})$ in the square. Placed side by side across width 1, `}
        />
        <strong className="font-semibold text-ink">
          <MathText
            text={`the dashed mean height is the conditional entropy $H(${Y}\\mid ${X})$`}
          />
        </strong>
        <MathText
          text={`, the average of the row entropies weighted by $p(${x})$.`}
        />
      </>
    ),
    5: (
      <>
        <MathText
          text={`Each cell is drawn with width $p(${x},${y})$ and total height $\\log_2\\frac{1}{p(${x},${y})}$, so the combined area is the joint entropy $H(${X},${Y})$. Naming the ${firstGroup} first splits every stack into a green base $\\log_2\\frac{1}{p(${firstLower})}$ and a gold top $\\log_2\\frac{1}{p(${secondLower}\\mid ${firstLower})}$, whose areas are $H(${firstVar})$ and $H(${secondVar}\\mid ${firstVar})$. `}
        />
        <strong className="font-semibold text-ink">
          <MathText
            text={`The variable you name first sits behind the bar and is the green base you subtract from $H(${X},${Y})$.`}
          />
        </strong>
      </>
    ),
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span className="text-[0.95rem] text-mute">Table</span>
        <Choice
          label="Table"
          value={table.id}
          onChange={setTable}
          options={TABLES.map((t) => ({ value: t.id, label: t.source }))}
        />
      </div>

      <ol className="grid grid-cols-5 gap-1.5" aria-label="Steps">
        {STEPS.map((s, i) => {
          const n = i + 1
          const on = n === step
          return (
            <li key={s.title}>
              <button
                type="button"
                aria-current={on ? 'step' : undefined}
                onClick={() => setStep(n)}
                className={cn(
                  'flex h-full w-full flex-col items-start rounded-md border px-2.5 py-1.5 text-left transition-colors sm:px-3',
                  on
                    ? 'border-ink bg-ink text-paper'
                    : 'border-rule-strong bg-sheet text-text hover:border-ink',
                )}
              >
                <span
                  className={cn(
                    'font-mono text-[0.8rem]',
                    on ? 'text-gold' : 'text-mute',
                  )}
                >
                  {n}
                </span>
                <span className="hidden text-[0.95rem] leading-snug sm:block">
                  {s.title}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <Figure label={STEPS[step - 1]?.title ?? ''}>
        <h3 className="text-[1.15rem] sm:hidden">{STEPS[step - 1]?.title}</h3>
        <p className="max-w-[44rem] text-[1.05rem] leading-relaxed">
          {captions[step]}
        </p>

        <div ref={ref} className="mt-5 min-w-0">
          {step === 1 && (
            <div className="flex flex-wrap items-start gap-x-10 gap-y-6">
              <Square
                table={table}
                a={a}
                row={row}
                width={Math.min(width, 400)}
                onRow={setRow}
              />
              <PrintedTable
                table={table}
                a={a}
                row={row}
                onRow={setRow}
                showZoom={false}
              />
            </div>
          )}
          {step === 2 && <Zoom table={table} a={a} row={row} width={width} />}
          {step === 3 && (
            <Surprisal table={table} a={a} row={row} width={width} />
          )}
          {step === 4 && <Average table={table} a={a} width={width} />}
          {step === 5 && <Chain table={table} by={by} width={width} />}
        </div>

        <div className="mt-5 space-y-4 border-t border-rule pt-4">
          {step <= 3 && (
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
            <TexBlock className="text-left text-[0.92rem] sm:text-base">
              {rowFormula(a, row, table, width < 520)}
            </TexBlock>
          )}
          {step === 4 && (
            <>
              <TexBlock className="text-[0.92rem] sm:text-base">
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
              <Readouts
                items={
                  by === 'row'
                    ? [
                        {
                          tex: `\\color{#2e6b5c}H(${X})`,
                          value: formatExact(a.hX),
                          unit: 'bits',
                        },
                        {
                          tex: `\\color{#7a5a10}H(${Y}\\mid ${X})`,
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
                          tex: `\\color{#2e6b5c}H(${Y})`,
                          value: formatExact(a.hY),
                          unit: 'bits',
                        },
                        {
                          tex: `\\color{#7a5a10}H(${X}\\mid ${Y})`,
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
        </div>
      </Figure>
    </div>
  )
}
