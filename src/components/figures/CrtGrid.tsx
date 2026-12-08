import { useState } from 'react'
import { Choice, Readouts, Slider } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import {
  carmichael,
  gcd,
  multiplicativeOrder,
  phi,
  powerWalk,
} from '@/domain/modular.ts'

const P = 3
const Q = 5
const N = P * Q
const UNITS = Array.from({ length: N }, (_, t) => t).filter(
  (t) => gcd(t, N) === 1,
)

type Mode = 'count' | 'powers'

export function CrtGrid() {
  const [mode, setMode] = useState<Mode>('count')
  const [t, setT] = useState(7)
  const [a, setA] = useState(2)
  const [ref, width] = useWidth<HTMLDivElement>(720)
  const cell = Math.min(72, Math.floor((width - 60) / Q))
  const left = 48
  const top = 34
  const w = left + cell * Q + 8
  const h = top + cell * P + 8

  const sequence =
    mode === 'count'
      ? Array.from({ length: t + 1 }, (_, i) => i)
      : powerWalk(a, N)
  const pos = (v: number) =>
    [left + (v % Q) * cell + cell / 2, top + (v % P) * cell + cell / 2] as const
  const last = sequence[sequence.length - 1] ?? 0
  const ordP = multiplicativeOrder(a % P, P) ?? 0
  const ordQ = multiplicativeOrder(a % Q, Q) ?? 0
  const ordN = multiplicativeOrder(a, N) ?? 0

  return (
    <Figure label="Numbers modulo 15 placed by their remainders modulo 3 and modulo 5">
      <div ref={ref} className="flex justify-center">
        <svg
          width={w}
          height={h}
          role="img"
          aria-label="A 3 by 5 grid, row is the remainder mod 3 and column the remainder mod 5"
        >
          <defs>
            <pattern
              id="no-inverse"
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="7"
                stroke="var(--rule-strong)"
                strokeWidth="2.5"
              />
            </pattern>
            <marker
              id="arrow-ink"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10z" fill="var(--ink)" />
            </marker>
          </defs>
          <text
            x={left + (cell * Q) / 2}
            y={12}
            textAnchor="middle"
            className="fig-text-sm"
          >
            column = t mod 5
          </text>
          <text
            x={14}
            y={top + (cell * P) / 2}
            textAnchor="middle"
            className="fig-text-sm"
            transform={`rotate(-90 14 ${top + (cell * P) / 2})`}
          >
            row = t mod 3
          </text>
          {Array.from({ length: Q }, (_, c) => (
            <text
              key={`c${c}`}
              x={left + c * cell + cell / 2}
              y={top - 6}
              textAnchor="middle"
              className="fig-text-sm"
            >
              {c}
            </text>
          ))}
          {Array.from({ length: P }, (_, r) => (
            <text
              key={`r${r}`}
              x={left - 10}
              y={top + r * cell + cell / 2 + 4}
              textAnchor="end"
              className="fig-text-sm"
            >
              {r}
            </text>
          ))}
          {Array.from({ length: N }, (_, v) => {
            const r = v % P
            const c = v % Q
            const unit = r !== 0 && c !== 0
            return (
              <rect
                key={v}
                x={left + c * cell}
                y={top + r * cell}
                width={cell}
                height={cell}
                fill={unit ? 'var(--sheet)' : 'url(#no-inverse)'}
                stroke="var(--rule-strong)"
              />
            )
          })}
          {sequence.slice(1).map((v, i) => {
            const prev = sequence[i] ?? 0
            const [x0, y0] = pos(prev)
            const [x1, y1] = pos(v)
            const wraps =
              Math.abs((v % Q) - (prev % Q)) > 1 ||
              Math.abs((v % P) - (prev % P)) > 1
            if (mode === 'count' && wraps) return null
            const dx = x1 - x0
            const dy = y1 - y0
            const len = Math.hypot(dx, dy) || 1
            const s = 15 / len
            return (
              <line
                key={`${prev}-${v}`}
                x1={x0 + dx * s}
                y1={y0 + dy * s}
                x2={x1 - dx * s}
                y2={y1 - dy * s}
                stroke="var(--ink)"
                strokeWidth={1.4}
                strokeDasharray={mode === 'powers' ? '4 3' : undefined}
                markerEnd="url(#arrow-ink)"
              />
            )
          })}
          {sequence.map((v) => {
            const [x, y] = pos(v)
            return (
              <text
                key={`v${v}`}
                x={x}
                y={y + 5}
                textAnchor="middle"
                className="fig-text"
                fontSize={15}
                fontWeight={600}
              >
                {v}
              </text>
            )
          })}
          {(() => {
            const [x, y] = pos(last)
            return (
              <rect
                x={x - cell / 2 + 2}
                y={y - cell / 2 + 2}
                width={cell - 4}
                height={cell - 4}
                fill="none"
                stroke="var(--focus)"
                strokeWidth={2.5}
              />
            )
          })()}
        </svg>
      </div>
      <div className="mt-5 space-y-4 border-t border-rule pt-4">
        <Choice
          label="What to place"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'count', label: 'Count $t = 0, 1, 2, \\dots$' },
            { value: 'powers', label: 'Powers $a^k \\bmod 15$' },
          ]}
        />
        {mode === 'count' ? (
          <>
            <Slider
              id="crt-t"
              label="$t$"
              value={t}
              min={0}
              max={N - 1}
              step={1}
              onChange={setT}
              display={`${t} → row ${t % P}, column ${t % Q}`}
            />
            <Readouts
              items={[
                { tex: '\\text{cells filled}', value: `${t + 1} of ${N}` },
                {
                  tex: '\\varphi(15) = 2\\times 4',
                  value: String(phi(N)),
                  unit: 'unhatched cells',
                },
              ]}
            />
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[0.95rem] text-mute">
                <MathText text="Base $a$" />
              </span>
              <Choice
                label="Base a"
                value={a}
                onChange={setA}
                options={UNITS.map((u) => ({ value: u, label: String(u) }))}
              />
            </div>
            <Readouts
              items={[
                {
                  tex: '\\operatorname{ord}_3(a)',
                  value: String(ordP),
                  unit: ordP === 1 ? 'step to its row' : 'steps to its row',
                },
                {
                  tex: '\\operatorname{ord}_5(a)',
                  value: String(ordQ),
                  unit:
                    ordQ === 1 ? 'step to its column' : 'steps to its column',
                },
                {
                  tex: '\\operatorname{ord}_{15}(a)',
                  value: String(ordN),
                  unit: ordN === 1 ? 'step' : 'steps',
                  emphasis: true,
                },
                {
                  tex: '\\lambda(15)',
                  value: String(carmichael(N)),
                  unit: 'steps max',
                },
              ]}
            />
          </>
        )}
      </div>
    </Figure>
  )
}
