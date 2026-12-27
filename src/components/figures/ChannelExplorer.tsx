import { useState } from 'react'
import { Choice, Readouts, Slider } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useLessonParam } from '@/components/useStepParam.ts'
import { useWidth } from '@/components/useWidth.ts'
import {
  bec,
  blahutArimoto,
  bsc,
  channelInformation,
  inSeries,
  outputDistribution,
  symmetric,
  type ChannelMatrix,
} from '@/domain/channel.ts'
import { entropyTerm, sum } from '@/domain/entropy.ts'

type Kind = {
  readonly label: string
  readonly param: string
  readonly max: number
  readonly matrix: (p: number) => ChannelMatrix
  readonly outputs: readonly string[]
  readonly formula: string
  readonly note: string
}

const KINDS: Record<string, Kind> = {
  bsc: {
    label: 'Symmetric',
    param: 'Flip probability $p$',
    max: 1,
    matrix: bsc,
    outputs: ['0', '1'],
    formula: 'C=1-h(p)',
    note: 'Both rows of the channel matrix hold the same two numbers, so $H(Y\\mid X)=h(p)$ for any input. Only $H(Y)$ moves, and it peaks at 1 bit when the input is uniform. Push $p$ past one half: a channel that nearly always lies is as good as one that rarely does.',
  },
  bec: {
    label: 'Erasure',
    param: 'Erasure probability $p$',
    max: 1,
    matrix: bec,
    outputs: ['0', '?', '1'],
    formula: 'C=1-p',
    note: 'The receiver knows which bits were lost, and the rest are right. A fraction $1-p$ of the bits gets through.',
  },
  series: {
    label: 'Two in a row',
    param: 'Flip probability $p$ of each',
    max: 1,
    matrix: (p) => inSeries(bsc(p), bsc(p)),
    outputs: ['0', '1'],
    formula: 'C=1-h(2p(1-p))',
    note: 'A bit comes out wrong when exactly one of the two channels flips it. For channels $p_1$ and $p_2$ that is $p_1(1-p_2)+(1-p_1)p_2$. The pair behaves like a single symmetric channel with more noise.',
  },
  ternary: {
    label: 'Ternary symmetric',
    param: 'Error probability $p$',
    max: 1,
    matrix: (p) => symmetric(3, p),
    outputs: ['0', '1', '2'],
    formula: 'C=\\log_2 3-H(\\text{row})',
    note: 'Each row is $(1-p,\\frac p2,\\frac p2)$ in some order. Take the entropy of one row away from $\\log_2 3$. The capacity vanishes at $p=\\frac23$, where all rows are equal.',
  },
}

