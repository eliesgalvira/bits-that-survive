import { useState } from 'react'
import { Slider } from '@/components/controls.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import { binaryEntropy } from '@/domain/entropy.ts'
import { averageLength, extension, huffman } from '@/domain/huffman.ts'
import { cn } from '@/lib/cn.ts'

const SIZES = [1, 2, 3, 4, 5, 6, 7, 8]

export function BlockRate() {
  const [p, setP] = useState(0.8)
  const [ref, width] = useWidth<HTMLDivElement>(700)
  const h = binaryEntropy(p)
  const rates = SIZES.map((n) => {
    const blocks = extension([p, 1 - p], n)
    return averageLength(blocks, huffman(blocks).lengths) / n
  })
  const left = 40
  const top = 12
  const plot = 210
  const max = 2
  const x = (n: number) =>
    left + 18 + ((n - 1) / (SIZES.length - 1)) * (width - left - 46)
  const y = (v: number) => top + (1 - v / max) * plot
  const band = [
    ...SIZES.map((n) => `${x(n)},${y(Math.min(max, h + 1 / n))}`),
    ...[...SIZES].reverse().map((n) => `${x(n)},${y(h)}`),
  ].join(' ')

  return (
    <Figure label="Binary digits per symbol when blocks are coded together">
      <Slider
        id="block-p"
        label="$p(A)$"
        min={0.5}
        max={0.98}
        step={0.01}
        value={p}
        onChange={setP}
        display={p.toFixed(2)}
      />
      <div ref={ref} className="mt-3 min-w-0">
        <svg
          width={width}
          height={top + plot + 42}
          role="img"
          aria-label={`Entropy ${h.toFixed(3)} bits. Digits per symbol for blocks of 1 to 8: ${rates.map((r) => r.toFixed(3)).join(', ')}`}
        >
          <polygon points={band} fill="var(--gold-wash)" />
          {[0, 0.5, 1, 1.5, 2].map((v) => (
            <g key={v}>
              <line
                x1={left}
                x2={width - 4}
                y1={y(v)}
                y2={y(v)}
                stroke="var(--rule)"
              />
              <text
                x={left - 8}
                y={y(v) + 4}
                textAnchor="end"
                className="fig-text-sm"
              >
                {v}
              </text>
            </g>
          ))}
          <line
            x1={left}
            x2={width - 4}
            y1={y(h)}
            y2={y(h)}
            stroke="var(--known)"
            strokeWidth={2}
          />
          <text
            x={width - 6}
            y={y(h) + 16}
            textAnchor="end"
            className="fig-text"
            style={{ fill: 'var(--known)' }}
          >
            H = {h.toFixed(3)}
          </text>
          <text
            x={x(2) + 6}
            y={y(Math.min(max, h + 0.5)) - 6}
            className="fig-text"
            style={{ fill: 'var(--gold-ink)' }}
          >
            H + 1/n
          </text>
          {SIZES.map((n, i) => (
            <g key={n}>
              <circle
                cx={x(n)}
                cy={y(rates[i] ?? 0)}
                r={5}
                fill="var(--ink)"
                stroke="var(--sheet)"
                strokeWidth={1.5}
              />
              <text
                x={x(n)}
                y={top + plot + 18}
                textAnchor="middle"
                className="fig-text-sm"
              >
                {n}
              </text>
            </g>
          ))}
          <text
            x={(left + width) / 2}
            y={top + plot + 36}
            textAnchor="middle"
            className="fig-text-sm"
          >
            symbols per block, n
          </text>
        </svg>
      </div>
      <table className="mt-4 w-full border-t border-rule font-mono text-[0.86rem] tabular-nums">
        <thead>
          <tr className="text-left text-mute">
            <th className="py-2 font-normal">n</th>
            <th className="py-2 text-right font-normal">blocks</th>
            <th className="py-2 text-right font-normal">digits/symbol</th>
            <th className="py-2 text-right font-normal">efficiency</th>
          </tr>
        </thead>
        <tbody>
          {SIZES.map((n, i) => (
            <tr
              key={n}
              className={cn('border-t border-rule', i > 3 && 'max-sm:hidden')}
            >
              <td className="py-1.5">{n}</td>
              <td className="py-1.5 text-right">{2 ** n}</td>
              <td className="py-1.5 text-right">
                {(rates[i] ?? 0).toFixed(3)}
              </td>
              <td className="py-1.5 text-right">
                {(h / (rates[i] ?? 1)).toFixed(3)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Figure>
  )
}
