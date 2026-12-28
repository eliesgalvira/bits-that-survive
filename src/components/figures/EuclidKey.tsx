import { useState } from 'react'
import { Choice, Readouts } from '@/components/controls.tsx'
import { MathText, Tex } from '@/components/math/Tex.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { Figure } from '@/components/Section.tsx'
import { checkRsaKey } from '@/domain/rsa.ts'
import { cn } from '@/lib/cn.ts'
import { useLocale } from '@/lib/locale-context.ts'

type Key = { readonly p: number; readonly q: number; readonly e: number }

const PRESETS: readonly {
  id: string
  labelEn: string
  labelEs: string
  key: Key
}[] = [
  {
    id: 'a',
    labelEn: '10-04-2026 Q18 (A)',
    labelEs: '10-04-2026 P18 (A)',
    key: { p: 23, q: 47, e: 13 },
  },
  {
    id: 'b',
    labelEn: '10-04-2026 Q18 (B)',
    labelEs: '10-04-2026 P18 (B)',
    key: { p: 41, q: 61, e: 2087 },
  },
  {
    id: 'bad',
    labelEn: '09-04-2025 Q9',
    labelEs: '09-04-2025 P9',
    key: { p: 89, q: 97, e: 11 },
  },
]

function Field({
  id,
  label,
  value,
  onChange,
}: {
  readonly id: string
  readonly label: string
  readonly value: number
  readonly onChange: (v: number) => void
}) {
  return (
    <label
      htmlFor={id}
      className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2"
    >
      <MathText text={label} />
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={2}
        max={99999}
        value={value}
        onChange={(e) => {
          const v = Math.floor(Number(e.target.value))
          if (Number.isFinite(v) && v >= 0 && v <= 99999) onChange(v)
        }}
        className="h-10 w-full min-w-0 rounded-sm sm:w-24 border border-rule-strong bg-paper px-2 font-mono text-[0.95rem] text-ink"
      />
    </label>
  )
}

