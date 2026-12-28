import { useState } from 'react'
import { BitRow } from '@/components/BitRow.tsx'
import { Choice, ControlRow } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { flip, weight, zeros, type Bit } from '@/domain/gf2.ts'
import {
  degree,
  fromBits,
  mod,
  orderOfD,
  polyTex,
  toBits,
  type Poly,
} from '@/domain/poly2.ts'
import { cn } from '@/lib/cn.ts'
import { useLocale } from '@/lib/locale-context.ts'

const N = 15
const GENERATORS: Record<string, { g: Poly; label: string }> = {
  p3: { g: 0b1011n, label: '$D^3+D+1$' },
  p4: { g: 0b10011n, label: '$D^4+D+1$' },
  e4: { g: 0b110101n, label: '$(D+1)(D^4+D+1)$' },
}

/** The bits that flip, as powers of D. */
const pattern = (...powers: readonly number[]): Bit[] =>
  zeros(N).map((b, i) => (powers.includes(N - 1 - i) ? 1 : b))

export function ErrorRemainder() {
  const { t } = useLocale()
  const [id, setId] = useState('p3')
  const [e, setE] = useState<readonly Bit[]>(pattern(9, 2))
  const g = GENERATORS[id]?.g ?? 0b1011n
  const r = degree(g)
  const order = orderOfD(g)
  const even = mod(g, 0b11n) === 0n
  const poly = fromBits(e)
  const rest = mod(poly, g)
  const errors = weight(e)
  const first = e.indexOf(1)
  const span = errors === 0 ? 0 : e.lastIndexOf(1) - first + 1
  const missed = errors > 0 && rest === 0n
  const generator = toBits(g, r + 1).flatMap((b, i) => (b === 1 ? [r - i] : []))

  const rows = [
    {
      name: t('Error simple', 'Single error'),
      rule: t(
        'Siempre detectado, pues $D^i$ nunca es divisible por $g(D)$.',
        'Always detected, since $D^i$ is never divisible by $g(D)$.',
      ),
      here: errors === 1,
    },
    {
      name: t('Error doble', 'Double error'),
      rule: t(
        `Detectado salvo que los dos errores disten un múltiplo de ${order} posiciones, donde ${order} es el menor $n$ tal que $g(D)$ divide a $D^n+1$.`,
        `Detected unless the two flips are a multiple of ${order} places apart, where ${order} is the smallest $n$ such that $g(D)$ divides $D^n+1$.`,
      ),
      here: errors === 2,
    },
    {
      name: t('Número impar de errores', 'Odd error weight'),
      rule: even
        ? t(
            'Siempre detectado. Como $D+1$ divide a $g(D)$, todo múltiplo de $g(D)$ tiene peso par.',
            'Always detected. Because $D+1$ divides $g(D)$, every multiple of $g(D)$ has even weight.',
          )
        : t(
            'No garantizado. $D+1$ no divide a $g(D)$, así que el propio $g(D)$ tiene peso impar.',
            'Not guaranteed. $D+1$ does not divide $g(D)$, so $g(D)$ itself has odd weight.',
          ),
      here: errors % 2 === 1,
    },
    {
      name: t(`Ráfaga de longitud ≤ ${r}`, `Burst of length ≤ ${r}`),
      rule: t(
        `Siempre detectada. Todo polinomio no nulo de grado menor que ${r} es su propio resto.`,
        `Always detected. Any nonzero polynomial of degree below ${r} is its own remainder.`,
      ),
      here: errors > 0 && span <= r,
    },
    {
      name: t(`Ráfaga de longitud ${r + 1}`, `Burst of length ${r + 1}`),
      rule: t(
        `Pasa inadvertida solo cuando coincide con $g(D)$, 1 de las $2^{${r - 1}}$ ráfagas de esa longitud.`,
        `Missed only when it matches $g(D)$, which is 1 of $2^{${r - 1}}$ bursts of that length.`,
      ),
      here: span === r + 1,
    },
    {
      name: t(`Ráfaga más larga que ${r + 1}`, `Burst longer than ${r + 1}`),
      rule: t(
        `Pasa inadvertida con probabilidad $2^{-${r}}$ para bits interiores aleatorios.`,
        `Missed with probability $2^{-${r}}$ for random interior bits.`,
      ),
      here: span > r + 1,
    },
  ]

  return (
    <Figure
      label={t(
        'Patrones de error y sus restos',
        'Error patterns and their remainders',
      )}
    >
      <ControlRow label={t('Generador $g(D)$', 'Generator $g(D)$')}>
        <Choice
          label={t('Polinomio generador', 'Generator polynomial')}
          value={id}
          onChange={setId}
          options={Object.entries(GENERATORS).map(([value, o]) => ({
            value,
            label: o.label,
          }))}
        />
      </ControlRow>
      <p className="mt-5 mb-1.5 text-[0.95rem] text-mute">
        <MathText text={t('Patrón de error $e(D)$', 'Error pattern $e(D)$')} />
      </p>
      <span
        role="group"
        aria-label={t('Patrón de error', 'Error pattern')}
        className="flex gap-0.5"
      >
        {e.map((b, i) => (
          <button
            key={i}
            type="button"
            aria-label={t(
              `Bit en D elevado a ${N - 1 - i}: ${b === 1 ? 'invertido' : 'intacto'}`,
              `Bit at D to the ${N - 1 - i}: ${b === 1 ? 'flipped' : 'intact'}`,
            )}
            aria-pressed={b === 1}
            onClick={() => setE(e.map((v, j) => (i === j ? flip(v) : v)))}
            className={cn(
              'h-11 min-w-0 max-w-11 flex-1 cursor-pointer border font-mono text-base hover:border-ink',
              b === 1
                ? 'border-wrong bg-paper font-semibold text-wrong'
                : errors > 0 && i > first && i < first + span
                  ? 'border-rule-strong bg-gold-wash text-ink'
                  : 'border-rule-strong bg-paper text-mute',
            )}
          >
            {b}
          </button>
        ))}
      </span>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {[
          {
            label: t('2 errores, dist. 7', '2 errors, 7 apart'),
            to: pattern(9, 2),
          },
          {
            label: t('2 errores, dist. 5', '2 errors, 5 apart'),
            to: pattern(8, 3),
          },
          { label: t('3 errores', '3 errors'), to: pattern(12, 7, 1) },
          {
            label: t('g(D) desplazado', 'Shifted g(D)'),
            to: pattern(...generator.map((i) => i + 4)),
          },
        ].map((o) => (
          <button
            key={o.label}
            type="button"
            onClick={() => setE(o.to)}
            className="min-h-10 cursor-pointer rounded-sm border border-rule-strong bg-sheet px-3 py-1 text-[0.95rem] hover:border-ink hover:bg-paper"
          >
            {o.label}
          </button>
        ))}
      </div>

      <div
        className="mt-5 flex flex-wrap items-end gap-x-10 gap-y-4 border-t border-rule pt-4"
        aria-live="polite"
      >
        <div>
          <p className="mb-1.5 text-[0.95rem] text-mute">
            <MathText text={t('Resto de $e(D)$', 'Remainder of $e(D)$')} />
          </p>
          <BitRow
            bits={toBits(rest, r)}
            label={t('Resto', 'Remainder')}
            tone={() => 'focus'}
          />
        </div>
        <p className="min-h-[3.2em] max-w-[34rem] flex-1 basis-72">
          <MathText
            text={
              errors === 0
                ? t(
                    'Sin errores, el resto es cero.',
                    'No errors, remainder is zero.',
                  )
                : `$e(D)=${polyTex(poly)}$. ${
                    missed
                      ? t(
                          'Es múltiplo de $g(D)$, así que el error pasa inadvertido.',
                          'Multiple of $g(D)$, so the error goes undetected.',
                        )
                      : t(
                          'Resto no nulo, así que el error se detecta.',
                          'Nonzero remainder, so the error is detected.',
                        )
                  }`
            }
          />
        </p>
      </div>

      <ul className="mt-4 border-t border-rule-strong">
        {rows.map((row) => (
          <li
            key={row.name}
            className={cn(
              'grid gap-x-8 border-b border-rule px-2 py-2.5 leading-snug sm:grid-cols-[14rem_1fr]',
              row.here && 'bg-gold-wash',
            )}
          >
            <span className="font-semibold text-ink">{row.name}</span>
            <MathText text={row.rule} />
          </li>
        ))}
      </ul>
    </Figure>
  )
}
