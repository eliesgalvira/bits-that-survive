import { useState } from 'react'
import { Choice, Readouts } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import { gcd, multiplicativeOrder, phi, powerWalk } from '@/domain/modular.ts'

const P = 17
const G = 3
/** Clock position k holds 3^k mod 17. */
const CLOCK = powerWalk(G, P)
const SLOTS = CLOCK.length

function logOf(a: number): number {
  return CLOCK.indexOf(a)
}

export function OrderClock() {
  const [a, setA] = useState(4)
  const [ref, width] = useWidth<HTMLDivElement>(720)
  const size = Math.min(width, 440)
  const r = size / 2 - 46
  const cx = size / 2
  const cy = size / 2
  const k = logOf(a)
  const ord = multiplicativeOrder(a, P) ?? 0
  const walk = powerWalk(a, P)
  const at = (slot: number, radius = r) => {
    const angle = (slot / SLOTS) * 2 * Math.PI - Math.PI / 2
    return [
      cx + radius * Math.cos(angle),
      cy + radius * Math.sin(angle),
    ] as const
  }
  const visited = new Set(walk.map(logOf))
  const points = walk.map((v) => at(logOf(v)))
  const path =
    points
      .map(
        ([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`,
      )
      .join('') + 'Z'

  return (
    <Figure label="Powers of a residue modulo 17 on a clock">
      <div ref={ref} className="flex justify-center">
        <svg
          width={size}
          height={size}
          role="img"
          aria-label={`The walk of the powers of ${a} modulo 17 closes after ${ord} steps`}
        >
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="var(--rule-strong)"
          />
          {ord > 1 && (
            <path
              d={path}
              fill="var(--gold)"
              fillOpacity={0.18}
              stroke="var(--ink)"
              strokeWidth={1.75}
              strokeLinejoin="round"
            />
          )}
          {CLOCK.map((v, slot) => {
            const [x, y] = at(slot)
            const [lx, ly] = at(slot, r + 22)
            const [ex, ey] = at(slot, r - 22)
            const on = visited.has(slot)
            return (
              <g key={v}>
                <circle
                  cx={x}
                  cy={y}
                  r={on ? 5.5 : 3.5}
                  fill={on ? 'var(--ink)' : 'var(--sheet)'}
                  stroke="var(--ink)"
                  strokeWidth={1.25}
                />
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  className="fig-text"
                  fontWeight={on ? 600 : 400}
                >
                  {v}
                </text>
                <text
                  x={ex}
                  y={ey + 4}
                  textAnchor="middle"
                  className="fig-text-sm"
                >
                  {slot === 0 ? '3⁰' : `3${toSup(slot)}`}
                </text>
              </g>
            )
          })}
          {(() => {
            const [x, y] = at(0)
            return (
              <circle
                cx={x}
                cy={y}
                r={10}
                fill="none"
                stroke="var(--focus)"
                strokeWidth={2.5}
              />
            )
          })()}
        </svg>
      </div>
      <div className="mt-5 space-y-4 border-t border-rule pt-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-[0.95rem] text-mute">
            <MathText text="Base $a$" />
          </span>
          <Choice
            label="Base a"
            value={a}
            onChange={setA}
            options={Array.from({ length: P - 1 }, (_, i) => ({
              value: i + 1,
              label: String(i + 1),
            }))}
          />
        </div>
        <Readouts
          items={[
            { tex: 'a', value: `${a} = 3${toSup(k)}` },
            { tex: '\\gcd(k,16)', value: String(gcd(k, SLOTS)) },
            {
              tex: '\\operatorname{ord}(a) = 16/\\gcd(k,16)',
              value: String(ord),
              unit: ord === 1 ? 'step' : 'steps',
              emphasis: true,
            },
            { tex: '\\text{primitive roots}', value: `${phi(SLOTS)} of 16` },
          ]}
        />
        <p className="font-mono text-[0.92rem] text-mute">
          {walk.map((v, i) => `${a}${toSup(i)} ≡ ${v}`).join(',  ')}
          {`,  ${a}${toSup(ord)} ≡ 1`}
        </p>
      </div>
    </Figure>
  )
}

function toSup(n: number): string {
  return String(n)
    .split('')
    .map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)] ?? d)
    .join('')
}
