import { useState } from 'react'
import { Choice, ControlRow, Readouts } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import {
  allTransitions,
  convolutional,
  detours,
  freeDistance,
  isCatastrophic,
  stateCount,
  stateName,
  type ConvolutionalCode,
} from '@/domain/convolutional.ts'
import { showBits } from '@/domain/gf2.ts'
import { trellisGeometry } from '@/lib/trellis.ts'

const CODES: Record<string, { label: string; code: ConvolutionalCode }> = {
  good: { label: '$U+S_1+S_0,\\;U+S_0$', code: convolutional('111', '101') },
  one: { label: '$U,\\;U+S_0$', code: convolutional('10', '11') },
  third: {
    label: '$U,\\;U+S_0,\\;U+S_1+S_0$',
    code: convolutional('100', '101', '111'),
  },
  bad: { label: '$U+S_1,\\;U+S_0$', code: convolutional('110', '101') },
}
const COLUMNS = 6

export function FreeDistance() {
  const [ref, width] = useWidth<HTMLDivElement>(806)
  const [id, setId] = useState('good')
  const [pick, setPick] = useState(0)
  const entry = CODES[id] ?? CODES.good
  if (entry === undefined) return null
  const { code } = entry
  const options = detours(code, 8)
    .filter((d) => d.path.length <= COLUMNS)
    .slice(0, 5)
  const chosen = options[pick] ?? options[0]
  if (chosen === undefined) return null
  const { x, y, dx, bottom } = trellisGeometry(code.m, COLUMNS, width, {
    left: code.m === 1 ? 34 : 44,
    top: 22,
  })
  const states = Array.from({ length: stateCount(code) }, (_, s) => s)
  const free = freeDistance(code)
  const stay = Array.from({ length: COLUMNS - chosen.path.length }, (_, i) => ({
    from: 0,
    to: 0,
    output: code.generators.map(() => 0),
    t: chosen.path.length + i,
  }))
  const steps = [...chosen.path.map((p, t) => ({ ...p, t })), ...stay]

  return (
    <Figure label="Paths that leave the zero state and come back">
      <ControlRow label="Outputs">
        <Choice
          label="Encoder outputs"
          value={id}
          onChange={(v) => {
            setId(v)
            setPick(0)
          }}
          options={Object.entries(CODES).map(([value, c]) => ({
            value,
            label: c.label,
          }))}
        />
      </ControlRow>
      <div ref={ref} className="mt-5 min-w-0">
        <svg
          width={width}
          height={bottom + 24}
          role="img"
          aria-label={`Path with input ${showBits(chosen.input)} and output weight ${chosen.weight}`}
        >
          {Array.from({ length: COLUMNS }, (_, t) =>
            allTransitions(code).map((e) => (
              <line
                key={`${t}-${e.from}-${e.to}`}
                x1={x(t)}
                y1={y(e.from)}
                x2={x(t + 1)}
                y2={y(e.to)}
                stroke="var(--rule)"
                strokeWidth={1.25}
              />
            )),
          )}
          <line
            x1={x(0)}
            x2={x(COLUMNS)}
            y1={y(0)}
            y2={y(0)}
            stroke="var(--ink)"
            strokeWidth={2.5}
          />
          {steps.map((s) => {
            const detour = s.from !== 0 || s.to !== 0
            return (
              <g key={s.t}>
                {detour && (
                  <line
                    x1={x(s.t)}
                    y1={y(s.from)}
                    x2={x(s.t + 1)}
                    y2={y(s.to)}
                    stroke="var(--focus)"
                    strokeWidth={4}
                  />
                )}
                <text
                  x={x(s.t) + dx / 2}
                  y={(y(s.from) + y(s.to)) / 2 + (detour ? 4 : -8)}
                  textAnchor="middle"
                  className="fig-text"
                  fontWeight={600}
                  style={{
                    fontSize: 13,
                    fill: detour ? 'var(--focus)' : 'var(--mute)',
                    paintOrder: 'stroke',
                    stroke: 'var(--sheet)',
                    strokeWidth: 6,
                  }}
                >
                  {s.output.join('')}
                </text>
              </g>
            )
          })}
          {states.map((s) =>
            Array.from({ length: COLUMNS + 1 }, (_, t) => (
              <circle
                key={`${s}-${t}`}
                cx={x(t)}
                cy={y(s)}
                r={4}
                fill={
                  steps[t]?.from === s || steps[t - 1]?.to === s
                    ? 'var(--ink)'
                    : 'var(--rule-strong)'
                }
              />
            )),
          )}
          {states.map((s) => (
            <text key={s} x={0} y={y(s) + 4} className="fig-text">
              {stateName(code, s)}
            </text>
          ))}
        </svg>
      </div>
      <div className="mt-4">
        <ControlRow label="Input">
          <Choice
            label="Input of the path"
            value={options.indexOf(chosen)}
            onChange={setPick}
            options={options.map((d, i) => ({
              value: i,
              label: showBits(d.input),
            }))}
          />
        </ControlRow>
      </div>
      <Readouts
        className="mt-4 border-t border-rule pt-4"
        items={[
          { tex: '\\text{ones on this path}', value: chosen.weight },
          { tex: 'd_{\\text{free}}', value: free, emphasis: true },
          {
            tex: '\\lfloor (d_{\\text{free}}-1)/2\\rfloor',
            value: Math.floor((free - 1) / 2),
          },
        ]}
      />
      {isCatastrophic(code) && (
        <p className="mt-3 max-w-[44rem]">
          <strong className="font-semibold text-wrong">Catastrophic.</strong>{' '}
          <MathText text="At state 11 an input of 1 sends 00 and stays there, exactly like an input of 0 at state 00. An endless run of ones differs from silence in only 3 sent bits, so a few errors can ruin the message without limit. It happens because both outputs, written as polynomials, share the factor $D+1$." />
        </p>
      )}
    </Figure>
  )
}
