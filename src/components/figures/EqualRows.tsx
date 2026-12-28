import { type ReactNode, useMemo, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Choice, Readouts, Slider } from '@/components/controls.tsx'
import { CipherFlow } from '@/components/figures/CipherFlow.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { blahutArimoto } from '@/domain/channel.ts'
import { analyzeJoint, entropy, jointFromRows } from '@/domain/entropy.ts'
import { markovMemory } from '@/domain/markov.ts'
import { vernamRows } from '@/domain/vernam.ts'
import { num } from '@/lib/format.ts'
import { useLocale, type Locale } from '@/lib/locale-context.ts'

const MESSAGE = { values: [0, 1, 2], probs: [1 / 2, 1 / 3, 1 / 6] }
const DEFAULT_BIAS = 0.75
const SKEWED = [0.2, 0.7, 0.1]

function bits(v: number, locale: Locale) {
  if (v < 1e-12) return '0'
  return num(v < 0.0005 ? '<0.001' : v.toFixed(3), locale)
}

const percent = (p: number, locale: Locale) =>
  `${num(Number((p * 100).toFixed(1)), locale)}%`

export function EqualRows({ children }: { readonly children: ReactNode }) {
  const { locale, t } = useLocale()
  const [bias, setBias] = useState(DEFAULT_BIAS)
  const { key, rows, joint, analysis, capacity, memory } = useMemo(() => {
    const key = SKEWED.map((p) => (1 - bias) / 3 + bias * p)
    const rows = vernamRows(3, MESSAGE, { values: MESSAGE.values, probs: key })
    const joint = jointFromRows(MESSAGE.probs, rows)
    return {
      key,
      rows,
      joint,
      analysis: analyzeJoint(joint),
      capacity: blahutArimoto(rows).capacity,
      memory: markovMemory(rows),
    }
  }, [bias])
  const prior = analysis.px[0] ?? 0
  const posterior = (joint[0]?.[1] ?? 0) / (analysis.py[1] ?? 1)
  const readings: readonly [string, string, string, string, string][] = [
    [
      t('Cifrado', 'Cipher'),
      t('Secreto perfecto', 'Perfect secrecy'),
      t('Mensaje $p(m)$', 'Message $p(m)$'),
      'I(M;C)',
      bits(analysis.mutualInformation, locale),
    ],
    [
      t('Variables conjuntas', 'Joint variables'),
      t('Independencia', 'Independence'),
      t('Primera variable $p(x)$', 'First variable $p(x)$'),
      'I(X;Y)',
      bits(analysis.mutualInformation, locale),
    ],
    [
      t('Fuente de Markov', 'Markov source'),
      t('Sin memoria', 'No memory'),
      t('Estacionaria $\\pi$', 'Stationary $\\pi$'),
      'I(S_n;S_{n+1})',
      bits(memory, locale),
    ],
    [
      t('Canal', 'Channel'),
      t('Capacidad nula', 'Zero capacity'),
      t('Entrada óptima $p(x)$', 'Optimal input $p(x)$'),
      'C',
      bits(capacity, locale),
    ],
  ]
  return (
    <>
      <section
        className="plate"
        aria-label={t('Cifrado de Vernam', "Vernam's cipher")}
      >
        <div className="page-width grid items-center gap-8 py-8 sm:py-12 lg:grid-cols-[39%_1fr] lg:gap-0">
          <div className="sm:max-lg:text-center">
            <div className="folio flex items-center gap-3 text-gold sm:max-lg:justify-center">
              <span className="h-px w-9 bg-gold" />{' '}
              {t('Cifrado de Vernam', "Vernam's cipher")}
            </div>
            <h1 className="mt-4 font-normal text-[clamp(1.875rem,9vw,4.125rem)] leading-[1.05] tracking-[-0.045em] text-plate-fg lg:mt-6 lg:text-[clamp(3.3rem,4.9vw,4.6rem)] lg:leading-[0.99]">
              {locale === 'es' ? (
                <>
                  <span className="whitespace-nowrap">Guarda lo que</span>{' '}
                  <em className="text-gold lg:block">sorprende.</em>
                  <br className="lg:hidden" />{' '}
                  <span className="whitespace-nowrap">Oculta lo que</span>{' '}
                  <em className="text-gold lg:block">delata.</em>
                </>
              ) : (
                <>
                  Keep what <em className="text-gold lg:block">surprises.</em>
                  <br className="lg:hidden" />
                  Hide what <em className="text-gold lg:block">speaks.</em>
                </>
              )}
            </h1>
            <p className="mt-5 max-w-[25rem] text-[1.08rem] leading-[1.5] sm:max-lg:mx-auto sm:text-xl lg:mt-7 lg:max-w-[21rem]">
              {t(
                'La mitad de los mensajes son 0, en oro. Cuando el emisor suma una clave aleatoria módulo 3, observar un 1 cambia la probabilidad de que fuera 0 salvo que la clave sea uniforme.',
                'Half the messages are 0, shown in gold. After the sender adds a random key modulo 3, seeing a 1 shifts the odds of 0 unless the key is uniform.',
              )}
            </p>
          </div>
          <figure className="min-w-0 lg:pl-3">
            <CipherFlow joint={joint} analysis={analysis} />
            <div className="mt-6 grid items-center gap-4 border-t border-plate-mute/30 pt-4 sm:mt-8 sm:grid-cols-[1fr_auto] sm:gap-10 sm:pt-5">
              <Slider
                id="key-skew"
                tone="plate"
                label={t('Clave $P(K=1)$', 'Key $P(K=1)$')}
                min={0}
                max={1}
                value={bias}
                step={0.01}
                onChange={setBias}
                display={
                  bias === 0
                    ? t('1/3 (uniforme)', '1/3 (uniform)')
                    : percent(key[1] ?? 0, locale)
                }
              />
              <div
                className="flex items-center justify-between gap-2 sm:block"
                aria-live="polite"
              >
                <div className="text-base sm:text-lg">
                  {t('Probabilidad de 0 dado 1', 'Chance of 0 given 1')}
                </div>
                <div className="flex items-center gap-2 font-mono text-lg sm:gap-3 sm:text-2xl">
                  <span>{percent(prior, locale)}</span>
                  <ArrowRight aria-hidden className="size-5 text-plate-mute" />
                  <span className="min-w-[5ch] text-gold">
                    {percent(posterior, locale)}
                  </span>
                </div>
              </div>
            </div>
          </figure>
        </div>
      </section>
      {children}
      <section className="page-width">
        <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-[2rem] leading-tight tracking-tight sm:text-[2.4rem]">
              {t('Secreto perfecto', 'Perfect secrecy')}
            </h2>
            <p className="mt-4 leading-relaxed">
              <MathText
                text={t(
                  'Sumar una clave nueva $k$ al mensaje $m$ módulo 3 da $c = (m+k) \\bmod 3$. Un criptograma 1 proviene de tres pares: $0+1$, $1+0$ y $2+2$. En la barra de $c=1$, la fracción dorada de la altura es la probabilidad a posteriori de que $m=0$.',
                  "Adding a fresh key $k$ to the message $m$ modulo 3 gives $c = (m+k) \\bmod 3$. A ciphertext of 1 comes from three pairs, $0+1$, $1+0$, and $2+2$. In the bar for $c=1$, gold's share of the height is the posterior probability that $m=0$.",
                )}
              />
            </p>
            <p className="mt-3 leading-relaxed">
              {t(
                `Cambia a una clave uniforme. Ahora cada mensaje va a cualquier criptograma con probabilidad 1/3, de modo que cada barra de salida conserva la mezcla original de colores. Ver un 1 deja la probabilidad de 0 en ${percent(prior, 'es')}, que es el secreto perfecto.`,
                `Switch to a uniform key. Each message now maps to every ciphertext with probability 1/3, so every output bar keeps the original color mix. Seeing a 1 leaves the probability of 0 at ${percent(prior, 'en')}, which is perfect secrecy.`,
              )}
            </p>
          </div>
          <figure
            aria-label={t(
              'Probabilidades de cada criptograma para cada mensaje',
              'Ciphertext probabilities for each message',
            )}
            className="border-y border-rule py-5"
          >
            <table className="w-full text-center font-mono text-sm">
              <thead>
                <tr>
                  <th className="text-left font-serif text-base font-normal text-mute">
                    {t('Mensaje', 'Message')}
                  </th>
                  {MESSAGE.values.map((c) => (
                    <th key={c} className="pb-2 font-normal text-mute">
                      c = {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, m) => (
                  <tr key={m}>
                    <th scope="row" className="py-2 text-left font-normal">
                      m = {m}
                    </th>
                    {row.map((p, c) => (
                      <td key={c} className="w-1/4 p-1">
                        <div className="relative bg-ink/5 py-1">
                          <span
                            className="absolute inset-y-0 left-0 bg-gold-bar"
                            style={{ width: `${p * 100}%` }}
                          />
                          <span className="relative">
                            {bias === 0 ? '1/3' : num(p.toFixed(2), locale)}
                          </span>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <Choice
                label={t('Distribución de la clave', 'Key distribution')}
                options={[
                  { value: 0, label: t('Uniforme', 'Uniform') },
                  { value: DEFAULT_BIAS, label: t('Sesgada', 'Biased') },
                ]}
                value={bias === 0 ? 0 : DEFAULT_BIAS}
                onChange={setBias}
              />
              <Readouts
                items={[
                  {
                    tex: 'H(K)',
                    value: bits(entropy(key), locale),
                    unit: 'bits',
                  },
                  {
                    tex: 'I(M;C)',
                    value: bits(analysis.mutualInformation, locale),
                    unit: 'bits',
                    emphasis: true,
                  },
                ]}
              />
            </div>
          </figure>
        </div>
        <h2 className="mt-14 text-[1.7rem] tracking-tight">
          {t(
            'Filas iguales a lo largo del curso',
            'Equal rows across the course',
          )}
        </h2>
        <p className="mt-2 max-w-[45rem]">
          <MathText
            text={t(
              'La fila $m$ recoge las probabilidades de salida cuando se envía $m$, desplazando la distribución de la clave una posición en cada fila. Una clave uniforme maximiza $H(K)$ e iguala las tres filas, así que $I(M;C)=0$ para cualquier distribución de mensajes. Esta misma propiedad matricial reaparece con cuatro nombres distintos en la asignatura.',
              'Row $m$ lists the output probabilities when $m$ is sent, shifting the key distribution by one place each row. A uniform key maximizes $H(K)$ and makes all three rows identical, so $I(M;C)=0$ for any message distribution. The same matrix property appears under four different names in the course.',
            )}
          />
        </p>
        <div className="folio mt-6 hidden grid-cols-[1fr_1.2fr_1.65fr_1fr] gap-3 pb-3 text-mute md:grid">
          <span>{t('Contexto', 'Setting')}</span>
          <span>{t('Filas iguales significan', 'Equal rows mean')}</span>
          <span>{t('Distribución de entrada', 'Input distribution')}</span>
          <span className="text-right">Bits</span>
        </div>
        <ul className="mt-4 md:mt-0">
          {readings.map(([label, meaning, weight, tex, value]) => (
            <li
              key={label}
              className="grid grid-cols-[1fr_auto] gap-x-3 border-t border-rule py-3 text-base md:grid-cols-[1fr_1.2fr_1.65fr_1fr] md:items-baseline"
            >
              <strong className="font-semibold">{label}</strong>
              <span className="col-span-2 md:col-auto">
                <span className="md:hidden">
                  {t('Filas iguales significan ', 'Equal rows mean ')}
                </span>
                <span className="max-md:lowercase">{meaning}</span>
              </span>
              <span className="col-span-2 text-mute md:col-auto">
                <span className="md:hidden">
                  {t('Ponderada por ', 'Weighted by ')}
                </span>
                <MathText className="max-md:lowercase" text={weight} />
              </span>
              <span className="col-start-2 row-start-1 text-right font-mono text-sm md:col-auto md:row-auto">
                <MathText
                  text={`$${tex}$`}
                  className="mr-3 font-serif text-base text-mute"
                />
                {value}
                <span className="md:hidden"> bits</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
