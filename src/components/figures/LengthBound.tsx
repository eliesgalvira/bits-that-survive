import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Choice, ControlRow, Readouts } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import { entropy, surprisal } from '@/domain/entropy.ts'
import {
  averageLength,
  efficiency,
  huffman,
  shannonLengths,
} from '@/domain/huffman.ts'
import { kraft } from '@/domain/prefix.ts'
import { num } from '@/lib/format.ts'
import { useLocale } from '@/lib/locale-context.ts'
import { starts } from '@/lib/starts.ts'

const SOURCES = [
  {
    id: 'halves',
    labelEn: 'Powers of 1/2',
    labelEs: 'Potencias de 1/2',
    p: [1 / 2, 1 / 4, 1 / 8, 1 / 8],
  },
  {
    id: 'uneven',
    labelEn: 'Uneven',
    labelEs: 'Desigual',
    p: [0.45, 0.3, 0.13, 0.12],
  },
  {
    id: 'skewed',
    labelEn: 'Skewed',
    labelEs: 'Sesgada',
    p: [0.8, 0.1, 0.06, 0.04],
  },
]
const FIRST = SOURCES[1] ?? { id: '', labelEn: '', labelEs: '', p: [1] }
const MAX = 6
const NAMES = 'ABCD'

export function LengthBound() {
  const { locale, t } = useLocale()
  const [source, setSource] = useState(FIRST)
  const [lengths, setLengths] = useState(() => shannonLengths(FIRST.p))
  const [ref, width] = useWidth<HTMLDivElement>(700)
  const { p } = source
  const h = entropy(p)
  const mean = averageLength(p, lengths)
  const sum = kraft(lengths, 2)
  const possible = sum.num <= sum.den
  const best = huffman(p).lengths
  const same = (other: readonly number[]) =>
    other.every((l, i) => l === lengths[i])

  const left = 34
  const unit = width < 500 ? 30 : 36
  const top = 14
  const base = top + MAX * unit
  const span = width - left - 4
  const xs = starts(
    p.map((v) => v * span),
    left,
  )
  const set = (i: number, delta: number) =>
    setLengths(
      lengths.map((l, j) =>
        i === j ? Math.min(MAX, Math.max(1, l + delta)) : l,
      ),
    )

  return (
    <Figure
      label={t(
        'Longitud de palabra frente a información propia de cada símbolo',
        'Code length against surprisal for each symbol',
      )}
    >
      <div className="space-y-3">
        <ControlRow label={t('Fuente', 'Source')}>
          <Choice
            label={t('Fuente', 'Source')}
            value={source.id}
            onChange={(id) => {
              const next = SOURCES.find((s) => s.id === id) ?? FIRST
              setSource(next)
              setLengths(shannonLengths(next.p))
            }}
            options={SOURCES.map((s) => ({
              value: s.id,
              label: locale === 'es' ? s.labelEs : s.labelEn,
            }))}
          />
        </ControlRow>
        <ControlRow label={t('Longitudes', 'Lengths')}>
          <Choice
            label={t('Longitudes', 'Lengths')}
            value={
              same(best) ? 'huffman' : same(shannonLengths(p)) ? 'shannon' : ''
            }
            onChange={(v) =>
              setLengths(v === 'huffman' ? [...best] : shannonLengths(p))
            }
            options={[
              { value: 'shannon', label: '$\\lceil \\log_2(1/p)\\rceil$' },
              { value: 'huffman', label: 'Huffman' },
            ]}
          />
        </ControlRow>
      </div>
      <div ref={ref} className="mt-5 min-w-0">
        <svg
          width={width}
          height={base + 26}
          role="img"
          aria-label={t(
            `Las columnas doradas muestran la información propia y las contorneadas las longitudes de código ${lengths.join(', ')}`,
            `Gold columns show surprisal, outlined columns show code lengths ${lengths.join(', ')}`,
          )}
        >
          {Array.from({ length: MAX + 1 }, (_, b) => (
            <g key={b}>
              <line
                x1={left}
                x2={width - 4}
                y1={base - b * unit}
                y2={base - b * unit}
                stroke="var(--rule)"
              />
              <text
                x={left - 8}
                y={base - b * unit + 4}
                textAnchor="end"
                className="fig-text-sm"
              >
                {b}
              </text>
            </g>
          ))}
          {p.map((v, i) => {
            const w = v * span
            const x = xs[i] ?? left
            const s = surprisal(v)
            const l = lengths[i] ?? 0
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={base - s * unit}
                  width={w}
                  height={s * unit}
                  fill="var(--gold)"
                  fillOpacity={0.75}
                  stroke="var(--sheet)"
                />
                <rect
                  x={x + 1}
                  y={base - l * unit}
                  width={Math.max(0, w - 2)}
                  height={l * unit}
                  fill="none"
                  stroke={possible ? 'var(--ink)' : 'var(--wrong)'}
                  strokeWidth={2}
                />
                <text
                  x={x + w / 2}
                  y={base + 18}
                  textAnchor="middle"
                  className="fig-text"
                >
                  {NAMES[i]}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t sm:gap-x-6 border-rule pt-4 lg:grid-cols-4">
        {p.map((v, i) => (
          <li key={i} className="flex items-center justify-between gap-1">
            <span className="whitespace-nowrap font-mono text-[0.82rem] sm:text-[0.9rem]">
              {NAMES[i]}{' '}
              <span className="text-mute">
                {num(Number(v.toFixed(3)), locale)}
              </span>
            </span>
            <span className="flex items-center gap-1">
              <button
                type="button"
                aria-label={t(
                  `Acortar la palabra de ${NAMES[i]}`,
                  `Shorten the word of ${NAMES[i]}`,
                )}
                disabled={lengths[i] === 1}
                onClick={() => set(i, -1)}
                className="inline-flex size-8 sm:size-9 cursor-pointer items-center justify-center rounded-sm border border-rule-strong bg-paper enabled:hover:border-ink disabled:cursor-default disabled:opacity-40"
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <span className="w-5 text-center font-mono text-ink">
                {lengths[i]}
              </span>
              <button
                type="button"
                aria-label={t(
                  `Alargar la palabra de ${NAMES[i]}`,
                  `Lengthen the word of ${NAMES[i]}`,
                )}
                disabled={lengths[i] === MAX}
                onClick={() => set(i, 1)}
                className="inline-flex size-8 sm:size-9 cursor-pointer items-center justify-center rounded-sm border border-rule-strong bg-paper enabled:hover:border-ink disabled:cursor-default disabled:opacity-40"
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </span>
          </li>
        ))}
      </ul>
      <Readouts
        className="mt-5 border-t border-rule pt-4"
        items={[
          { tex: 'H', value: num(h.toFixed(3), locale), unit: 'bits' },
          {
            tex: '\\bar l',
            value: num(mean.toFixed(3), locale),
            unit: t('bits/símb.', 'bits/sym'),
          },
          {
            tex: '\\sum 2^{-l_i}',
            value:
              sum.num % sum.den === 0
                ? sum.num / sum.den
                : `${sum.num}/${sum.den}`,
          },
          ...(possible
            ? [
                {
                  tex: 'H/\\bar l',
                  value: num(efficiency(p, lengths).toFixed(3), locale),
                  emphasis: true,
                },
              ]
            : []),
        ]}
      />
      <p className="mt-3 min-h-[1.6em] text-base" aria-live="polite">
        {!possible ? (
          <span className="text-wrong">
            {t(
              'La suma de Kraft supera 1, así que no existe ningún código de decodificación única con estas longitudes.',
              'Kraft sum exceeds 1, so no uniquely decodable code exists with these lengths.',
            )}
          </span>
        ) : (
          mean > h + 1e-9 &&
          same(best) && (
            <MathText
              text={t(
                `Código óptimo símbolo a símbolo, todavía ${(mean - h).toFixed(3).replace('.', ',')} bits por encima de $H$.`,
                `Optimal symbol-by-symbol code, still ${(mean - h).toFixed(3)} bits above $H$.`,
              )}
            />
          )
        )}
      </p>
    </Figure>
  )
}
