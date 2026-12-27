import { useState } from 'react'
import { Choice, ControlRow, Readouts, Slider } from '@/components/controls.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import { binaryEntropy } from '@/domain/entropy.ts'
import {
  flipDistribution,
  flipQuantile,
  log2Ball,
} from '@/domain/long-blocks.ts'

const SIZES = [10, 50, 200, 1000, 4000]
const BINS = 100

export function NoiseCloud() {
  const [n, setN] = useState(50)
  const [p, setP] = useState(0.1)
  const [ref, width] = useWidth<HTMLDivElement>(700)
  const flips = flipDistribution(n, p)
  const radius = flipQuantile(n, p, 0.99)
  const patterns = log2Ball(n, radius)
  const h = binaryEntropy(p)

  const height = 170
  const top = 20
  const left = 4
  const span = width - 8
  // Ten bits can flip almost anywhere; longer blocks stay in the left part.
  const shown = n === 10 ? 1.05 : 0.6
  // Short blocks get one bar per count; long ones are grouped into bins.
  const bars = n <= BINS ? n + 1 : BINS * shown
  const groups = Array.from({ length: Math.ceil(bars) }, (_, b) => {
    const from = n <= BINS ? b : Math.ceil((b / BINS) * n)
    const to = n <= BINS ? b + 1 : Math.ceil(((b + 1) / BINS) * n)
    return {
      from,
      to,
      mass: flips.slice(from, to).reduce((s, v) => s + v, 0),
    }
  }).filter((g) => g.from / n <= shown)
  const peak = Math.max(...groups.map((g) => g.mass))
  const x = (f: number) => left + (f / shown) * span

  return (
    <Figure label="How many bits the noise flips in a block">
      <div className="grid items-center gap-x-10 gap-y-3 sm:grid-cols-2">
        <ControlRow label="Bits per block">
          <Choice
            label="Bits per block"
            value={n}
            onChange={setN}
            options={SIZES.map((v) => ({ value: v, label: String(v) }))}
          />
        </ControlRow>
        <Slider
          id="cloud-p"
          label="Flip probability $p$"
          min={0.01}
          max={0.4}
          step={0.01}
          value={p}
          onChange={setP}
          display={p.toFixed(2)}
        />
      </div>
      <div ref={ref} className="mt-4 min-w-0">
        <svg
          width={width}
          height={top + height + 40}
          role="img"
          aria-label={`With ${n} bits, 99 percent of blocks have at most ${radius} flips`}
        >
          {groups.map((g) => {
            const hgt = (g.mass / peak) * height
            const start = n <= BINS ? (g.from - 0.5) / n : g.from / n
            const end = n <= BINS ? (g.from + 0.5) / n : g.to / n
            const x0 = Math.max(left, x(start))
            return (
              <rect
                key={g.from}
                x={x0}
                y={top + height - hgt}
                width={Math.max(0.5, Math.min(width, x(end)) - x0 - 1)}
                height={hgt}
                fill={g.from <= radius ? 'var(--gold)' : 'var(--wrong)'}
              />
            )
          })}
          <line
            x1={left}
            x2={width - 4}
            y1={top + height}
            y2={top + height}
            stroke="var(--rule-strong)"
          />
          <line
            x1={x(p)}
            x2={x(p)}
            y1={top - 16}
            y2={top + height}
            stroke="var(--ink)"
            strokeDasharray="3 3"
          />
          <text x={x(p) + 6} y={top - 5} className="fig-text">
            p = {p.toFixed(2)}
          </text>
          {(n === 10
            ? [0, 0.2, 0.4, 0.6, 0.8, 1]
            : [0, 0.1, 0.2, 0.3, 0.4, 0.5]
          ).map((f) => (
            <text
              key={f}
              x={x(f)}
              y={top + height + 17}
              textAnchor={f === 0 ? 'start' : 'middle'}
              className="fig-text-sm"
            >
              {f}
            </text>
          ))}
          <text
            x={x(shown / 2)}
            y={top + height + 34}
            textAnchor="middle"
            className="fig-text-sm"
          >
            fraction of the block that flips
          </text>
        </svg>
      </div>
      <Readouts
        className="mt-3 border-t border-rule pt-4"
        items={[
          {
            tex: '\\text{99\\% of blocks have at most}',
            value: radius,
            unit: `flips of ${n}`,
          },
          {
            tex: '\\text{patterns to allow for}',
            value: (
              <>
                2<sup>{patterns.toFixed(1)}</sup>
              </>
            ),
          },
          {
            tex: '\\text{bits per symbol to list them}',
            value: (patterns / n).toFixed(3),
          },
          { tex: 'h(p)', value: h.toFixed(3), emphasis: true },
        ]}
      />
    </Figure>
  )
}
