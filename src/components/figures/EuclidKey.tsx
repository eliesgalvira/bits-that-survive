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
    <label htmlFor={id} className="flex items-center gap-2">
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
        className="h-10 w-24 rounded-md border border-rule-strong bg-paper px-2 font-mono text-[0.95rem] text-ink"
      />
    </label>
  )
}

const signed = (t: number) => (t < 0 ? `-${-t}` : String(t))

export function EuclidKey() {
  const [key, setKey] = useState<Key>(
    PRESETS[0]?.key ?? { p: 23, q: 47, e: 13 },
  )
  const preset =
    PRESETS.find(
      (p) => p.key.p === key.p && p.key.q === key.q && p.key.e === key.e,
    )?.id ?? 'custom'
  const check = key.e >= 2 ? checkRsaKey(key.p, key.q, key.e) : null

  return (
    <Figure label="Extended Euclid on an RSA exponent">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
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
          <Scrollable className="mt-5">
            <table className="w-full border-collapse font-mono text-[0.82rem] tabular-nums sm:w-auto sm:text-[0.92rem]">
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
                          <Tex>{`${row.r} \\equiv ${signed(row.t)}\\,e`}</Tex>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Scrollable>
          <p className="mt-4 max-w-[42rem] text-[1.05rem] leading-relaxed">
            {check.kind === 'valid' ? (
              <MathText
                text={`The highlighted row gives $1 \\equiv ${signed(check.euclid.rows.find((r) => r.r === 1)?.t ?? check.inverse)}\\,e \\pmod{${check.phi}}$, so $d = ${signed(check.euclid.rows.find((r) => r.r === 1)?.t ?? check.inverse)} \\bmod ${check.phi} = ${check.inverse}$, which checks out because $${key.e} \\times ${check.inverse} = ${key.e * check.inverse} = ${(key.e * check.inverse - 1) / check.phi} \\times ${check.phi} + 1$.`}
              />
            ) : (
              <MathText
                text={`The remainders stop at $\\gcd(e, \\varphi(n)) = ${check.gcd}$ without reaching 1, so $e = ${key.e}$ has no inverse modulo $${check.phi}$ and cannot be used as an RSA exponent here.`}
              />
            )}
          </p>
        </>
      )}
    </Figure>
  )
}
