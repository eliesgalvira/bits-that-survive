import { Choice, Readouts } from '@/components/controls.tsx'
import { Figure } from '@/components/Section.tsx'
import { useLessonParam } from '@/components/useStepParam.ts'
import { packingRadius, patternsOfWeight } from '@/domain/block-code.ts'
import { cn } from '@/lib/cn.ts'
import { useLocale } from '@/lib/locale-context.ts'

type Entry = {
  readonly labelEn: string
  readonly labelEs: string
  readonly n: number
  readonly k: number
  readonly q: number
  readonly d: number
}

const CODES: Record<string, Entry> = {
  hamming: {
    labelEn: 'Hamming (7,4)',
    labelEs: 'Hamming (7,4)',
    n: 7,
    k: 4,
    q: 2,
    d: 3,
  },
  hamming4: {
    labelEn: 'Hamming (15,11)',
    labelEs: 'Hamming (15,11)',
    n: 15,
    k: 11,
    q: 2,
    d: 3,
  },
  short: {
    labelEn: 'Shortened (6,3)',
    labelEs: 'Acortado (6,3)',
    n: 6,
    k: 3,
    q: 2,
    d: 3,
  },
  extended: {
    labelEn: 'Extended (8,4)',
    labelEs: 'Extendido (8,4)',
    n: 8,
    k: 4,
    q: 2,
    d: 4,
  },
  repeat: {
    labelEn: 'Repetition (5,1)',
    labelEs: 'Repetición (5,1)',
    n: 5,
    k: 1,
    q: 2,
    d: 5,
  },
  golay: {
    labelEn: 'Golay (23,12)',
    labelEs: 'Golay (23,12)',
    n: 23,
    k: 12,
    q: 2,
    d: 7,
  },
  ternary: {
    labelEn: 'Ternary Golay (11,6)',
    labelEs: 'Golay ternario (11,6)',
    n: 11,
    k: 6,
    q: 3,
    d: 5,
  },
}

const FILLS = ['bg-ink', 'bg-known', 'bg-gold', 'bg-focus']

export function SyndromeBudget() {
  const { locale, t } = useLocale()
  const [id, setId] = useLessonParam('code', 'hamming')
  const c = CODES[id] ?? CODES.hamming
  if (c === undefined) return null
  const r = c.n - c.k
  const total = c.q ** r
  const e = Math.floor((c.d - 1) / 2)
  const spent = Array.from({ length: e + 1 }, (_, j) =>
    patternsOfWeight(c.n, j, c.q),
  )
  const used = spent.reduce((s, v) => s + v, 0)
  const perfect = used === total
  const fits = packingRadius(c.n, c.k, c.q)
  const names =
    locale === 'es'
      ? ['sin error', '1 error', '2 errores', '3 errores']
      : ['no error', '1 error', '2 errors', '3 errors']

  return (
    <Figure
      label={t(
        'Síndromes dedicados a errores corregibles',
        'Syndromes spent on correctable errors',
      )}
    >
      <Choice
        label={t('Código', 'Code')}
        value={id}
        onChange={setId}
        options={Object.entries(CODES).map(([value, entry]) => ({
          value,
          label: locale === 'es' ? entry.labelEs : entry.labelEn,
        }))}
      />
      <div
        className="mt-6 flex h-14 border border-rule-strong bg-paper"
        role="img"
        aria-label={t(
          `${used} de ${total} síndromes usados`,
          `${used} of ${total} syndromes used`,
        )}
      >
        {spent.map((v, j) => (
          <div
            key={j}
            className={cn('h-full min-w-[2px] border-r border-sheet', FILLS[j])}
            style={{ width: `${(v / total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-base">
        {spent.map((v, j) => (
          <li key={j} className="flex items-center gap-2">
            <span className={cn('size-3', FILLS[j])} />
            {names[j]} <span className="font-mono text-[0.95rem]">{v}</span>
          </li>
        ))}
        {!perfect && (
          <li className="flex items-center gap-2">
            <span className="size-3 border border-rule-strong bg-paper" />
            {t('sobrantes', 'left over')}{' '}
            <span className="font-mono text-[0.95rem]">{total - used}</span>
          </li>
        )}
      </ul>
      <Readouts
        className="mt-4 border-t border-rule pt-4"
        items={[
          {
            tex: `q^{\\,n-k}=${c.q}^{${r}}`,
            value: total,
            unit: t('síndromes', 'syndromes'),
          },
          {
            tex: `\\sum_{j\\le ${e}}\\binom{${c.n}}{j}${c.q === 2 ? '' : `${c.q - 1}^j`}`,
            value: used,
            unit: t('patrones', 'patterns'),
          },
          { tex: 'd_{\\min}', value: c.d },
        ]}
      />
      <p className="mt-3" aria-live="polite">
        {perfect ? (
          locale === 'es' ? (
            <>
              <strong className="font-semibold text-known">
                Código perfecto.
              </strong>{' '}
              Cada síndrome corresponde a un único patrón de como mucho {e}{' '}
              {e === 1 ? 'error' : 'errores'}, de modo que toda palabra recibida
              dista como mucho {e} {e === 1 ? 'cambio' : 'cambios'} de una única
              palabra código.
            </>
          ) : (
            <>
              <strong className="font-semibold text-known">
                Perfect code.
              </strong>{' '}
              Every syndrome corresponds to a unique pattern of at most {e}{' '}
              {e === 1 ? 'error' : 'errors'}, so every received word lies within{' '}
              {e} {e === 1 ? 'change' : 'changes'} of exactly one code word.
            </>
          )
        ) : locale === 'es' ? (
          <>
            {total - used === 1
              ? 'Sobra 1 síndrome'
              : `Sobran ${total - used} síndromes`}{' '}
            por encima del peso {e}.{' '}
            {total - used === 1 ? 'Permite' : 'Permiten'} detectar errores
            mayores sin garantizar corrección
            {fits === e ? '' : ', aunque por recuento bruto cupieran más'}.
          </>
        ) : (
          <>
            {total - used} unused{' '}
            {total - used === 1 ? 'syndrome' : 'syndromes'} beyond weight {e}.
            They detect heavier errors without guaranteeing correction
            {fits === e ? '' : ', even though the raw count allows more'}.
          </>
        )}
      </p>
    </Figure>
  )
}