export function ChannelExplorer() {
  const [id, setId] = useLessonParam('channel', 'bsc')
  const [p, setP] = useState(0.1)
  const [q, setQ] = useState(0.8)
  const [ref, width] = useWidth<HTMLDivElement>(700)
  const kind = KINDS[id] ?? KINDS.bsc
  if (kind === undefined) return null
  const w = kind.matrix(p)
  const inputs = w.length
  const inputAt = (a: number) => [
    a,
    ...Array.from({ length: inputs - 1 }, () => (1 - a) / (inputs - 1)),
  ]
  const px = inputAt(q)
  const py = outputDistribution(px, w)
  const info = channelInformation(px, w)
  const hY = sum(py.map(entropyTerm))
  const capacity = blahutArimoto(w).capacity
  const limit = Math.log2(w[0]?.length ?? 2)

  const narrow = width < 560
  const dw = narrow ? width : Math.min(300, width * 0.42)
  const dh = 190
  const cw = narrow ? width : width - dw - 40
  const row = (i: number, n: number) => 26 + (i / (n - 1)) * (dh - 52)
  const x0 = 58
  const x1 = dw - 58

  const plotLeft = 34
  const plotH = 150
  const top = 14
  const cx = (a: number) => plotLeft + a * (cw - plotLeft - 10)
  const cy = (v: number) => top + (1 - v / Math.log2(inputs)) * plotH
  const curve = Array.from({ length: 81 }, (_, i) => {
    const a = i / 80
    return `${cx(a)},${cy(channelInformation(inputAt(a), w))}`
  }).join(' ')
  const best = 1 / inputs

  return (
    <Figure label="A channel and the information that crosses it">
      <Choice
        label="Channel"
        value={id}
        onChange={setId}
        options={Object.entries(KINDS).map(([value, k]) => ({
          value,
          label: k.label,
        }))}
      />
      <p className="mt-4 max-w-[46rem]">
        <MathText text={kind.note} />
      </p>
      <div
        ref={ref}
        className="mt-5 flex min-w-0 flex-wrap items-start gap-x-10 gap-y-4"
      >
        <svg
          width={dw}
          height={dh}
          role="img"
          aria-label={`Channel matrix rows ${w.map((r) => r.map((v) => v.toFixed(2)).join(' ')).join(', ')}`}
        >
          {w.map((r, i) =>
            r.map((v, j) =>
              v === 0 ? null : (
                <line
                  key={`${i}-${j}`}
                  x1={x0}
                  x2={x1}
                  y1={row(i, inputs)}
                  y2={row(j, r.length)}
                  stroke={
                    kind.outputs[j] === String(i)
                      ? 'var(--known)'
                      : 'var(--gold)'
                  }
                  strokeWidth={1 + 13 * v * (px[i] ?? 0)}
                  strokeOpacity={0.85}
                />
              ),
            ),
          )}
          {w.map((_, i) => (
            <g key={i}>
              <circle cx={x0} cy={row(i, inputs)} r={6} fill="var(--ink)" />
              <text x={0} y={row(i, inputs) - 1} className="fig-text">
                {i}
              </text>
              <text x={0} y={row(i, inputs) + 13} className="fig-text-sm">
                {(px[i] ?? 0).toFixed(2)}
              </text>
            </g>
          ))}
          {kind.outputs.map((name, j) => (
            <g key={name}>
              <circle
                cx={x1}
                cy={row(j, kind.outputs.length)}
                r={6}
                fill="var(--ink)"
              />
              <text
                x={dw}
                y={row(j, kind.outputs.length) - 1}
                textAnchor="end"
                className="fig-text"
              >
                {name}
              </text>
              <text
                x={dw}
                y={row(j, kind.outputs.length) + 13}
                textAnchor="end"
                className="fig-text-sm"
              >
                {(py[j] ?? 0).toFixed(2)}
              </text>
            </g>
          ))}
        </svg>
        <svg
          width={cw}
          height={top + plotH + 36}
          role="img"
          aria-label={`Mutual information against the probability of sending 0. Now ${info.toFixed(3)} bits, at most ${capacity.toFixed(3)}`}
        >
          {[0, 0.5, 1, ...(inputs === 3 ? [1.5] : [])].map((v) => (
            <g key={v}>
              <line
                x1={plotLeft}
                x2={cw - 10}
                y1={cy(v)}
                y2={cy(v)}
                stroke="var(--rule)"
              />
              <text
                x={plotLeft - 7}
                y={cy(v) + 4}
                textAnchor="end"
                className="fig-text-sm"
              >
                {v}
              </text>
            </g>
          ))}
          <polyline
            points={curve}
            fill="none"
            stroke="var(--known)"
            strokeWidth={2.25}
          />
          <line
            x1={cx(best)}
            x2={cx(best)}
            y1={cy(capacity)}
            y2={cy(0)}
            stroke="var(--known)"
            strokeDasharray="3 3"
          />
          <text
            x={cx(best) + 7}
            y={Math.max(top + 10, cy(capacity) - 8)}
            className="fig-text"
            style={{
              fill: 'var(--known)',
              paintOrder: 'stroke',
              stroke: 'var(--sheet)',
              strokeWidth: 4,
            }}
            fontWeight={600}
          >
            C = {capacity.toFixed(3)}
          </text>
          <circle
            cx={cx(q)}
            cy={cy(info)}
            r={6}
            fill="var(--focus)"
            stroke="var(--sheet)"
            strokeWidth={2}
          />
          <text
            x={plotLeft}
            y={top + plotH + 18}
            textAnchor="middle"
            className="fig-text-sm"
          >
            0
          </text>
          <text
            x={cw - 10}
            y={top + plotH + 18}
            textAnchor="middle"
            className="fig-text-sm"
          >
            1
          </text>
          <text
            x={cx(0.5)}
            y={top + plotH + 32}
            textAnchor="middle"
            className="fig-text-sm"
          >
            chance of sending 0
          </text>
        </svg>
      </div>
      <div className="mt-5 grid gap-x-10 gap-y-2 border-t border-rule pt-4 sm:grid-cols-2">
        <Slider
          id="channel-p"
          label={kind.param}
          min={0}
          max={kind.max}
          step={0.01}
          value={p}
          onChange={setP}
          display={p.toFixed(2)}
        />
        <Slider
          id="channel-q"
          label="Chance of sending 0"
          min={0}
          max={1}
          step={0.01}
          value={q}
          onChange={setQ}
          display={q.toFixed(2)}
        />
      </div>
      <div className="mt-4">
        <div
          className="flex h-7 bg-rule/60"
          role="img"
          aria-label={`Of ${hY.toFixed(3)} bits received, ${info.toFixed(3)} come from the input and ${(hY - info).toFixed(3)} from the noise`}
        >
          <div
            className="bg-known"
            style={{ width: `${(info / limit) * 100}%` }}
          />
          <div
            className="bg-gold"
            style={{ width: `${((hY - info) / limit) * 100}%` }}
          />
        </div>
        <Readouts
          className="mt-3"
          items={[
            {
              tex: '\\htmlClass{text-known}{I(X;Y)}',
              value: info.toFixed(3),
              unit: 'bits',
              emphasis: true,
            },
            {
              tex: '\\htmlClass{text-gold-ink}{H(Y\\mid X)}',
              value: (hY - info).toFixed(3),
              unit: 'bits',
            },
            { tex: 'H(Y)', value: hY.toFixed(3), unit: 'bits' },
            { tex: kind.formula, value: capacity.toFixed(3), unit: 'bits' },
          ]}
        />
      </div>
    </Figure>
  )
}
