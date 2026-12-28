import type { Bits } from '@/domain/gf2.ts'
import { flip, showBits, xor } from '@/domain/gf2.ts'
import {
  allTransitions,
  stateCount,
  stateName,
  type ConvolutionalCode,
  type ViterbiResult,
} from '@/domain/convolutional.ts'
import { useLocale } from '@/lib/locale-context.ts'
import { trellisGeometry } from '@/lib/trellis.ts'

const TOP = 76
const GAP = 78

/**
 * The trellis after `stage` received groups. Kept branches are solid and
 * discarded ones faint; with `traced` the final path stands out in green.
 */
export function TrellisDiagram({
  code,
  received,
  sent,
  result,
  stage,
  traced = false,
  width,
  onFlip,
}: {
  readonly code: ConvolutionalCode
  readonly received: readonly Bits[]
  /** Marks the received bits that differ from it. */
  readonly sent?: readonly Bits[]
  readonly result: ViterbiResult
  readonly stage: number
  readonly traced?: boolean
  readonly width: number
  readonly onFlip?: (group: number, bit: number) => void
}) {
  const { t: tr } = useLocale()
  const stages = received.length
  const { x, y, dx, bottom } = trellisGeometry(code.m, stages, width, {
    top: TOP,
    gap: GAP,
  })
  const states = Array.from({ length: stateCount(code) }, (_, s) => s)
  const edges = allTransitions(code)
  const onPath = (t: number, from: number, to: number) => {
    const step = result.path[t]
    return traced && step?.from === from && step.to === to
  }

  type Branch = {
    readonly key: string
    readonly t: number
    readonly from: number
    readonly to: number
    readonly label: string
    readonly look: 'future' | 'lost' | 'kept' | 'path'
  }
  const branches: Branch[] = []
  for (let t = 0; t < stages; t++) {
    if (t >= stage) {
      for (const e of edges) {
        branches.push({
          key: `${t}-${e.from}-${e.to}`,
          t,
          from: e.from,
          to: e.to,
          label: '',
          look: 'future',
        })
      }
      continue
    }
    for (const s of states) {
      const node = result.stages[t + 1]?.[s]
      node?.arrivals.forEach((a, rank) => {
        branches.push({
          key: `${t}-${a.from}-${a.to}`,
          t,
          from: a.from,
          to: a.to,
          label: showBits(a.output),
          look: onPath(t, a.from, a.to) ? 'path' : rank === 0 ? 'kept' : 'lost',
        })
      })
    }
  }
  const order = { future: 0, lost: 1, kept: 2, path: 3 }
  branches.sort((a, b) => order[a.look] - order[b.look])
  const stroke = {
    future: 'var(--rule)',
    lost: 'var(--rule-strong)',
    kept: 'var(--ink)',
    path: 'var(--known)',
  }

  return (
    <svg
      width={width}
      height={bottom + 24}
      role="group"
      aria-label={tr(
        `Diagrama de trellis con ${stage} de ${stages} grupos procesados`,
        `Trellis with ${stage} of ${stages} groups processed`,
      )}
    >
      <text x={0} y={31} className="fig-text-sm">
        rx
      </text>
      {received.map((group, t) => {
        const wrong = sent === undefined ? [] : xor(group, sent[t] ?? group)
        const cell = Math.min(24, (dx - 8) / group.length)
        const x0 = x(t) + dx / 2 - (cell * group.length) / 2
        return (
          <g key={t}>
            {t === stage - 1 && !traced && (
              <rect
                x={x(t) + 2}
                y={6}
                width={dx - 4}
                height={bottom + 12}
                fill="var(--gold-wash)"
                opacity={0.55}
              />
            )}
            {group.map((b, i) => {
              const bad = wrong[i] === 1
              const button = onFlip !== undefined
              return (
                <g
                  key={i}
                  {...(button
                    ? {
                        role: 'button',
                        tabIndex: 0,
                        'aria-label': tr(
                          `Bit recibido ${t * group.length + i + 1}: ${b}. Cambiarlo a ${flip(b)}`,
                          `Received bit ${t * group.length + i + 1}: ${b}. Change it to ${flip(b)}`,
                        ),
                        className: 'cursor-pointer',
                        onClick: () => onFlip(t, i),
                        onKeyDown: (ev: React.KeyboardEvent) => {
                          if (ev.key === 'Enter' || ev.key === ' ') {
                            ev.preventDefault()
                            onFlip(t, i)
                          }
                        },
                      }
                    : {})}
                >
                  <rect
                    x={x0 + i * cell}
                    y={12}
                    width={cell}
                    height={30}
                    fill="var(--paper)"
                    stroke={bad ? 'var(--wrong)' : 'var(--rule-strong)'}
                    strokeWidth={bad ? 2 : 1}
                  />
                  <text
                    x={x0 + (i + 0.5) * cell}
                    y={32}
                    textAnchor="middle"
                    className="fig-text"
                    style={{
                      fontSize: 15,
                      fill: bad ? 'var(--wrong)' : 'var(--text)',
                    }}
                    fontWeight={bad ? 600 : 400}
                  >
                    {b}
                  </text>
                </g>
              )
            })}
          </g>
        )
      })}
      {branches.map((b) => (
        <line
          key={b.key}
          x1={x(b.t)}
          y1={y(b.from)}
          x2={x(b.t + 1)}
          y2={y(b.to)}
          stroke={stroke[b.look]}
          strokeWidth={b.look === 'path' ? 4 : b.look === 'kept' ? 1.75 : 1.25}
          strokeDasharray={b.look === 'lost' ? '3 4' : undefined}
        />
      ))}
      {branches
        .filter((b) => b.label !== '' && (!traced || b.look === 'path'))
        .filter((b) => traced || b.t === stage - 1)
        .map((b) => {
          // A fifth of the way along, the four labels between two rows are
          // evenly spaced.
          const at = b.from === b.to ? 0.5 : traced ? 0.4 : 0.2
          return (
            <text
              key={b.key}
              x={x(b.t) + dx * at}
              y={y(b.from) + (y(b.to) - y(b.from)) * at + 4}
              textAnchor="middle"
              className="fig-text"
              fontWeight={600}
              style={{
                fill:
                  b.look === 'path'
                    ? 'var(--known)'
                    : b.look === 'kept'
                      ? 'var(--gold-ink)'
                      : 'var(--mute)',
                paintOrder: 'stroke',
                stroke: 'var(--sheet)',
                strokeWidth: 5,
              }}
            >
              {b.label}
            </text>
          )
        })}
      {result.stages.map((nodes, t) =>
        nodes.map((node, s) => {
          const live = t <= stage && Number.isFinite(node.metric)
          const chosen =
            traced && (t === 0 ? s === 0 : result.path[t - 1]?.to === s)
          return (
            <g key={`${t}-${s}`}>
              <circle
                cx={x(t)}
                cy={y(s)}
                r={live ? 11 : 3}
                fill={
                  chosen
                    ? 'var(--known)'
                    : live
                      ? 'var(--sheet)'
                      : 'var(--rule-strong)'
                }
                stroke={chosen ? 'var(--known)' : live ? 'var(--ink)' : 'none'}
                strokeWidth={1.5}
              />
              {live && (
                <text
                  x={x(t)}
                  y={y(s) + 4}
                  textAnchor="middle"
                  className="fig-text"
                  fontWeight={600}
                  style={{ fill: chosen ? 'var(--sheet)' : 'var(--ink)' }}
                >
                  {node.metric}
                </text>
              )}
            </g>
          )
        }),
      )}
      {states.map((s) => (
        <text key={s} x={0} y={y(s) + 4} className="fig-text">
          {stateName(code, s)}
        </text>
      ))}
    </svg>
  )
}
