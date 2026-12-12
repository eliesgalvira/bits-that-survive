import { useState } from 'react'
import { Choice, Readouts } from '@/components/controls.tsx'
import { MathText, Tex } from '@/components/math/Tex.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { Figure } from '@/components/Section.tsx'
import { checkRsaKey } from '@/domain/rsa.ts'
import { cn } from '@/lib/cn.ts'

type Key = { readonly p: number; readonly q: number; readonly e: number }

const PRESETS: readonly { id: string; label: string; key: Key }[] = [
  {
    id: 'a',
    label: 'User A, control 10-04-2026 Q18',
    key: { p: 23, q: 47, e: 13 },
  },
  {
    id: 'b',
    label: 'User B, control 10-04-2026 Q18',
    key: { p: 41, q: 61, e: 2087 },
  },
  { id: 'bad', label: 'Control 09-04-2025 Q9', key: { p: 89, q: 97, e: 11 } },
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
    <Figure label="Extended Euclid on an RSA exponent">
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
        label="Keys from past controls"
        value={preset}
        onChange={(id) => {
          const p = PRESETS.find((x) => x.id === id)
          if (p !== undefined) setKey(p.key)
        }}
        options={PRESETS.map((p) => ({ value: p.id, label: p.label }))}
      />

      {check === null || check.kind === 'not-prime' ? (
        <p className="mt-5 text-wrong">
          {check === null
            ? 'The exponent has to be at least 2.'
            : check.which === 'equal'
              ? 'p and q have to be two different primes.'
              : `${check.which === 'p' ? key.p : key.q} is not prime.`}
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
                      Division
                    </th>
                    <th scope="col" className="py-1.5 font-normal">
                      <MathText
                        text={`Remainder as a multiple of $e$, mod ${check.phi}`}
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
                              remainder 0, so the gcd is {row.b}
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
                <p className="folio text-known">Inverse found</p>
                <p className="mt-1 max-w-[42rem]">
                  {coefficient === undefined ? (
                    <MathText
                      text={`The exponent already leaves remainder 1 modulo $${check.phi}$, so $d=1$.`}
                    />
                  ) : (
                    <MathText
                      text={`The row with remainder 1 gives $d \\equiv ${coefficient} \\pmod{${check.phi}}$. Take the positive representative $d=${check.inverse}$.`}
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
                <p className="folio text-wrong">No inverse</p>
                <p className="mt-1 max-w-[42rem]">
                  <MathText
                    text={`The greatest common divisor of ${key.e} and ${check.phi} is ${check.gcd}. Both $ed$ and any multiple of ${check.phi} are divisible by ${check.gcd}. Their difference can never be 1.`}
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
