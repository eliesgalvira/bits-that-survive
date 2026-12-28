import { useState } from 'react'
import { Delete } from 'lucide-react'
import { Choice, ControlRow, Readouts, Slider } from '@/components/controls.tsx'
import { Figure } from '@/components/Section.tsx'
import { useWidth } from '@/components/useWidth.ts'
import {
  arithmeticDecode,
  arithmeticEncode,
  shortestBinary,
  toNumber,
  UNIT,
} from '@/domain/arithmetic.ts'
import { num } from '@/lib/format.ts'
import { useLocale } from '@/lib/locale-context.ts'
import { starts } from '@/lib/starts.ts'

/** Tenths: A 0.5, B 0.3, C 0.2. */
const MODEL = [5, 3, 2]
const NAMES = 'ABC'
const TINTS = ['var(--tint-1)', 'var(--tint-2)', 'var(--tint-3)']
const LIMIT = 5

const decimal = (num: bigint, den: bigint) =>
  String(Number(toNumber(num, den).toFixed(6)))

export function ArithmeticZoom() {
  const { locale, t } = useLocale()
  const [mode, setMode] = useState<'encode' | 'decode'>('encode')
  const [typed, setTyped] = useState<readonly number[]>([1, 0, 2])
  const [point, setPoint] = useState({ num: 618n, den: 1000n })
  const [count, setCount] = useState(3)
  const [ref, width] = useWidth<HTMLDivElement>(700)
  const message =
    mode === 'encode'
      ? typed
      : arithmeticDecode(MODEL, point.num, point.den, count)
  const steps = arithmeticEncode(MODEL, message)
  const last = steps.at(-1) ?? UNIT
  const size = toNumber(last.high - last.low, last.den)
  const bits = shortestBinary(last)

  const top = 24
  const side = 250
  const columns = message.length + 1
  const gap = width < 500 ? 16 : 34
  const w = Math.min(130, (width - gap * (columns - 1) - 4) / columns)
  const heights = MODEL.map((m) => (m / 10) * side)
  const ys = starts(heights, top)
  const x = (c: number) => 2 + c * (w + gap)

  /** The other end of the channel starts from what this one holds. */
  const turn = (next: 'encode' | 'decode') => {
    if (next === 'decode') {
      setPoint({ num: BigInt(`0b0${bits}`), den: 1n << BigInt(bits.length) })
      setCount(typed.length)
    } else {
      setTyped(message)
    }
    setMode(next)
  }

  return (
    <Figure
      label={t(
        'Intervalos anidados de un código aritmético',
        'Nested intervals of an arithmetic code',
      )}
    >
      <div className="space-y-3">
        <Choice
          label={t('Modo', 'Mode')}
          value={mode}
          onChange={turn}
          options={[
            { value: 'encode', label: t('Codificar', 'Encode') },
            { value: 'decode', label: t('Decodificar', 'Decode') },
          ]}
        />
        {mode === 'encode' ? (
          <ControlRow label={t('Añadir', 'Append')}>
            <span className="flex gap-1.5">
              {MODEL.map((m, s) => (
                <button
                  key={s}
                  type="button"
                  disabled={typed.length >= LIMIT}
                  onClick={() => setTyped([...typed, s])}
                  className="min-h-10 cursor-pointer rounded-sm border border-rule-strong bg-sheet px-3 font-mono enabled:hover:border-ink disabled:cursor-default disabled:opacity-40"
                >
                  {NAMES[s]}{' '}
                  <span className="text-mute">{num(m / 10, locale)}</span>
                </button>
              ))}
              <button
                type="button"
                aria-label={t(
                  'Quitar el último símbolo',
                  'Remove the last symbol',
                )}
                disabled={typed.length === 0}
                onClick={() => setTyped(typed.slice(0, -1))}
                className="inline-flex min-h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-rule-strong bg-sheet enabled:hover:border-ink disabled:cursor-default disabled:opacity-40"
              >
                <Delete className="size-4" aria-hidden />
              </button>
            </span>
          </ControlRow>
        ) : (
          <>
            <Slider
              id="arithmetic-point"
              label={t('Valor recibido', 'Received value')}
              min={0}
              max={999}
              step={1}
              value={Math.round(toNumber(point.num, point.den) * 1000)}
              onChange={(v) => setPoint({ num: BigInt(v), den: 1000n })}
              display={num(decimal(point.num, point.den), locale)}
            />
            <ControlRow label={t('Longitud', 'Length')}>
              <Choice
                label={t('Longitud del mensaje', 'Message length')}
                value={count}
                onChange={setCount}
                options={[0, 1, 2, 3, 4, 5].map((v) => ({
                  value: v,
                  label: String(v),
                }))}
              />
            </ControlRow>
          </>
        )}
      </div>
      <div ref={ref} className="mt-5 min-w-0">
        <svg
          width={width}
          height={top + side + 22}
          role="img"
          aria-label={t(
            `El mensaje ${message.map((s) => NAMES[s]).join('') || 'vacío'} determina el intervalo entre ${num(decimal(last.low, last.den), 'es')} y ${num(decimal(last.high, last.den), 'es')}`,
            `Message ${message.map((s) => NAMES[s]).join('') || 'empty'} narrows the interval to ${decimal(last.low, last.den)} up to ${decimal(last.high, last.den)}`,
          )}
        >
          {steps.map((at, c) => {
            const chosen = message[c]
            const y0 = chosen === undefined ? 0 : (ys[chosen] ?? 0)
            const h0 = chosen === undefined ? 0 : (heights[chosen] ?? 0)
            const share =
              (toNumber(point.num, point.den) - toNumber(at.low, at.den)) /
              toNumber(at.high - at.low, at.den)
            return (
              <g key={c}>
                {chosen !== undefined && (
                  <polygon
                    points={`${x(c) + w},${y0} ${x(c + 1)},${top} ${x(c + 1)},${top + side} ${x(c) + w},${y0 + h0}`}
                    fill="var(--gold)"
                    fillOpacity={0.28}
                  />
                )}
                {MODEL.map((_, s) => (
                  <g key={s}>
                    <rect
                      x={x(c)}
                      y={ys[s]}
                      width={w}
                      height={heights[s]}
                      fill={s === chosen ? 'var(--gold)' : TINTS[s]}
                      stroke="var(--sheet)"
                      strokeWidth={1.5}
                    />
                    <text
                      x={x(c) + w / 2}
                      y={(ys[s] ?? 0) + (heights[s] ?? 0) / 2 + 4}
                      textAnchor="middle"
                      className="fig-text"
                      style={
                        s === chosen
                          ? { fill: 'var(--plate)', fontWeight: 600 }
                          : undefined
                      }
                    >
                      {NAMES[s]}
                    </text>
                  </g>
                ))}
                {(c === 0 || c === columns - 1 || w >= 62) && (
                  <>
                    <text
                      x={c === columns - 1 && c > 0 ? x(c) + w : x(c)}
                      y={top - 8}
                      textAnchor={c === columns - 1 && c > 0 ? 'end' : 'start'}
                      className="fig-text-sm"
                    >
                      {num(decimal(at.low, at.den), locale)}
                    </text>
                    <text
                      x={c === columns - 1 && c > 0 ? x(c) + w : x(c)}
                      y={top + side + 16}
                      textAnchor={c === columns - 1 && c > 0 ? 'end' : 'start'}
                      className="fig-text-sm"
                    >
                      {num(decimal(at.high, at.den), locale)}
                    </text>
                  </>
                )}
                {mode === 'decode' && (
                  <line
                    x1={x(c) - 3}
                    x2={x(c) + w + 3}
                    y1={top + share * side}
                    y2={top + share * side}
                    stroke="var(--focus)"
                    strokeWidth={2.5}
                  />
                )}
              </g>
            )
          })}
        </svg>
      </div>
      <Readouts
        className="mt-3 border-t border-rule pt-4"
        items={[
          {
            tex: t('\\text{mensaje}', '\\text{message}'),
            value:
              message.map((s) => NAMES[s]).join('') || t('(vacío)', '(empty)'),
            emphasis: mode === 'decode',
          },
          {
            tex: t('\\text{intervalo}', '\\text{interval}'),
            value:
              locale === 'es'
                ? `[${num(decimal(last.low, last.den), 'es')}; ${num(decimal(last.high, last.den), 'es')})`
                : `[${decimal(last.low, last.den)}, ${decimal(last.high, last.den)})`,
          },
          {
            tex: t('\\text{anchura}', '\\text{width}'),
            value: num(Number(size.toPrecision(4)), locale),
          },
          ...(mode === 'encode' && message.length > 0
            ? [
                {
                  tex: t(
                    '\\log_2(1/\\text{anchura})',
                    '\\log_2(1/\\text{width})',
                  ),
                  value: num(Math.log2(1 / size).toFixed(2), locale),
                  unit: 'bits',
                },
                {
                  tex: t('\\text{punto binario}', '\\text{binary point}'),
                  value: bits === '' ? '0' : num(`0.${bits}`, locale),
                  emphasis: true,
                },
              ]
            : []),
        ]}
      />
    </Figure>
  )
}
