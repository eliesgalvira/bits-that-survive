import { useState } from 'react'
import { Readouts, Slider } from '@/components/controls.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import { binaryEntropy } from '@/domain/entropy.ts'
import { hammingBitError, repetitionBitError } from '@/domain/long-blocks.ts'

const REPEATS = [3, 5, 7, 9, 11]
const REDUNDANCY = [3, 4, 5, 6]
const FLOOR = -12
const COLORS: Record<string, string> = {
  plain: 'var(--ink)',
  repeat: 'var(--gold)',
  hamming: 'var(--focus)',
}

export function RateMap() {
  const [exponent, setExponent] = useState(-2)
  const [ref, width] = useWidth<HTMLDivElement>(700)
  const p = 10 ** exponent
  const capacity = 1 - binaryEntropy(p)
  const points = [
    { name: '', rate: 1, error: p, family: 'plain' },
    ...REPEATS.map((n) => ({
      name: String(n),
      rate: 1 / n,
      error: repetitionBitError(n, p),
      family: 'repeat',
    })),
    ...REDUNDANCY.map((r) => {
      const n = 2 ** r - 1
      return {
        name: String(n),
        rate: (n - r) / n,
        error: hammingBitError(r, p),
        family: 'hamming',
      }
    }),
  ]
  const left = 46
  const top = 14
  const plot = 250
  const x = (rate: number) => left + rate * (width - left - 20)
  const y = (error: number) =>
    top + (Math.max(FLOOR, Math.log10(error)) / FLOOR) * plot

  return (
    <Figure label="Rate against bit error rate for simple codes">
      <Slider
        id="map-p"
        label="Flip probability $p$ of the channel"
        min={-4}
        max={-0.7}
        step={0.05}
        value={exponent}
        onChange={setExponent}
        display={p >= 0.01 ? p.toFixed(3) : p.toExponential(1)}
      />
      <div ref={ref} className="mt-4 min-w-0">
        <svg
          width={width}
          height={top + plot + 40}
          role="img"
          aria-label={`Capacity ${capacity.toFixed(3)}. ${points.map((c) => `${c.name}: rate ${c.rate.toFixed(2)}, error ${c.error.toExponential(1)}`).join('. ')}`}
        >
          <rect
            x={left}
            y={top}
            width={x(capacity) - left}
            height={plot}
            fill="var(--known-wash)"
          />
          {[0, -2, -4, -6, -8, -10, -12].map((e) => (
            <g key={e}>
              <line
                x1={left}
                x2={width - 20}
                y1={y(10 ** e)}
                y2={y(10 ** e)}
                stroke="var(--rule)"
              />
              <text
                x={left - 6}
                y={y(10 ** e) + 4}
                textAnchor="end"
                className="fig-text-sm"
              >
                {e === 0 ? '1' : `1e${e}`}
              </text>
            </g>
          ))}
          {[0, 0.25, 0.5, 0.75, 1].map((r) => (
            <text
              key={r}
              x={x(r)}
              y={top + plot + 17}
              textAnchor="middle"
              className="fig-text-sm"
            >
              {r}
            </text>
          ))}
          <text
            x={x(0.5)}
            y={top + plot + 34}
            textAnchor="middle"
            className="fig-text-sm"
          >
            rate k/n, message bits per bit sent
          </text>
          <line
            x1={x(capacity)}
            x2={x(capacity)}
            y1={top}
            y2={top + plot}
            stroke="var(--known)"
            strokeWidth={2.5}
          />
          <text
            x={x(capacity) - 8}
            y={top + plot - 10}
            textAnchor="end"
            className="fig-text"
            style={{ fill: 'var(--known)' }}
            fontWeight={600}
          >
            C = {capacity.toFixed(3)}
          </text>
          {points.map((c) => (
            <g key={`${c.family}-${c.name}`}>
              {Math.log10(c.error) < FLOOR ? (
                // Off the scale: an arrow at the bottom edge.
                <path
                  d={`M${x(c.rate) - 5},${top + plot - 5}h10l-5,10z`}
                  fill={COLORS[c.family]}
                  stroke="var(--sheet)"
                />
              ) : (
                <circle
                  cx={x(c.rate)}
                  cy={y(c.error)}
                  r={c.rate < capacity ? 5 : 4.25}
                  fill={c.rate < capacity ? COLORS[c.family] : 'var(--sheet)'}
                  stroke={c.rate < capacity ? 'var(--sheet)' : COLORS[c.family]}
                  strokeWidth={c.rate < capacity ? 1.5 : 2}
                />
              )}
              <text
                x={x(c.rate) - (c.name === '11' ? 8 : 0)}
                y={y(c.error) + (c.name === '11' ? 4 : -10)}
                textAnchor={c.name === '11' ? 'end' : 'middle'}
                className="fig-text-sm"
                style={{ fill: 'var(--text)' }}
              >
                {c.name}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-1 text-[0.95rem] text-mute">
        {[
          ['plain', 'no code'],
          ['repeat', 'each bit sent n times'],
          ['hamming', 'Hamming code of length n'],
        ].map(([family = '', text]) => (
          <li key={family} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ background: COLORS[family] }}
            />
            {text}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-full border-2 border-focus" />
          rate above C
        </li>
        {points.some((c) => Math.log10(c.error) < FLOOR) && (
          <li className="flex items-center gap-2">
            <svg width={10} height={10} aria-hidden>
              <path d="M0,0h10l-5,10z" fill="var(--gold)" />
            </svg>
            below 1e-12
          </li>
        )}
      </ul>
      <Readouts
        className="mt-3 border-t border-rule pt-4"
        items={[
          {
            tex: '\\text{3 copies, rate } 0.33',
            value: repetitionBitError(3, p).toExponential(1),
          },
          {
            tex: '\\text{Hamming }(7,4)\\text{, rate } 0.57',
            value: hammingBitError(3, p).toExponential(1),
          },
          {
            tex: 'C=1-h(p)',
            value: capacity.toFixed(3),
            emphasis: true,
          },
        ]}
      />
    </Figure>
  )
}
