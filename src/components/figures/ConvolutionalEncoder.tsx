import { useState } from 'react'
import { BitRow } from '@/components/BitRow.tsx'
import { Choice, ControlRow, StepButtons } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { clampStep, useLessonParams } from '@/components/useStepParam.ts'
import {
  allTransitions,
  convolutional,
  run,
  stateCount,
  stateName,
  type ConvolutionalCode,
  type Transition,
} from '@/domain/convolutional.ts'
import { flip, showBits, type Bit } from '@/domain/gf2.ts'
import { useLocale } from '@/lib/locale-context.ts'

const CODES: Record<
  string,
  { labelEn: string; labelEs: string; code: ConvolutionalCode }
> = {
  two: {
    labelEn: '2 cells (m = 2)',
    labelEs: '2 celdas (m = 2)',
    code: convolutional('111', '101'),
  },
  one: {
    labelEn: '1 cell (m = 1)',
    labelEs: '1 celda (m = 1)',
    code: convolutional('10', '11'),
  },
}

const inputName = (m: number, i: number) => (i === 0 ? 'U' : `S${m - i}`)
/** `V_1=U+S_1+S_0` */
const equations = (code: ConvolutionalCode) =>
  code.generators
    .map(
      (g, j) =>
        `$V_${j + 1}=${g
          .flatMap((b, i) =>
            b === 0 ? [] : [i === 0 ? 'U' : `S_${code.m - i}`],
          )
          .join('+')}$`,
    )
    .join(', ')

/** The register, its taps and the two adders at one clock tick. */
function Circuit({
  code,
  now,
}: {
  readonly code: ConvolutionalCode
  readonly now: Transition
}) {
  const { t } = useLocale()
  const { m } = code
  const cell = 46
  const center = (i: number) => (i === 0 ? 34 : 34 + i * 88)
  const seen = [now.input, ...stateName(code, now.from).split('').map(Number)]
  const y = 118
  const buses = [38, 198]
  const adder = center(m) + 66
  const width = adder + 92
  return (
    <svg
      viewBox={`0 0 ${width} 236`}
      className="mx-auto w-full"
      style={{ maxWidth: width }}
      role="img"
      aria-label={t(
        `Entrada ${now.input}, registro ${stateName(code, now.from)}, salida ${showBits(now.output)}`,
        `Input ${now.input}, register ${stateName(code, now.from)}, output ${showBits(now.output)}`,
      )}
    >
      {seen.slice(1).map((_, i) => (
        <path
          key={i}
          d={`M${center(i) + (i === 0 ? 17 : cell / 2)} ${y}H${center(i + 1) - cell / 2}`}
          stroke="var(--ink)"
          strokeWidth={1.5}
        />
      ))}
      {code.generators.map((g, j) => {
        const by = buses[j] ?? 38
        const taps = g.flatMap((b, i) => (b === 1 ? [i] : []))
        const start = center(taps[0] ?? 0)
        const edge = (i: number) =>
          y + (by < y ? -1 : 1) * (i === 0 ? 17 : cell / 2)
        const out = now.output[j] ?? 0
        return (
          <g key={j}>
            <line
              x1={start}
              x2={taps.length > 1 ? adder - 13 : adder + 14}
              y1={by}
              y2={by}
              stroke="var(--gold)"
              strokeWidth={2.5}
            />
            {taps.map((i) => (
              <g key={i}>
                <line
                  x1={center(i)}
                  x2={center(i)}
                  y1={edge(i)}
                  y2={by}
                  stroke="var(--gold)"
                  strokeWidth={2.5}
                />
                <circle cx={center(i)} cy={by} r={4} fill="var(--gold)" />
              </g>
            ))}
            {taps.length > 1 && (
              <>
                {' '}
                <circle
                  cx={adder}
                  cy={by}
                  r={13}
                  fill="var(--gold)"
                  stroke="var(--ink)"
                  strokeWidth={1.25}
                />
                <path
                  d={`M${adder - 7} ${by}h14M${adder} ${by - 7}v14`}
                  stroke="var(--plate)"
                  strokeWidth={2}
                />
              </>
            )}
            <text
              x={adder + 24}
              y={by + 6}
              className="fig-text"
              style={{ fontSize: 17, fill: 'var(--gold-ink)' }}
              fontWeight={600}
            >
              V{'₁₂'[j]} = {out}
            </text>
          </g>
        )
      })}
      {seen.map((b, i) => (
        <g key={i}>
          {i === 0 ? (
            <circle
              cx={center(0)}
              cy={y}
              r={17}
              fill="var(--sheet)"
              stroke="var(--focus)"
              strokeWidth={2}
            />
          ) : (
            <rect
              x={center(i) - cell / 2}
              y={y - cell / 2}
              width={cell}
              height={cell}
              fill="var(--known-wash)"
              stroke="var(--known)"
              strokeWidth={1.5}
            />
          )}
          <text
            x={center(i)}
            y={y + 6}
            textAnchor="middle"
            className="fig-text"
            style={{
              fontSize: 18,
              fill: i === 0 ? 'var(--focus)' : 'var(--text)',
            }}
            fontWeight={600}
          >
            {b}
          </text>
          <text
            x={center(i) + (i === 0 ? 22 : cell / 2 + 6)}
            y={y - 9}
            className="fig-text-sm"
            style={{ fontSize: 12 }}
          >
            {inputName(m, i).replace(/\d/, (d) => '₀₁'[Number(d)] ?? '')}
          </text>
        </g>
      ))}
    </svg>
  )
}

