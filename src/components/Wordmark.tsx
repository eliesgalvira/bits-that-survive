import { WORDMARK } from '@/components/wordmark-paths.ts'
import { cn } from '@/lib/cn.ts'

/*
 * The wordmark is a small diagram of the course read left to right.
 * Over BITS, the code words of a source with probabilities 1/2, 1/4, 1/8, 1/8:
 * each column is as wide as its probability and as tall as its length in bits
 * (1, 2, 3, 3), so the gold area is the average length, 1.75 bits.
 * Over THAT, the bits of one coded message, 0 10 0 110 0 111, as ticks.
 * Between THAT and SURVIVE, a gold ⊕ adds a key bit to each of them, and over
 * SURVIVE the cryptogram comes out as evenly spaced bits.
 * The letters are outlines (scripts/wordmark.ts), so nothing shifts while
 * fonts load.
 */

const BASE = 18
const UNIT = 12
const [BITS, THAT, SURVIVE] = WORDMARK.words

const CODE = [
  { p: 1 / 2, len: 1 },
  { p: 1 / 4, len: 2 },
  { p: 1 / 8, len: 3 },
  { p: 1 / 8, len: 3 },
]
const STREAM = [0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1]
const KEY = [1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0]
const OUT = STREAM.map((b, i) => b ^ (KEY[i] ?? 0))

function columns() {
  if (BITS === undefined) return []
  const width = BITS.x1 - BITS.x0
  let x = BITS.x0
  return CODE.map((c) => {
    const w = c.p * width
    const col = { x, w, h: c.len * UNIT }
    x += w
    return col
  })
}

function spread(x0: number, x1: number, count: number): number[] {
  const step = (x1 - x0) / count
  return Array.from({ length: count }, (_, i) => x0 + step * (i + 0.5))
}

export function Wordmark({
  className,
  compact = false,
}: {
  readonly className?: string
  readonly compact?: boolean
}) {
  const gateX =
    THAT !== undefined && SURVIVE !== undefined ? (THAT.x1 + SURVIVE.x0) / 2 : 0
  const ticks =
    THAT === undefined ? [] : spread(THAT.x0, THAT.x1, STREAM.length)
  const bits =
    SURVIVE === undefined ? [] : spread(SURVIVE.x0, SURVIVE.x1, OUT.length)
  const top = BASE - 3 * UNIT - 4
  const stroke = compact ? 1 : 1.5
  return (
    <svg
      viewBox={`0 ${top} ${WORDMARK.width + 4} ${WORDMARK.baseline + 4 - top}`}
      role="img"
      aria-label="Bits That Survive"
      className={cn('block h-auto', className)}
    >
      <g fill="var(--ink)">
        {WORDMARK.letters.map((l, i) => (
          <path key={i} d={l.d} />
        ))}
      </g>
      <line
        x1={BITS?.x0 ?? 0}
        x2={SURVIVE?.x1 ?? 0}
        y1={BASE}
        y2={BASE}
        stroke="var(--ink)"
        strokeWidth={stroke}
        vectorEffect="non-scaling-stroke"
      />
      {columns().map((c, i) => (
        <rect
          key={i}
          x={c.x}
          y={BASE - c.h}
          width={c.w}
          height={c.h}
          fill="var(--gold)"
          stroke="var(--ink)"
          strokeWidth={stroke}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {ticks.map((x, i) => (
        <line
          key={i}
          x1={x}
          x2={x}
          y1={BASE}
          y2={BASE - (STREAM[i] === 1 ? 16 : 6)}
          stroke="var(--ink)"
          strokeWidth={compact ? 1.25 : 2}
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <circle
        cx={gateX}
        cy={BASE}
        r={9}
        fill="var(--paper)"
        stroke="var(--gold-ink)"
        strokeWidth={stroke}
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={`M${gateX - 9} ${BASE}H${gateX + 9}M${gateX} ${BASE - 9}V${BASE + 9}`}
        stroke="var(--gold-ink)"
        strokeWidth={stroke}
        vectorEffect="non-scaling-stroke"
      />
      {bits.map((x, i) => (
        <rect
          key={i}
          x={x - 6}
          y={BASE - 12}
          width={12}
          height={12}
          fill={OUT[i] === 1 ? 'var(--ink)' : 'var(--paper)'}
          stroke="var(--ink)"
          strokeWidth={stroke}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