export function EuclidKey() {
  const { locale, t } = useLocale()
  const [key, setKey] = useState<Key>(
    PRESETS[0]?.key ?? { p: 23, q: 47, e: 13 },
  )
  const preset =
    PRESETS.find(
      (p) => p.key.p === key.p && p.key.q === key.q && p.key.e === key.e,
    )?.id ?? 'custom'
  const check = key.e >= 2 ? checkRsaKey(key.p, key.q, key.e) : null

  const coefficient =
    check?.kind === 'valid'
      ? check.euclid.rows.find((row) => row.r === 1)?.t
      : undefined

  return (
    <Figure
      label={t(
        'Algoritmo de Euclides extendido sobre un exponente RSA',
        'Extended Euclid on an RSA exponent',
      )}
    >
      <div className="grid grid-cols-3 gap-3 sm:flex sm:gap-5">
        <Field
          id="rsa-p"
          label="$p$"
          value={key.p}
          onChange={(p) => setKey({ ...key, p })}
        />
        <Field
          id="rsa-q"
          label="$q$"
          value={key.q}
          onChange={(q) => setKey({ ...key, q })}
        />
        <Field
          id="rsa-e"
          label="$e$"
          value={key.e}
          onChange={(e) => setKey({ ...key, e })}
        />
      </div>
      <Choice
        className="mt-3"
        label={t('Claves de controles anteriores', 'Keys from past controls')}
        value={preset}
        onChange={(id) => {
          const p = PRESETS.find((x) => x.id === id)
          if (p !== undefined) setKey(p.key)
        }}
        options={PRESETS.map((p) => ({
          value: p.id,
          label: locale === 'es' ? p.labelEs : p.labelEn,
        }))}
      />

      {check === null || check.kind === 'not-prime' ? (
        <p className="mt-5 text-wrong">
          {check === null
            ? t(
                'El exponente e debe ser al menos 2.',
                'Exponent e must be at least 2.',
              )
            : check.which === 'equal'
              ? t(
                  'p y q deben ser primos distintos.',
                  'p and q must be distinct primes.',
                )
              : t(
                  `${check.which === 'p' ? key.p : key.q} no es primo.`,
                  `${check.which === 'p' ? key.p : key.q} is not prime.`,
                )}
        </p>
      ) : (
        <>
          <Readouts
            className="mt-5"
            items={[
              { tex: 'n = p\\,q', value: String(check.n) },
              { tex: '\\varphi(n) = (p-1)(q-1)', value: String(check.phi) },
              { tex: '\\lambda(n)', value: String(check.lambda) },
            ]}
          />
          {check.euclid.rows.length > 0 && (
            <Scrollable className="mt-5">
              <table className="w-full border-collapse font-mono text-[0.82rem] tabular-nums sm:text-[0.92rem]">
                <thead>
                  <tr className="text-left font-serif text-[0.88rem] text-mute sm:text-[0.95rem]">
                    <th scope="col" className="py-1.5 pr-4 font-normal sm:pr-6">
                      {t('División', 'Division')}
                    </th>
                    <th scope="col" className="py-1.5 font-normal">
                      <MathText
                        text={t(
                          `Resto mod ${check.phi}`,
                          `Remainder mod ${check.phi}`,
                        )}
                      />
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {check.euclid.rows.map((row, i) => {
                    const final = row.r === 1
                    return (
                      <tr
                        key={i}
                        className={cn(
                          'border-t border-rule',
                          final && 'bg-gold-wash',
                        )}
                      >
                        <td className="whitespace-nowrap py-1.5 pr-4 sm:pr-6">
                          {row.a} = {row.q} × {row.b} + {row.r}
                        </td>
                        <td
                          className={cn(
                            'py-1.5 pr-2',
                            row.r !== 0 && 'whitespace-nowrap',
                          )}
                        >
                          {row.r === 0 ? (
                            <span className="font-serif text-mute">
                              {t(`mcd = ${row.b}`, `gcd = ${row.b}`)}
                            </span>
                          ) : (
                            <Tex>{`${row.r} \\equiv ${row.t}\\,e`}</Tex>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </Scrollable>
          )}
          <div className="mt-5 border-t border-rule pt-4" aria-live="polite">
            {check.kind === 'valid' ? (
              <>
                <p className="folio text-known">
                  {t('Inverso encontrado', 'Inverse found')}
                </p>
                <p className="mt-1 max-w-[42rem]">
                  {coefficient === undefined ? (
                    <MathText
                      text={t(
                        `Como $e \\equiv 1 \\pmod{${check.phi}}$, el inverso es $d=1$.`,
                        `Since $e \\equiv 1 \\pmod{${check.phi}}$, the inverse is $d=1$.`,
                      )}
                    />
                  ) : (
                    <MathText
                      text={t(
                        `La fila con resto 1 da $d \\equiv ${coefficient} \\pmod{${check.phi}}$, así que $d=${check.inverse}$.`,
                        `The row with remainder 1 gives $d \\equiv ${coefficient} \\pmod{${check.phi}}$, so $d=${check.inverse}$.`,
                      )}
                    />
                  )}
                </p>
                <p className="mt-2 font-mono text-lg text-ink">
                  {key.e} × {check.inverse} ={' '}
                  {(key.e * check.inverse - 1) / check.phi} × {check.phi}{' '}
                  <strong className="font-semibold text-known">+ 1</strong>
                </p>
              </>
            ) : (
              <>
                <p className="folio text-wrong">
                  {t('Sin inverso', 'No inverse')}
                </p>
                <p className="mt-1 max-w-[42rem]">
                  <MathText
                    text={t(
                      `$\\operatorname{mcd}(${key.e}, ${check.phi}) = ${check.gcd} > 1$, así que $ed \\bmod ${check.phi}$ es siempre múltiplo de $${check.gcd}$ y nunca puede valer 1.`,
                      `$\\gcd(${key.e}, ${check.phi}) = ${check.gcd} > 1$, so $ed \\bmod ${check.phi}$ is always divisible by $${check.gcd}$ and can never equal 1.`,
                    )}
                  />
                </p>
              </>
            )}
          </div>
        </>
      )}
    </Figure>
  )
}
