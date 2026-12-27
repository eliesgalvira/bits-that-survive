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
import { starts } from '@/lib/starts.ts'

const SOURCES = [
  { id: 'halves', label: 'Powers of ½', p: [1 / 2, 1 / 4, 1 / 8, 1 / 8] },
  { id: 'uneven', label: 'Uneven', p: [0.45, 0.3, 0.13, 0.12] },
  { id: 'skewed', label: 'One dominates', p: [0.8, 0.1, 0.06, 0.04] },
]
const FIRST = SOURCES[1] ?? { id: '', label: '', p: [1] }
const MAX = 6
const NAMES = 'ABCD'

export function LengthBound() {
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
    <Figure label="Code length against surprisal for each symbol">
      <div className="space-y-3">
        <ControlRow label="Source">
          <Choice
            label="Source"
            value={source.id}
            onChange={(id) => {
              const next = SOURCES.find((s) => s.id === id) ?? FIRST
              setSource(next)
              setLengths(shannonLengths(next.p))
            }}
            options={SOURCES.map((s) => ({ value: s.id, label: s.label }))}
          />
        </ControlRow>
        <ControlRow label="Lengths">
          <Choice
            label="Lengths"
            value={
              same(best) ? 'huffman' : same(shannonLengths(p)) ? 'shannon' : ''
            }
            onChange={(v) =>
              setLengths(v === 'huffman' ? [...best] : shannonLengths(p))
            }
            options={[
              { value: 'shannon', label: 'Round up $\\log_2\\frac1{p}$' },
              { value: 'huffman', label: 'Shortest possible' },
            ]}
          />
        </ControlRow>
      </div>
      <div ref={ref} className="mt-5 min-w-0">
        <svg
          width={width}
          height={base + 26}
          role="img"
          aria-label={`Gold columns show surprisal, outlined columns show code lengths ${lengths.join(', ')}`}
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
              <span className="text-mute">{Number(v.toFixed(3))}</span>
            </span>
            <span className="flex items-center gap-1">
              <button
                type="button"
                aria-label={`Shorten the word of ${NAMES[i]}`}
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
                aria-label={`Lengthen the word of ${NAMES[i]}`}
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
          { tex: 'H', value: h.toFixed(3), unit: 'bits' },
          {
            tex: '\\bar l=\\sum p_i\\,l_i',
            value: mean.toFixed(3),
            unit: 'binary digits',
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
                  value: efficiency(p, lengths).toFixed(3),
                  emphasis: true,
                },
              ]
            : []),
        ]}
      />
      <p className="mt-3 min-h-[1.6em] text-base" aria-live="polite">
        {!possible ? (
          <span className="text-wrong">
            These lengths ask for more than the whole tree. No uniquely
            decodable code has them.
          </span>
        ) : (
          mean > h + 1e-9 &&
          same(best) && (
            <MathText
              text={`No code beats this one symbol by symbol. It still spends ${(mean - h).toFixed(3)} digits more than the entropy.`}
            />
          )
        )}
      </p>
    </Figure>
  )
}
