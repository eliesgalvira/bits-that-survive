import { useState } from 'react'
import { Choice, Slider } from '@/components/controls.tsx'
import { MathText, Tex } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import { gcd, powerWalk } from '@/domain/modular.ts'
import { useLocale } from '@/lib/locale-context.ts'

const P = 17
const G = 3
/** Clock position k holds 3^k mod 17. */
const CLOCK = powerWalk(G, P)
const SLOTS = CLOCK.length

export function OrderClock() {
  const { locale, t } = useLocale()
  const [a, setA] = useState(5)
  const [exponent, setExponent] = useState(19)
  const [ref, width] = useWidth<HTMLDivElement>(400)
  const size = Math.min(width, 420)
  const mid = size / 2
  const r = mid - (size < 360 ? 45 : 56)
  const k = CLOCK.indexOf(a)
  const walk = powerWalk(a, P)
  const ord = walk.length
  const laps = Math.floor(exponent / ord)
  const remainder = exponent % ord
  const result = walk[remainder]
  const factor = gcd(k, SLOTS)
  const at = (slot: number, radius = r) => {
    const angle = (slot / SLOTS) * 2 * Math.PI - Math.PI / 2
    return {
      x: mid + radius * Math.cos(angle),
      y: mid + radius * Math.sin(angle),
    }
  }
  const points = walk.map((v) => at(CLOCK.indexOf(v)))
  const polygon = points.map(({ x, y }) => `${x},${y}`).join(' ')
  const trace = points
    .slice(0, remainder + 1)
    .map(({ x, y }) => `${x},${y}`)
    .join(' ')
  const jump = at(k, r + 11)

  return (
    <Figure
      label={t(
        'Potencias de un resto módulo 17 en un reloj',
        'Powers of a residue modulo 17 on a clock',
      )}
      className="grid items-center gap-5 md:grid-cols-[1.14fr_1fr] md:gap-x-9 md:gap-y-3 md:pb-4"
    >
      <div ref={ref} className="flex min-w-0 justify-center">
        <svg
          width={size}
          height={size}
          role="img"
          aria-label={t(
            `Multiplicar por ${a} avanza ${k} ${k === 1 ? 'marca' : 'marcas'}. Tras ${exponent} ${exponent === 1 ? 'salto' : 'saltos'} el resto es ${result}.`,
            `Multiplying by ${a} advances by ${k} ${k === 1 ? 'tick' : 'ticks'}. After ${exponent} ${exponent === 1 ? 'jump' : 'jumps'} the remainder is ${result}.`,
          )}
        >
          <circle
            cx={mid}
            cy={mid}
            r={r}
            fill="var(--paper)"
            stroke="var(--rule-strong)"
          />
          <circle
            cx={mid}
            cy={mid}
            r={r + 11}
            fill="none"
            stroke="var(--rule)"
          />
          {Array.from({ length: SLOTS * 4 }, (_, i) => {
            const start = at(i / 4, r + 8)
            const end = at(i / 4, r + (i % 4 === 0 ? 17 : 13))
            return (
              <line
                key={i}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="var(--rule-strong)"
              />
            )
          })}
          {k > 0 && (
            <path
              d={`M${mid} ${mid - r - 11} A${r + 11} ${r + 11} 0 ${k > SLOTS / 2 ? 1 : 0} 1 ${jump.x} ${jump.y}`}
              fill="none"
              stroke="var(--gold)"
              strokeWidth={4}
              strokeLinecap="round"
            />
          )}
          {ord > 1 && (
            <polygon
              points={polygon}
              fill="var(--known-wash)"
              fillRule="evenodd"
              stroke="var(--known)"
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
          )}
          {remainder > 0 && (
            <polyline
              points={trace}
              fill="none"
              stroke="var(--gold-ink)"
              strokeWidth={3}
              strokeLinejoin="round"
            />
          )}
          {CLOCK.map((v, slot) => {
            const node = at(slot)
            const label = at(slot, r + 32)
            const visited = walk.includes(v)
            const current = v === result
            return (
              <g key={v}>
                {current && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={10}
                    stroke="var(--focus)"
                    strokeWidth={2}
                    fill="var(--sheet)"
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={visited ? 5.5 : 3.5}
                  fill={
                    current
                      ? 'var(--focus)'
                      : visited
                        ? 'var(--ink)'
                        : 'var(--sheet)'
                  }
                  stroke={current ? 'var(--focus)' : 'var(--ink)'}
                  strokeWidth={1.4}
                />
                <text
                  x={label.x}
                  y={label.y + 5}
                  textAnchor="middle"
                  className="font-mono"
                  fontSize={visited ? 15 : 13}
                  fontWeight={visited ? 600 : 400}
                  fill={
                    current
                      ? 'var(--focus)'
                      : visited
                        ? 'var(--ink)'
                        : 'var(--mute)'
                  }
                >
                  {v}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <div className="min-w-0 max-md:order-last">
        <div className="folio text-gold-ink">
          {t('Tamaño del paso', 'Step size')}
        </div>
        <div className="mt-1 text-[1.55rem] text-ink">
          <Tex>{`3^{${k}} \\equiv ${a} \\pmod{${P}}`}</Tex>
        </div>
        <p className="mt-2 leading-snug">
          {k === 0
            ? t(
                'Multiplicar por 1 se queda arriba del todo.',
                'Multiplying by 1 stays at the top.',
              )
            : t(
                `Multiplicar por ${a} avanza ${k} ${k === 1 ? 'marca' : 'marcas'} en sentido horario.`,
                `Multiplying by ${a} advances ${k} ${k === 1 ? 'tick' : 'ticks'} clockwise.`,
              )}{' '}
          {k > 0 &&
            (factor === 1
              ? t(
                  `Como ${k} y 16 son coprimos, las potencias recorren las 16 posiciones.`,
                  `Because ${k} and 16 are coprime, the powers visit all 16 positions.`,
                )
              : t(
                  `Como mcd(${k}, 16) = ${factor}, las potencias solo recorren 1 de cada ${factor} posiciones.`,
                  `Because gcd(${k}, 16) = ${factor}, the powers visit only 1 in ${factor} positions.`,
                ))}
        </p>
        <div className="mt-5 border-t border-rule pt-4">
          <div className="folio text-known">{t('Orden', 'Order')}</div>
          <div className="mt-1 text-xl text-ink">
            <Tex>
              {locale === 'es'
                ? `\\operatorname{ord}(${a}) = \\frac{16}{\\operatorname{mcd}(${k},16)} = ${ord}`
                : `\\operatorname{ord}(${a}) = \\frac{16}{\\gcd(${k},16)} = ${ord}`}
            </Tex>
          </div>
          <p className="mt-2 leading-snug text-mute">
            {t(
              `Menor exponente positivo que devuelve ${a} a 1.`,
              `Smallest positive exponent that returns ${a} to 1.`,
            )}
          </p>
        </div>
        <div className="mt-5 border-t border-rule pt-4" aria-live="polite">
          <div className="folio text-focus">
            {t(
              `Tras ${exponent} ${exponent === 1 ? 'paso' : 'pasos'}`,
              `After ${exponent} ${exponent === 1 ? 'step' : 'steps'}`,
            )}
          </div>
          <div className="mt-1 text-xl text-ink">
            <Tex>{`${a}^{${exponent}}${laps > 0 ? ` \\equiv ${a}^{${remainder}}` : ''} \\equiv ${result} \\pmod{${P}}`}</Tex>
          </div>
          <p className="mt-1 text-base text-mute">
            {t(
              `${laps} ${laps === 1 ? 'vuelta completa' : 'vueltas completas'}, resto ${remainder}`,
              `${laps} full ${laps === 1 ? 'cycle' : 'cycles'}, remainder ${remainder}`,
            )}
          </p>
        </div>
      </div>
      <div className="space-y-3 border-t border-rule pt-4 md:col-span-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="text-mute">
            <MathText text="Base $a$" />
          </span>
          <Choice
            className="grid w-full grid-cols-8 gap-1 sm:flex-1 [&>button]:px-0 lg:grid-cols-[repeat(16,1fr)]"
            label="Base a"
            value={a}
            onChange={setA}
            options={Array.from({ length: SLOTS }, (_, i) => ({
              value: i + 1,
              label: String(i + 1),
            }))}
          />
        </div>
        <Slider
          id="exponent"
          label={t('Exponente', 'Exponent')}
          min={0}
          max={SLOTS * 2}
          step={1}
          value={exponent}
          onChange={setExponent}
          display={exponent}
        />
      </div>
      <details className="order-last border-t border-rule pt-3 md:col-span-2">
        <summary className="cursor-pointer text-base text-mute">
          {t(`Potencias de ${a} en orden`, `Powers of ${a} in order`)}
        </summary>
        <ol className="mt-3 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm">
          {[...walk, 1].map((v, i) => (
            <li
              key={i}
              className={i === remainder ? 'font-semibold text-focus' : ''}
            >
              {a}
              <sup>{i}</sup> ≡ {v}
            </li>
          ))}
        </ol>
      </details>
    </Figure>
  )
}
