import { useState } from 'react'
import { Slider } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { binomial, blockErrorProbability } from '@/domain/block-code.ts'
import { hammingBitError, hammingUndetected } from '@/domain/long-blocks.ts'
import { sci } from '@/lib/format.ts'
import { useLocale } from '@/lib/locale-context.ts'

export function ErrorRates() {
  const { locale, t } = useLocale()
  const [r, setR] = useState(3)
  const [exponent, setExponent] = useState(-3)
  const n = 2 ** r - 1
  const p = 10 ** exponent
  const pairs = binomial(n, 2)
  const triples = binomial(n, 3)
  const light = (n * (n - 1)) / 6
  const rows = [
    {
      use: t('Corrector, error de bloque', 'Corrector, block error'),
      why: t('Dos o más bits invertidos.', 'Two or more bit flips.'),
      tex: `\\binom{${n}}{2}p^2=${pairs}\\,p^2`,
      value: pairs * p ** 2,
      exact: blockErrorProbability(n, 1, p),
    },
    {
      use: t('Corrector, error de bit de usuario', 'Corrector, user bit error'),
      why: t(
        `Dos errores pasan a ser tres bits erróneos repartidos en ${n} posiciones.`,
        `Two flips become three wrong bits across ${n} positions.`,
      ),
      tex: `\\frac{3}{${n}}\\binom{${n}}{2}p^2`,
      value: (3 / n) * pairs * p ** 2,
      exact: hammingBitError(r, p),
    },
    {
      use: t(
        'Detector, por encima de la garantía',
        'Detector, beyond guarantee',
      ),
      why: t(
        'Tres o más bits invertidos (aproximación de las plantillas de examen).',
        'Three or more bit flips (exam-key approximation).',
      ),
      tex: `\\binom{${n}}{3}p^3=${triples}\\,p^3`,
      value: triples * p ** 3,
      exact: blockErrorProbability(n, 2, p),
    },
    {
      use: t('Detector, error no detectado', 'Detector, undetected error'),
      why: t(
        `Solo ${light} patrones de error de peso 3 son palabras código.`,
        `Only ${light} weight-3 error patterns are code words.`,
      ),
      tex: `A_3\\,p^3=${light}\\,p^3`,
      value: light * p ** 3,
      exact: hammingUndetected(r, p),
    },
    {
      use: t(
        'Borrones, por encima de la garantía',
        'Erasures, beyond guarantee',
      ),
      why: t(
        'Tres o más borrones (con probabilidad de borrón p).',
        'Three or more erasures (with erasure probability p).',
      ),
      tex: `\\binom{${n}}{3}p^3=${triples}\\,p^3`,
      value: triples * p ** 3,
      exact: blockErrorProbability(n, 2, p),
    },
    {
      use: t('Borrones, palabra irrecuperable', 'Erasures, unrecoverable word'),
      why: t(
        `Las ${light} palabras código de peso 3 cuando se borran sus tres posiciones.`,
        `The ${light} weight-3 code words when all three positions erase.`,
      ),
      tex: `A_3\\,p^3=${light}\\,p^3`,
      value: light * p ** 3,
      exact: null,
    },
  ]
  return (
    <Figure
      label={t(
        'Probabilidades de fallo de un código de Hamming',
        'Failure probabilities of a Hamming code',
      )}
    >
      <div className="grid gap-x-10 gap-y-2 sm:grid-cols-2">
        <Slider
          id="rates-r"
          label={t('Bits de paridad $r$', 'Parity bits $r$')}
          min={3}
          max={7}
          step={1}
          value={r}
          onChange={setR}
          display={t(
            `${r}, código (${n},${n - r})`,
            `${r}, code (${n},${n - r})`,
          )}
        />
        <Slider
          id="rates-p"
          label={t(
            'Probabilidad de error de bit $p$',
            'Bit error probability $p$',
          )}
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
              <span className="text-mute">≈</span> {sci(row.value, 1, locale)}
              {row.exact !== null && (
                <span className="block text-[0.8rem] text-mute">
                  {t(
                    `exacta ${sci(row.exact, 1, 'es')}`,
                    `exact ${sci(row.exact, 1, 'en')}`,
                  )}
                </span>
              )}
            </p>
          </li>
        ))}
      </ul>
    </Figure>
  )
}
