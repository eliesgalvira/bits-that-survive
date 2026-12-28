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
import { useLocale } from '@/lib/locale-context.ts'

const P = 3
const Q = 5
const N = P * Q
const UNITS = Array.from({ length: N }, (_, t) => t).filter(
  (t) => gcd(t, N) === 1,
)

type Mode = 'count' | 'powers'

export function CrtGrid() {
  const { locale, t: tr } = useLocale()
  const [mode, setMode] = useState<Mode>('count')
  const [t, setT] = useState(8)
  const [a, setA] = useState(2)
  const [ref, width] = useWidth<HTMLDivElement>(720)
  const cell = Math.min(65, Math.floor((width - 60) / Q))
  const left = 48
  const top = 34
  const w = left + cell * Q + 8
  const h = top + cell * P + 8

  const sequence =
    mode === 'count'
      ? Array.from({ length: Math.min(t + 1, N) }, (_, i) => i)
      : powerWalk(a, N)
  const pos = (v: number) =>
    [left + (v % Q) * cell + cell / 2, top + (v % P) * cell + cell / 2] as const
  const last = mode === 'count' ? t % N : 1
  const ordP = multiplicativeOrder(a % P, P) ?? 0
  const ordQ = multiplicativeOrder(a % Q, Q) ?? 0
  const ordN = multiplicativeOrder(a, N) ?? 0

  return (
    <Figure
      label={tr(
        'Números módulo 15 colocados según sus restos módulo 3 y módulo 5',
        'Numbers modulo 15 placed by their remainders modulo 3 and modulo 5',
      )}
    >
      <div className="grid items-center gap-6 md:grid-cols-[1.15fr_1fr]">
        <div ref={ref} className="flex min-w-0 justify-center">
          <svg
            width={w}
            height={h}
            role="img"
            aria-label={
              mode === 'count'
                ? tr(
                    `Restos módulo 15. ${t} cae en la fila ${t % P}, columna ${t % Q}.`,
                    `Residues modulo 15. ${t} lands in row ${t % P}, column ${t % Q}.`,
                  )
                : tr(
                    `Restos módulo 15. Las potencias de ${a} recorren ${sequence.join(', ')} y vuelven a 1.`,
                    `Residues modulo 15. Powers of ${a} visit ${sequence.join(', ')} then return to 1.`,
                  )
            }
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
                  strokeWidth="1.25"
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
              {tr('columna = t mod 5', 'column = t mod 5')}
            </text>
            <text
              x={14}
              y={top + (cell * P) / 2}
              textAnchor="middle"
              className="fig-text-sm"
              transform={`rotate(-90 14 ${top + (cell * P) / 2})`}
            >
              {tr('fila = t mod 3', 'row = t mod 3')}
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
                  fill={
                    unit
                      ? sequence.includes(v)
                        ? 'var(--known-wash)'
                        : 'var(--sheet)'
                      : 'url(#no-inverse)'
                  }
                  stroke="var(--rule-strong)"
                />
              )
            })}
            {(mode === 'powers' && ordN > 2
              ? [...sequence.slice(1), 1]
              : sequence.slice(1)
            ).map((v, i) => {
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
                  className="font-mono"
                  fill="var(--ink)"
                  stroke="var(--sheet)"
                  strokeWidth="3"
                  paintOrder="stroke"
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
        <div aria-live="polite">
          {mode === 'count' ? (
            <>
              <div className="folio text-focus">
                {tr(
                  `Fila ${t % P}, columna ${t % Q}`,
                  `Row ${t % P}, column ${t % Q}`,
                )}
              </div>
              <p className="mt-2 leading-snug">
                {t === N
                  ? tr(
                      'El 15 vuelve a (0, 0), la primera vez que ambos restos regresan a 0 a la vez.',
                      '15 wraps back to (0, 0), the first time both remainders return to 0 together.',
                    )
                  : tr(
                      `Las filas se repiten cada ${P} pasos y las columnas cada ${Q}, así que cada entero de 0 a ${N - 1} ocupa su propia casilla.`,
                      `Rows repeat every ${P} steps and columns every ${Q} steps, so every integer from 0 to ${N - 1} gets its own cell.`,
                    )}
              </p>
              <p className="mt-4 leading-snug">
                <MathText
                  text={tr(
                    `Las casillas rayadas comparten un factor con 15 y no tienen inverso. Solo las ${phi(N)} casillas libres pertenecen a $\\mathbb{Z}_{15}^*$.`,
                    `Hatched cells share a factor with 15 and have no inverse. Only the ${phi(N)} unhatched cells belong to $\\mathbb{Z}_{15}^*$.`,
                  )}
                />
              </p>
            </>
          ) : (
            <>
              <div className="folio text-known">
                {tr(
                  `Potencias de ${a} módulo ${N}`,
                  `Powers of ${a} modulo ${N}`,
                )}
              </div>
              <table className="mt-2 w-full table-fixed text-center font-mono text-sm">
                <tbody>
                  {[N, P, Q].map((modulus) => (
                    <tr key={modulus} className="border-b border-rule">
                      <th
                        scope="row"
                        className="w-16 py-2 text-left font-normal text-mute"
                      >
                        mod {modulus}
                      </th>
                      {[...sequence, 1].map((v, i) => (
                        <td
                          key={i}
                          className={
                            v % modulus === 1
                              ? 'bg-gold-wash font-semibold'
                              : ''
                          }
                        >
                          {v % modulus}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-4 leading-snug">
                <MathText
                  text={
                    locale === 'es'
                      ? `Ambos restos vuelven a 1 a la vez tras $\\operatorname{mcm}(${ordP},${ordQ})=${ordN}$ ${ordN === 1 ? 'paso' : 'pasos'}.`
                      : `Both remainders return to 1 together after $\\operatorname{lcm}(${ordP},${ordQ})=${ordN}$ ${ordN === 1 ? 'step' : 'steps'}.`
                  }
                />
              </p>
              <p className="mt-3 leading-snug">
                <MathText
                  text={tr(
                    'Como el periodo de fila divide a 2 y el de columna divide a 4, toda base invertible vuelve en como mucho $\\lambda(15)=\\operatorname{mcm}(2,4)=4$ pasos.',
                    'Because the row period divides 2 and the column period divides 4, every invertible base returns within $\\lambda(15)=\\operatorname{lcm}(2,4)=4$ steps.',
                  )}
                />
              </p>
            </>
          )}
        </div>
      </div>
      <div className="mt-5 space-y-4 border-t border-rule pt-4">
        <Choice
          label={tr('Modo', 'Mode')}
          value={mode}
          onChange={setMode}
          options={[
            { value: 'count', label: tr('Contar $t$', 'Count $t$') },
            {
              value: 'powers',
              label: tr('Potencias $a^k \\bmod 15$', 'Powers $a^k \\bmod 15$'),
            },
          ]}
        />
        {mode === 'count' ? (
          <>
            <Slider
              id="crt-t"
              label="$t$"
              value={t}
              min={0}
              max={N}
              step={1}
              onChange={setT}
              display={t}
            />
            <Readouts
              items={[
                {
                  tex: tr('\\text{ocupadas}', '\\text{filled}'),
                  value: `${sequence.length} / ${N}`,
                },
                {
                  tex: '\\varphi(15)',
                  value: String(phi(N)),
                  unit: tr('unidades', 'units'),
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
                className="grid w-full grid-cols-8 gap-1 sm:w-auto [&>button]:px-0 sm:[&>button]:px-3"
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
                },
                {
                  tex: '\\operatorname{ord}_5(a)',
                  value: String(ordQ),
                },
                {
                  tex: '\\operatorname{ord}_{15}(a)',
                  value: String(ordN),
                  emphasis: true,
                },
                {
                  tex: '\\lambda(15)',
                  value: String(carmichael(N)),
                },
              ]}
            />
          </>
        )}
      </div>
    </Figure>
  )
}