/** One node per register content, one arrow per input bit. */
function StateDiagram({
  code,
  now,
}: {
  readonly code: ConvolutionalCode
  readonly now: Transition
}) {
  const { t } = useLocale()
  const R = 23
  const places =
    code.m === 1
      ? [
          { x: 100, y: 125 },
          { x: 280, y: 125 },
        ]
      : [
          { x: 80, y: 125 },
          { x: 190, y: 205 },
          { x: 190, y: 45 },
          { x: 300, y: 125 },
        ]
  const at = (s: number) => places[s] ?? { x: 0, y: 0 }
  const arrows = allTransitions(code).map((e) => {
    const a = at(e.from)
    const b = at(e.to)
    const lit = e.from === now.from && e.input === now.input
    if (e.from === e.to) {
      const side = a.x < 190 ? -1 : 1
      const x = a.x + side * R * 0.78
      const d = `M${x} ${a.y - R * 0.66}C${x + side * 44} ${a.y - 40} ${x + side * 44} ${a.y + 40} ${x + side * 3} ${a.y + R * 0.72}`
      return { e, lit, d, tx: a.x + side * 34, ty: a.y - 38 }
    }
    const dx = b.x - a.x
    const dy = b.y - a.y
    const len = Math.hypot(dx, dy)
    // Opposite arrows bend to their own right, so they never overlap.
    const bend = code.m === 1 ? 46 : Math.abs(dx) < 1 ? 30 : 10
    const cx = (a.x + b.x) / 2 + (-dy / len) * bend
    const cy = (a.y + b.y) / 2 + (dx / len) * bend
    const trim = (p: { x: number; y: number }, r: number) => {
      const l = Math.hypot(cx - p.x, cy - p.y)
      return `${p.x + ((cx - p.x) / l) * r} ${p.y + ((cy - p.y) / l) * r}`
    }
    const push = code.m === 1 ? 0.62 : Math.abs(dx) < 1 ? 1 : 2.1
    return {
      e,
      lit,
      d: `M${trim(a, R)}Q${cx} ${cy} ${trim(b, R + 5)}`,
      tx: (a.x + b.x) / 2 + (-dy / len) * bend * push,
      ty: (a.y + b.y) / 2 + (dx / len) * bend * push,
    }
  })
  return (
    <svg
      viewBox="0 0 380 250"
      className="mx-auto w-full max-w-[23.75rem]"
      role="img"
      aria-label={t(
        `Diagrama de estados. Desde ${stateName(code, now.from)} una entrada ${now.input} lleva a ${stateName(code, now.to)} y emite ${showBits(now.output)}`,
        `State diagram. From ${stateName(code, now.from)} an input of ${now.input} goes to ${stateName(code, now.to)} and sends ${showBits(now.output)}`,
      )}
    >
      <defs>
        {['ink', 'focus'].map((c) => (
          <marker
            key={c}
            id={`arrow-${c}`}
            viewBox="0 0 8 8"
            refX={5}
            refY={4}
            markerWidth={7}
            markerHeight={7}
            markerUnits="userSpaceOnUse"
            orient="auto"
          >
            <path d="M0 0L8 4L0 8z" fill={`var(--${c})`} />
          </marker>
        ))}
      </defs>
      {[...arrows]
        .sort((a, b) => Number(a.lit) - Number(b.lit))
        .map(({ e, lit, d, tx, ty }) => (
          <g key={`${e.from}-${e.input}`}>
            <path
              d={d}
              fill="none"
              stroke={lit ? 'var(--focus)' : 'var(--ink)'}
              strokeWidth={lit ? 3 : 1.25}
              strokeDasharray={e.input === 0 ? '5 4' : undefined}
              markerEnd={`url(#arrow-${lit ? 'focus' : 'ink'})`}
            />
            <text
              x={tx}
              y={ty + 4}
              textAnchor="middle"
              className="fig-text"
              fontWeight={lit ? 600 : 400}
              style={{
                fill: lit ? 'var(--focus)' : 'var(--text)',
                paintOrder: 'stroke',
                stroke: 'var(--sheet)',
                strokeWidth: 5,
              }}
            >
              {e.input}/{showBits(e.output)}
            </text>
          </g>
        ))}
      {Array.from({ length: stateCount(code) }, (_, s) => {
        const here = s === now.from
        return (
          <g key={s}>
            <circle
              cx={at(s).x}
              cy={at(s).y}
              r={R}
              fill={here ? 'var(--known-wash)' : 'var(--sheet)'}
              stroke={here ? 'var(--known)' : 'var(--ink)'}
              strokeWidth={here ? 2.5 : 1.5}
            />
            <text
              x={at(s).x}
              y={at(s).y + 5}
              textAnchor="middle"
              className="fig-text"
              style={{ fontSize: 15 }}
              fontWeight={600}
            >
              {stateName(code, s)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function ConvolutionalEncoder() {
  const { locale, t } = useLocale()
  const [params, setParams] = useLessonParams({ cells: 'two', tick: '1' })
  const [x, setX] = useState<readonly Bit[]>([1, 0, 1, 1])
  const code = (CODES[params.cells] ?? CODES.two)?.code
  if (code === undefined) return null
  const path = run(code, x)
  const tick = clampStep(params.tick, path.length)
  const now = path[tick - 1]
  if (now === undefined) return null
  const { m } = code

  return (
    <Figure
      label={t(
        'Codificador convolucional y su diagrama de estados',
        'A convolutional encoder and its state diagram',
      )}
    >
      <div className="space-y-4">
        <ControlRow label={t('Codificador', 'Encoder')}>
          <Choice
            label={t('Codificador', 'Encoder')}
            value={params.cells}
            onChange={(cells) => setParams({ cells, tick: '1' })}
            options={Object.entries(CODES).map(([value, c]) => ({
              value,
              label: locale === 'es' ? c.labelEs : c.labelEn,
            }))}
          />
        </ControlRow>
        <p>
          <MathText text={equations(code)} />
        </p>
      </div>
      <div className="mt-4 grid items-center gap-x-6 gap-y-4 border-t border-rule pt-4 md:grid-cols-2">
        <Circuit code={code} now={now} />
        <StateDiagram code={code} now={now} />
      </div>
      <div className="mt-4 border-t border-rule pt-4">
        <div className="flex flex-wrap items-start gap-x-8 gap-y-4">
          <div>
            <p className="mb-1.5 text-[0.95rem] text-mute">
              {t(
                `Mensaje + ${m} ${m === 1 ? 'cero' : 'ceros'} de cierre`,
                `Message + ${m} tail ${m === 1 ? 'zero' : 'zeros'}`,
              )}
            </p>
            <span className="flex gap-3">
              <BitRow
                bits={x}
                label={t('Mensaje', 'Message')}
                tone={(i) => (i === tick - 1 ? 'focus' : 'message')}
                onFlip={(i) => setX(x.map((b, j) => (i === j ? flip(b) : b)))}
              />
              <BitRow
                bits={path.slice(x.length).map((step) => step.input)}
                label={t('Ceros de cierre', 'Closing zeros')}
                tone={(i) => (i + x.length === tick - 1 ? 'focus' : 'faint')}
              />
            </span>
          </div>
          <div aria-live="polite">
            <p className="mb-1.5 text-[0.95rem] text-mute">
              {t('Salida', 'Output')}
            </p>
            <p className="min-h-10 font-mono text-[1.15rem] leading-10">
              {path.slice(0, tick).map((step, i) => (
                <span
                  key={i}
                  className={
                    i === tick - 1
                      ? 'mr-2.5 font-semibold text-focus'
                      : 'mr-2.5 text-ink'
                  }
                >
                  {showBits(step.output)}
                </span>
              ))}
            </p>
          </div>
        </div>
        <StepButtons
          className="mt-4"
          step={tick}
          total={path.length}
          onStep={(n) => setParams({ tick: String(n) })}
          next={t('Bit siguiente', 'Next bit')}
        />
      </div>
    </Figure>
  )
}
