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
      name: 'One error',
      rule: 'Always detected. $D^i$ alone is never a multiple of $g(D)$.',
      here: errors === 1,
    },
    {
      name: 'Two errors',
      rule: `Detected unless their distance is a multiple of ${order}, the smallest $n$ for which $g(D)$ divides $D^n+1$.`,
      here: errors === 2,
    },
    {
      name: 'An odd number of errors',
      rule: even
        ? 'Always detected. $D+1$ divides $g(D)$, so every multiple has an even number of ones.'
        : 'No guarantee. $D+1$ does not divide $g(D)$, and the generator itself has an odd number of ones.',
      here: errors % 2 === 1,
    },
    {
      name: `A burst of at most ${r}`,
      rule: `Always detected. A nonzero polynomial of degree below ${r} is its own remainder.`,
      here: errors > 0 && span <= r,
    },
    {
      name: `A burst of exactly ${r + 1}`,
      rule: `Missed only when it copies $g(D)$, one of the $2^{${r - 1}}$ bursts of that length.`,
      here: span === r + 1,
    },
    {
      name: `A burst longer than ${r + 1}`,
      rule: `One in $2^{${r}}$ is missed, if the bits inside are random.`,
      here: span > r + 1,
    },
  ]

  return (
    <Figure label="Error patterns and their remainders">
      <ControlRow label="Generator $g(D)$">
        <Choice
          label="Generator polynomial"
          value={id}
          onChange={setId}
          options={Object.entries(GENERATORS).map(([value, o]) => ({
            value,
            label: o.label,
          }))}
        />
      </ControlRow>
      <p className="mt-5 mb-1.5 text-[0.95rem] text-mute">
        Tap the bits that the channel flips
      </p>
      <span role="group" aria-label="Error pattern" className="flex gap-0.5">
        {e.map((b, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Bit at D to the ${N - 1 - i}: ${b === 1 ? 'flipped' : 'intact'}`}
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
          { label: 'Two errors, 7 apart', to: pattern(9, 2) },
          { label: 'Two errors, 5 apart', to: pattern(8, 3) },
          { label: 'Three errors', to: pattern(12, 7, 1) },
          {
            label: 'A shifted copy of g(D)',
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
            <MathText text="Remainder of $e(D)$" />
          </p>
          <BitRow
            bits={toBits(rest, r)}
            label="Remainder"
            tone={() => 'focus'}
          />
        </div>
        <p className="min-h-[3.2em] max-w-[34rem] flex-1 basis-72">
          <MathText
            text={
              errors === 0
                ? 'No errors, so the remainder is zero.'
                : `$e(D)=${polyTex(poly)}$. ${
                    missed
                      ? 'It is a multiple of $g(D)$. The receiver accepts a wrong word.'
                      : 'The remainder is not zero, so the receiver knows that something went wrong.'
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
