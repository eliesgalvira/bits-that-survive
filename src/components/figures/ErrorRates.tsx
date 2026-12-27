import { useState } from 'react'
import { Slider } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { binomial, blockErrorProbability } from '@/domain/block-code.ts'
import { hammingBitError, hammingUndetected } from '@/domain/long-blocks.ts'
import { sci } from '@/lib/format.ts'

export function ErrorRates() {
  const [r, setR] = useState(3)
  const [exponent, setExponent] = useState(-3)
  const n = 2 ** r - 1
  const p = 10 ** exponent
  const pairs = binomial(n, 2)
  const triples = binomial(n, 3)
  const light = (n * (n - 1)) / 6
  const rows = [
    {
      use: 'Corrector: block still wrong',
      why: 'Two errors or more.',
      tex: `\\binom{${n}}{2}p^2=${pairs}\\,p^2`,
      value: pairs * p ** 2,
      exact: blockErrorProbability(n, 1, p),
    },
    {
      use: 'Corrector: user bit wrong',
      why: `Two errors come out as three, spread over ${n} positions.`,
      tex: `\\frac{3}{${n}}\\binom{${n}}{2}p^2`,
      value: (3 / n) * pairs * p ** 2,
      exact: hammingBitError(r, p),
    },
    {
      use: 'Detector: beyond the guarantee',
      why: 'Three errors or more, noticed or not.',
      tex: `\\binom{${n}}{3}p^3=${triples}\\,p^3`,
      value: triples * p ** 3,
      exact: blockErrorProbability(n, 2, p),
    },
    {
      use: 'Detector: error not noticed',
      why: `Only ${light} patterns of three errors are code words.`,
      tex: `A_3\\,p^3=${light}\\,p^3`,
      value: light * p ** 3,
      exact: hammingUndetected(r, p),
    },
    {
      use: 'Erasures: beyond the guarantee',
      why: 'Three erasures or more, with p as the chance of losing a bit.',
      tex: `\\binom{${n}}{3}p^3=${triples}\\,p^3`,
      value: triples * p ** 3,
      exact: blockErrorProbability(n, 2, p),
    },
    {
      use: 'Erasures: word not recovered',
      why: `The same ${light} patterns, when all three bits are erased.`,
      tex: `A_3\\,p^3=${light}\\,p^3`,
      value: light * p ** 3,
      exact: null,
    },
  ]
  return (
    <Figure label="Failure probabilities of a Hamming code">
      <div className="grid gap-x-10 gap-y-2 sm:grid-cols-2">
        <Slider
          id="rates-r"
          label="Parity bits $r$"
          min={3}
          max={7}
          step={1}
          value={r}
          onChange={setR}
          display={`${r}, code (${n},${n - r})`}
        />
        <Slider
          id="rates-p"
          label="Bit error probability $p$"
          min={-7}
          max={-2}
          step={1}
          value={exponent}
          onChange={setExponent}
          display={`1e${exponent}`}
        />
      </div>
      <ul className="mt-4 border-t border-rule-strong">
        {rows.map((row) => (
          <li
            key={row.use}
            className="grid items-baseline gap-x-8 gap-y-1 border-b border-rule py-3 sm:grid-cols-[1fr_auto_8.5rem]"
          >
            <div>
              <p className="text-ink">{row.use}</p>
              <p className="text-[0.95rem] leading-snug text-mute">{row.why}</p>
            </div>
            <MathText text={`$${row.tex}$`} />
            <p className="font-mono text-[1.05rem] text-ink sm:text-right">
              <span className="text-mute">≈</span> {sci(row.value)}
              {row.exact !== null && (
                <span className="block text-[0.8rem] text-mute">
                  exact {sci(row.exact)}
                </span>
              )}
            </p>
          </li>
        ))}
      </ul>
    </Figure>
  )
}
