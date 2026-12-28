import { useState } from 'react'
import { ScanLine } from 'lucide-react'
import { useWidth } from '@/components/useWidth.ts'
import type { JointAnalysis, JointTable } from '@/domain/entropy.ts'
import { formatExact } from '@/domain/fraction.ts'
import { num } from '@/lib/format.ts'
import { useLocale } from '@/lib/locale-context.ts'

const COLORS = ['var(--plate-flow-0)', 'var(--plate-fg)', 'var(--plate-flow-2)']

/** Pack the nine joint probabilities against the two marginal distributions. */
function bands(joint: JointTable, analysis: JointAnalysis, height: number) {
  const gap = height * 0.13
  const unit = height - 2 * gap
  function bars(probs: readonly number[]) {
    let y = 0
    return probs.map((p) => {
      const bar = { y, h: p * unit, p }
      y += bar.h + gap
      return bar
    })
  }
  const left = bars(analysis.px)
  const right = bars(analysis.py)
  const ends = right.map((bar) => bar.y)
  const ribbons = left.flatMap((bar, m) => {
    let start = bar.y
    return (joint[m] ?? []).map((p, c) => {
      const h = p * unit
      const end = ends[c] ?? 0
      const ribbon = { m, c, h, start, end }
      start += h
      ends[c] = end + h
      return ribbon
    })
  })
  return { left, right, ribbons }
}

export function CipherFlow({
  joint,
  analysis,
}: {
  readonly joint: JointTable
  readonly analysis: JointAnalysis
}) {
  const { locale, t } = useLocale()
  const [trace, setTrace] = useState(false)
  const [ref, width] = useWidth<HTMLDivElement>(680)
  const small = width < 500
  const height = small ? 225 : 318
  const bar = small ? 8 : 11
  const inset = small ? 44 : 60
  const x0 = inset + bar
  const x1 = width - x0
  const { left, right, ribbons } = bands(joint, analysis, height)
  return (
    <div ref={ref} className="min-w-0">
      <div className="folio mb-2 flex items-center justify-between text-plate-mute sm:mb-4">
        <span>{t('Mensaje', 'Message')}</span>
        <button
          type="button"
          aria-pressed={trace}
          aria-label={t('Seguir el criptograma 1', 'Trace ciphertext 1')}
          onClick={() => setTrace(!trace)}
          className="flex min-h-9 cursor-pointer items-center gap-1.5 border-b border-transparent font-serif text-base font-normal tracking-normal text-gold normal-case hover:border-gold aria-pressed:border-gold"
        >
          <ScanLine aria-hidden className="size-4" />
          {trace ? t('Ver todos', 'Show all') : t('Seguir el 1', 'Trace 1')}
        </button>
        <span>{t('Criptograma', 'Ciphertext')}</span>
      </div>
      <svg
        role="img"
        width={width}
        height={height}
        aria-label={t(
          'Cada banda lleva el color de un mensaje a un criptograma. Su grosor representa la probabilidad de ese par.',
          'Each band carries one message color to one ciphertext. Its thickness gives the probability of that pair.',
        )}
      >
        {ribbons.map(({ m, c, h, start, end }) => {
          const color = COLORS[m]
          // Vary the tangents across a bundle, keeping both ends the exact same thickness.
          const count = Math.max(2, Math.round(h / (small ? 2.2 : 2.8)))
          const curve = (fraction: number) => {
            const y0 = start + fraction * h
            const y1 = end + fraction * h
            const bend = (x1 - x0) * 0.45
            const offset = (fraction - 0.5) * h * Math.sign(end - start)
            return `M${x0} ${y0} C${x0 + bend - offset} ${y0} ${x1 - bend - offset} ${y1} ${x1} ${y1}`
          }
          return (
            <g
              key={`${m}-${c}`}
              className="transition-opacity duration-300"
              opacity={trace && c !== 1 ? 0.12 : 1}
            >
              <rect x={x1} y={end} width={bar} height={h} fill={color} />
              <path
                d={curve(0.5)}
                fill="none"
                stroke={color}
                strokeWidth={h}
                strokeOpacity={0.13}
              />
              <path
                d={Array.from({ length: count + 1 }, (_, i) =>
                  curve(i / count),
                ).join(' ')}
                stroke={color}
                strokeWidth={small ? 0.86 : 1.05}
                opacity={0.88}
                fill="none"
              />
              <path
                d={curve(0.5)}
                pathLength="1"
                className="flow"
                stroke={color}
                strokeWidth={1.8}
                fill="none"
              />
            </g>
          )
        })}
        {[left, right].map((side, i) =>
          side.map(({ y, h, p }, symbol) => {
            const x = i === 0 ? inset - 9 : width - inset + 9
            return (
              <g
                key={`${i}-${symbol}`}
                textAnchor={i === 0 ? 'end' : 'start'}
                className="font-mono transition-opacity"
                opacity={trace && i === 1 && symbol !== 1 ? 0.4 : 1}
              >
                {i === 0 && (
                  <rect
                    x={inset}
                    y={y}
                    width={bar}
                    height={h}
                    fill={COLORS[symbol]}
                  />
                )}
                <text
                  x={x}
                  y={y + h / 2 - (small ? 5 : 2)}
                  fill="var(--plate-fg)"
                  fontSize={small ? 16 : 20}
                  fontWeight={600}
                >
                  {symbol}
                </text>
                <text
                  x={x}
                  y={y + h / 2 + (small ? 10 : 15)}
                  fill="var(--plate-mute)"
                  fontSize={small ? 11 : 12}
                >
                  {i === 0 || Math.abs(p - 1 / 3) < 1e-10
                    ? formatExact(p)
                    : num(p.toFixed(2), locale)}
                </text>
              </g>
            )
          }),
        )}
      </svg>
    </div>
  )
}
