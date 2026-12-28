import { useState } from 'react'
import { Choice, ControlRow, Readouts, Slider } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import { showBits } from '@/domain/gf2.ts'
import { cn } from '@/lib/cn.ts'
import { useLocale } from '@/lib/locale-context.ts'
import {
  allCycles,
  coefficient,
  degree,
  isIrreducible,
  isPrimitive,
  polyTex,
  registerOutput,
  stateAfter,
  toBits,
  type Poly,
} from '@/domain/poly2.ts'

const REGISTERS: Record<string, Poly> = {
  p3: 0b1011n,
  p4: 0b10011n,
  i4: 0b11111n,
  r4: 0b10101n,
}
const PILL = { w: 40, h: 22 }
const SPACING = 50
/** Output bits listed under the rings. */
const OUTPUT = 20

/** The register: one cell per power of D, fed back where c(D) has a term. */
function Register({
  c,
  state,
  width,
}: {
  readonly c: Poly
  readonly state: Poly
  readonly width: number
}) {
  const { t } = useLocale()
  const r = degree(c)
  const dx = Math.min(110, (width - 60) / r)
  const x0 = (width - dx * r) / 2 + 8
  const cell = 36
  const y = 30
  const low = 86
  const right = x0 + dx * (r - 1) + cell
  const live = coefficient(state, r - 1) === 1
  const feed = live ? 'var(--focus)' : 'var(--rule-strong)'
  return (
    <svg
      width={width}
      height={104}
      role="img"
      aria-label={t(
        `Registro con estado ${showBits(toBits(state, r))}, potencia mayor a la izquierda`,
        `Register holding ${showBits(toBits(state, r))}, highest power first`,
      )}
    >
      <path
        d={`M${x0} ${y}H${x0 - 16}V${low}H${right + 16}V${y}H${right}`}
        fill="none"
        stroke={feed}
        strokeWidth={live ? 2.25 : 1.5}
      />
      {Array.from({ length: r }, (_, i) => {
        const x = x0 + (r - 1 - i) * dx
        const mid = x + (dx + cell) / 2
        const tap = i > 0 && coefficient(c, i) === 1
        const on = coefficient(state, i) === 1
        return (
          <g key={i}>
            {i > 0 && (
              <line
                x1={x + cell}
                x2={x + dx}
                y1={y}
                y2={y}
                stroke="var(--ink)"
                strokeWidth={1.5}
              />
            )}
            {tap && (
              <>
                <line
                  x1={mid}
                  x2={mid}
                  y1={y + 9}
                  y2={low}
                  stroke={feed}
                  strokeWidth={live ? 2.25 : 1.5}
                />
                <circle
                  cx={mid}
                  cy={y}
                  r={9}
                  fill="var(--gold)"
                  stroke="var(--ink)"
                  strokeWidth={1.25}
                />
                <path
                  d={`M${mid - 5} ${y}h10M${mid} ${y - 5}v10`}
                  stroke="var(--plate)"
                  strokeWidth={1.75}
                />
              </>
            )}
            <rect
              x={x}
              y={y - cell / 2}
              width={cell}
              height={cell}
              fill={on ? 'var(--known-wash)' : 'var(--paper)'}
              stroke={on ? 'var(--known)' : 'var(--ink)'}
              strokeWidth={1.5}
            />
            <text
              x={x + cell / 2}
              y={y + 5}
              textAnchor="middle"
              className="fig-text"
              style={{ fontSize: 16 }}
              fontWeight={600}
            >
              {on ? 1 : 0}
            </text>
            <text
              x={x + cell / 2}
              y={y + cell / 2 + 17}
              textAnchor="middle"
              className="fig-text-sm"
            >
              {i === 0 ? '1' : i === 1 ? 'D' : `D${'²³'[i - 2] ?? ''}`}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

type Ring = {
  readonly states: readonly Poly[]
  readonly radius: number
  readonly cx: number
  readonly cy: number
}

/** Rings laid out in rows from left to right, largest first. */
function layout(cycles: readonly (readonly Poly[])[], width: number) {
  const rings: Ring[] = []
  let x = 0
  let y = 0
  let row = 0
  for (const states of [...cycles].sort((a, b) => b.length - a.length)) {
    const radius =
      states.length === 1 ? 0 : SPACING / 2 / Math.sin(Math.PI / states.length)
    const w = 2 * radius + PILL.w + 6
    const h = 2 * radius + PILL.h + 10
    if (x > 0 && x + w > width) {
      x = 0
      y += row + 10
      row = 0
    }
    rings.push({ states, radius, cx: x + w / 2, cy: y + h / 2 })
    x += w + 18
    row = Math.max(row, h)
  }
  const right = Math.max(...rings.map((g) => g.cx + g.radius + PILL.w / 2))
  return { rings, height: y + row, inset: Math.max(0, (width - right) / 2) }
}

export function StateCycles() {
  const { t } = useLocale()
  const [ref, width] = useWidth<HTMLDivElement>(806)
  const [id, setId] = useState('p4')
  const [start, setStart] = useState<Poly>(0b0101n)
  const [steps, setSteps] = useState(0)
  const c = REGISTERS[id] ?? 0b10011n
  const r = degree(c)
  const cycles = allCycles(c)
  const { rings, height, inset } = layout(cycles, width)
  const state = stateAfter(steps, start, c)
  const output = registerOutput(start, c, OUTPUT)
  const period = cycles.find((s) => s.includes(start))?.length ?? 1
  const name = (s: Poly) => showBits(toBits(s, r))
  const kind = isPrimitive(c)
    ? t(
        'Primitivo. Un solo ciclo recorre todos los estados no nulos.',
        'Primitive. One cycle visits every nonzero state.',
      )
    : isIrreducible(c)
      ? t(
          `Irreducible (no primitivo). Todos los ciclos no nulos tienen la misma longitud, divisor de $2^{${r}}-1=${2 ** r - 1}$.`,
          `Irreducible (non-primitive). Every nonzero cycle shares the same length, dividing $2^{${r}}-1=${2 ** r - 1}$.`,
        )
      : t(
          'Reducible. La longitud del ciclo depende del estado inicial.',
          'Reducible. Cycle length depends on the starting state.',
        )

  return (
    <Figure
      label={t(
        'Estados de un registro de desplazamiento con realimentación',
        'States of a shift register with feedback',
      )}
    >
      <ControlRow label={t('Conexiones $c(D)$', 'Connections $c(D)$')}>
        <Choice
          label={t('Polinomio de conexiones', 'Connection polynomial')}
          value={id}
          onChange={(v) => {
            setId(v)
            setStart(v === 'p3' ? 0b101n : 0b0101n)
            setSteps(0)
          }}
          options={Object.entries(REGISTERS).map(([value, p]) => ({
            value,
            label: `$${polyTex(p)}$`,
          }))}
        />
      </ControlRow>
      <div ref={ref} className="mt-5 min-w-0">
        <Register c={c} state={state} width={width} />
        <svg
          width={width}
          height={height}
          className="mt-3"
          role="group"
          aria-label={t('Ciclos de estados', 'State cycles')}
        >
          <g transform={`translate(${inset} 0)`}>
            {rings.map((ring) => {
              const count = ring.states.length
              const angle = (i: number) =>
                (2 * Math.PI * i) / count - Math.PI / 2
              return (
                <g key={name(ring.states[0] ?? 0n)}>
                  <circle
                    cx={ring.cx}
                    cy={ring.cy}
                    r={ring.radius}
                    fill="none"
                    stroke="var(--rule-strong)"
                    strokeWidth={1.5}
                  />
                  {count > 3 && (
                    <path
                      d={`M${ring.cx - 4} ${ring.cy - ring.radius * 0.55 - 5}l8 5l-8 5z`}
                      fill="var(--mute)"
                    />
                  )}
                  {count > 3 && (
                    <text
                      x={ring.cx}
                      y={ring.cy + 9}
                      textAnchor="middle"
                      className="fig-text"
                      style={{ fill: 'var(--ink)', fontSize: 16 }}
                    >
                      {count}
                    </text>
                  )}
                  {ring.states.map((s, i) => {
                    const x = ring.cx + ring.radius * Math.cos(angle(i))
                    const y = ring.cy + ring.radius * Math.sin(angle(i))
                    const now = s === state
                    return (
                      <g
                        key={name(s)}
                        role="button"
                        tabIndex={0}
                        aria-pressed={now}
                        aria-label={t(
                          `Partir del estado ${name(s)}`,
                          `Start from state ${name(s)}`,
                        )}
                        className="cursor-pointer"
                        onClick={() => {
                          setStart(s)
                          setSteps(0)
                        }}
                        onKeyDown={(ev) => {
                          if (ev.key === 'Enter' || ev.key === ' ') {
                            ev.preventDefault()
                            setStart(s)
                            setSteps(0)
                          }
                        }}
                      >
                        <rect
                          x={x - PILL.w / 2}
                          y={y - PILL.h / 2}
                          width={PILL.w}
                          height={PILL.h}
                          rx={3}
                          fill={now ? 'var(--focus)' : 'var(--sheet)'}
                          stroke={
                            now
                              ? 'var(--focus)'
                              : s === start
                                ? 'var(--known)'
                                : 'var(--rule-strong)'
                          }
                          strokeWidth={s === start ? 2 : 1}
                        />
                        <text
                          x={x}
                          y={y + 4}
                          textAnchor="middle"
                          className="fig-text"
                          fontWeight={now ? 600 : 400}
                          style={{ fill: now ? 'var(--sheet)' : 'var(--text)' }}
                        >
                          {name(s)}
                        </text>
                      </g>
                    )
                  })}
                </g>
              )
            })}
          </g>
        </svg>
      </div>
      <div className="mt-5 grid items-end gap-x-6 gap-y-3 border-t border-rule pt-4 sm:grid-cols-[1fr_auto]">
        <Slider
          id="register-steps"
          label={t('Iteraciones $N$', 'Clock ticks $N$')}
          min={0}
          max={100}
          step={1}
          value={steps}
          onChange={setSteps}
          display={steps}
        />
        <button
          type="button"
          onClick={() => setSteps(steps + 1)}
          disabled={steps >= 100}
          className="min-h-10 cursor-pointer rounded-sm border border-ink bg-ink px-3.5 text-[0.98rem] text-paper disabled:cursor-default disabled:opacity-40"
        >
          {t('Un paso', 'One tick')}
        </button>
      </div>
      <Readouts
        className="mt-4"
        items={[
          { tex: 'S_0(D)', value: name(start) },
          {
            tex: 'S_N(D)=D^N S_0(D)\\bmod c(D)',
            value: name(state),
            emphasis: true,
          },
          { tex: t('\\text{periodo}', '\\text{period}'), value: period },
          {
            tex: t('N\\bmod \\text{periodo}', 'N\\bmod \\text{period}'),
            value: steps % period,
          },
        ]}
      />
      <p className="mt-3" aria-live="polite">
        <MathText text={kind} />
      </p>
      <div className="mt-4 border-t border-rule pt-4">
        <p className="text-[0.95rem] text-mute">
          {t('Bits de salida desde el instante 0', 'Output bits from tick 0')}
        </p>
        <p className="mt-1 flex flex-wrap font-mono text-[1.1rem]">
          {output.map((b, i) => (
            <span
              key={i}
              className={cn(
                'px-[0.2em]',
                i < r && 'border-b-2 border-known',
                i === steps && 'bg-focus font-semibold text-sheet',
              )}
            >
              {b}
            </span>
          ))}
        </p>
      </div>
    </Figure>
  )
}
