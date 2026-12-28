import { useState } from 'react'
import { BitRow } from '@/components/BitRow.tsx'
import { Choice, ControlRow, StepButtons } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { Figure } from '@/components/Section.tsx'
import { clampStep, useLessonParams } from '@/components/useStepParam.ts'
import { flip, parseBits, type Bit } from '@/domain/gf2.ts'
import {
  degree,
  divide,
  encodeCyclic,
  polyTex,
  toBits,
  type Poly,
} from '@/domain/poly2.ts'
import { cn } from '@/lib/cn.ts'
import { useLocale } from '@/lib/locale-context.ts'

const PRESETS: Record<string, { g: Poly; x: string }> = {
  '7-4': { g: 0b1011n, x: '1101' },
  '7-3': { g: 0b11101n, x: '101' },
  '11-7': { g: 0b10011n, x: '1100101' },
}

/** One line of the long division, `from` and `to` bounding the bits written. */
type Line = {
  readonly bits: readonly Bit[]
  readonly from: number
  readonly to: number
  readonly kind: 'rest' | 'subtract'
}

export function PolyDivision() {
  const { t } = useLocale()
  const [params, setParams] = useLessonParams({ gen: '7-4', div: '1' })
  const preset = PRESETS[params.gen] ?? { g: 0b1011n, x: '1101' }
  const [x, setX] = useState<readonly Bit[]>(parseBits(preset.x))
  const { g } = preset
  const r = degree(g)
  const k = x.length
  const n = k + r
  const { shifted, remainder, word } = encodeCyclic(x, g)
  const hits = divide(shifted, g).steps.filter((s) => s.subtract !== 0n)
  const total = hits.length + 2
  const step = clampStep(params.div, total)
  const shown = hits.slice(0, step - 1)
  const finished = step === total

  const lines: Line[] = [
    { bits: toBits(shifted, n), from: 0, to: n, kind: 'rest' },
  ]
  for (const s of shown) {
    const first = n - 1 - s.at
    lines.push({
      bits: toBits(s.subtract, n),
      from: first,
      to: first + r + 1,
      kind: 'subtract',
    })
    lines.push({ bits: toBits(s.after, n), from: first, to: n, kind: 'rest' })
  }
  const next = hits[step - 1]
  const caption = finished
    ? t(
        `Coloca $R(D)$ en las ${r} posiciones de paridad. Sumar $R(D)$ módulo 2 anula el resto y convierte $Y(D)$ en un múltiplo de $g(D)$.`,
        `Place $R(D)$ in the ${r} parity slots. Adding $R(D)$ modulo 2 cancels the remainder, making $Y(D)$ a multiple of $g(D)$.`,
      )
    : next === undefined
      ? t(
          `Ya no quedan términos de grado ${r} o superior. Los últimos ${r} bits son el resto $R(D)=${polyTex(remainder)}$.`,
          `No terms remain at $D^{${r}}$ or above. The last ${r} bits give the remainder $R(D)=${polyTex(remainder)}$.`,
        )
      : t(
          `El primer 1 corresponde a $D^{${next.at}}$. Alinea $g(D)=${polyTex(g)}$ debajo y aplica XOR.`,
          `Leading 1 at $D^{${next.at}}$. Align $g(D)=${polyTex(g)}$ beneath it and XOR.`,
        )

  const choose = (gen: string) => {
    setX(parseBits(PRESETS[gen]?.x ?? '1'))
    setParams({ gen, div: '1' })
  }

  return (
    <Figure
      label={t(
        'Codificación mediante división larga módulo 2',
        'Encoding by long division modulo 2',
      )}
    >
      <div className="space-y-4">
        <ControlRow label={t('Generador', 'Generator')}>
          <Choice
            label={t('Polinomio generador', 'Generator polynomial')}
            value={params.gen}
            onChange={choose}
            options={Object.entries(PRESETS).map(([value, p]) => ({
              value,
              label: `$${polyTex(p.g)}$`,
            }))}
          />
        </ControlRow>
        <ControlRow label={t('Mensaje $X(D)$', 'Message $X(D)$')}>
          <BitRow
            bits={x}
            label={t('Mensaje', 'Message')}
            tone={() => 'message'}
            onFlip={(i) => {
              setX(x.map((b, j) => (i === j ? flip(b) : b)))
              setParams({ div: '1' })
            }}
          />
        </ControlRow>
      </div>

      <div className="mt-5 grid gap-x-10 gap-y-5 border-t border-rule pt-5 md:grid-cols-[auto_1fr]">
        <Scrollable>
          <table
            className="border-separate border-spacing-0 font-mono text-[0.98rem]"
            aria-label={t('División polinómica', 'Long division')}
          >
            <thead>
              <tr className="text-[0.75rem] text-mute">
                {Array.from({ length: n }, (_, i) => (
                  <th
                    key={i}
                    className={cn(
                      'w-7 pb-1 text-center font-normal',
                      i === k && 'border-l border-rule-strong',
                    )}
                  >
                    <MathText text={`$D^{${n - 1 - i}}$`} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map((line, row) => {
                const last = row === lines.length - 1
                return (
                  <tr key={row}>
                    {line.bits.map((b, i) => {
                      const inside = i >= line.from && i < line.to
                      return (
                        <td
                          key={i}
                          className={cn(
                            'h-7 w-7 text-center',
                            i === k && 'border-l border-rule-strong',
                            line.kind === 'subtract' &&
                              inside &&
                              'border-b border-b-ink text-gold-ink',
                            row === 0 && i < k && 'text-known',
                            row === 0 && i >= k && 'text-mute',
                            last &&
                              next !== undefined &&
                              i === n - 1 - next.at &&
                              'font-semibold text-focus',
                            last &&
                              next === undefined &&
                              i >= k &&
                              'bg-gold-wash font-semibold text-ink',
                          )}
                        >
                          {inside ? b : ''}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Scrollable>
        <div className="min-w-0" aria-live="polite">
          <p className="min-h-[4.8em] max-w-[28rem]">
            <MathText text={caption} />
          </p>
          {finished && (
            <div className="mt-3">
              <Scrollable>
                {' '}
                <BitRow
                  bits={toBits(word, n)}
                  label={t('Palabra código', 'Code word')}
                  tone={(i) => (i < k ? 'message' : 'parity')}
                />
              </Scrollable>
              <p className="mt-3">
                <MathText text={`$Y(D)=${polyTex(word)}$`} />
              </p>
            </div>
          )}
          <StepButtons
            className="mt-4"
            step={step}
            total={total}
            onStep={(s) => setParams({ div: String(s) })}
          />
        </div>
      </div>
    </Figure>
  )
}
