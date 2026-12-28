import { Choice, ControlRow, Readouts } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useLessonParams } from '@/components/useStepParam.ts'
import {
  ambiguity,
  kraft,
  prefixConflict,
  shortestFree,
  suffixSets,
} from '@/domain/prefix.ts'
import { cn } from '@/lib/cn.ts'
import { useLocale } from '@/lib/locale-context.ts'

const DEPTH: Record<string, number> = { '2': 4, '3': 2 }

const EXAMPLES = [
  { value: '0.10.110.111', labelEn: 'Complete', labelEs: 'Completo' },
  { value: '00.01.10', labelEn: 'Incomplete', labelEs: 'Incompleto' },
  { value: '0.01.011.0111', labelEn: 'Delayed', labelEs: 'Con retardo' },
  { value: '0.01.11', labelEn: 'Suffix-free', labelEs: 'Sin sufijos' },
  { value: '0.10.011.100', labelEn: 'Ambiguous', labelEs: 'Ambiguo' },
]

/** Words from the URL, kept only when they are nodes of the tree shown. */
function parseWords(text: string, arity: number, depth: number): string[] {
  const valid = text
    .split('.')
    .filter(
      (w) =>
        w.length > 0 &&
        w.length <= depth &&
        [...w].every((c) => c >= '0' && c < String(arity)),
    )
  return [...new Set(valid)].sort()
}

export function CodeTree() {
  const { locale, t } = useLocale()
  const [params, setParams] = useLessonParams({
    code: '0.10.110.111',
    d: '2',
  })
  const arity = params.d === '3' ? 3 : 2
  const depth = DEPTH[String(arity)] ?? 4
  const words = parseWords(params.code, arity, depth)
  const sum = kraft(
    words.map((w) => w.length),
    arity,
  )
  const clash = prefixConflict(words)
  const twice = clash === null ? null : ambiguity(words)

  const toggle = (word: string) =>
    setParams({
      code: (words.includes(word)
        ? words.filter((w) => w !== word)
        : [...words, word]
      )
        .sort()
        .join('.'),
    })

  const free = shortestFree(words, arity)

  return (
    <Figure
      label={t(
        'Palabras código en un árbol de prefijos',
        'Code words on a tree of prefixes',
      )}
    >
      <div className="mb-5 space-y-3">
        <ControlRow label={t('Dígitos', 'Digits')}>
          <Choice
            label={t('Dígitos', 'Digits')}
            value={arity}
            onChange={(d) =>
              setParams({
                d: String(d),
                code: d === 3 ? '0.1.20.21' : '0.10.110.111',
              })
            }
            options={[
              { value: 2, label: '0, 1' },
              { value: 3, label: '0, 1, 2' },
            ]}
          />
        </ControlRow>
        {arity === 2 && (
          <ControlRow label={t('Código', 'Code')}>
            <Choice
              label={t('Código de ejemplo', 'Example code')}
              value={words.join('.')}
              onChange={(code) => setParams({ code })}
              options={EXAMPLES.map((e) => ({
                label: locale === 'es' ? e.labelEs : e.labelEn,
                value: e.value.split('.').sort().join('.'),
              }))}
            />
          </ControlRow>
        )}
      </div>

      <div
        role="group"
        aria-label={t(
          'Árbol de prefijos, una fila por cada longitud de palabra',
          'Prefix tree, one row per word length',
        )}
      >
        {Array.from({ length: depth }, (_, level) => {
          const length = level + 1
          const count = arity ** length
          return (
            <div
              key={level}
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: count }, (_, i) => {
                const word = i.toString(arity).padStart(length, '0')
                const chosen = words.includes(word)
                const under = words.find(
                  (w) => w !== word && word.startsWith(w),
                )
                const above = words.some(
                  (w) => w !== word && w.startsWith(word),
                )
                const conflict = chosen && (under !== undefined || above)
                return (
                  <button
                    key={word}
                    type="button"
                    aria-pressed={chosen}
                    aria-label={t(
                      `Palabra ${word}${chosen ? ', en el código' : under === undefined ? '' : `, bloqueada por ${under}`}`,
                      `Word ${word}${chosen ? ', in the code' : under === undefined ? '' : `, blocked by ${under}`}`,
                    )}
                    onClick={() => toggle(word)}
                    className={cn(
                      'h-11 min-w-0 cursor-pointer border-b border-r border-rule font-mono text-[0.82rem] transition-colors first:border-l hover:outline-2 hover:-outline-offset-2 hover:outline-ink',
                      level === 0 && 'border-t',
                      conflict
                        ? 'bg-wrong font-semibold text-paper'
                        : chosen
                          ? 'bg-ink font-semibold text-paper'
                          : under !== undefined
                            ? 'bg-gold-bar text-text'
                            : 'bg-paper text-mute',
                    )}
                  >
                    {chosen && count <= 9 ? word : word.at(-1)}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>

      <div className="mt-5 grid gap-x-10 gap-y-4 border-t border-rule pt-4 md:grid-cols-[auto_1fr]">
        <Readouts
          items={[
            {
              tex: `\\sum ${arity}^{-l_i}`,
              value:
                sum.num % sum.den === 0
                  ? sum.num / sum.den
                  : `${sum.num}/${sum.den}`,
              emphasis: sum.value <= 1,
            },
            {
              tex: t('\\text{palabras}', '\\text{words}'),
              value: words.length,
            },
          ]}
        />
        <div aria-live="polite" className="max-w-[34rem] leading-snug">
          {words.length === 0 ? (
            <p>
              {t(
                'Pulsa un nodo para añadir una palabra código.',
                'Select a node to add a code word.',
              )}
            </p>
          ) : clash === null ? (
            <>
              <p className="folio text-known">
                {t('Instantáneo', 'Instantaneous')}
              </p>
              <p className="mt-1">
                {free === null ? (
                  t(
                    'El árbol está completo. Cualquier palabra nueva chocaría con un prefijo ya elegido.',
                    'The tree is full. Any new word would clash with an existing prefix.',
                  )
                ) : locale === 'es' ? (
                  <>
                    Queda hueco para más palabras. El nodo libre más corto es{' '}
                    <Word>{free}</Word> (longitud {free.length}).
                  </>
                ) : (
                  <>
                    Room remains for more words. Shortest free node is{' '}
                    <Word>{free}</Word> (length {free.length}).
                  </>
                )}
              </p>
            </>
          ) : twice === null ? (
            <>
              <p className="folio text-gold-ink">
                {t('De decodificación única', 'Uniquely decodable')}
              </p>
              <p className="mt-1">
                {locale === 'es' ? (
                  <>
                    <Word>{clash[0]}</Word> es prefijo de{' '}
                    <Word>{clash[1]}</Word>, así que el decodificador debe leer
                    más adelante, pero cada secuencia codificada sigue teniendo
                    una sola lectura.
                  </>
                ) : (
                  <>
                    <Word>{clash[0]}</Word> is a prefix of{' '}
                    <Word>{clash[1]}</Word>, so the decoder must look ahead, yet
                    every encoded string still has a single reading.
                  </>
                )}
              </p>
            </>
          ) : (
            <>
              <p className="folio text-wrong">{t('Ambiguo', 'Ambiguous')}</p>
              <p className="mt-1">
                <Word>{twice.text}</Word> {t('se puede leer como', 'parses as')}{' '}
                {twice.parses.map((parse, i) => (
                  <span key={i}>
                    {i === 1 && t(' o ', ' or ')}
                    {parse.map((w, j) => (
                      <span key={j}>
                        {j > 0 && ' '}
                        <Word>{w}</Word>
                      </span>
                    ))}
                  </span>
                ))}
                .
              </p>
            </>
          )}
        </div>
      </div>
      {clash !== null && <Suffixes words={words} />}
    </Figure>
  )
}

/** The suffix test, one line per set. */
function Suffixes({ words }: { readonly words: readonly string[] }) {
  const { locale, t } = useLocale()
  const sets = suffixSets(words)
  const last = sets.at(-1) ?? []
  const hit = last.find((w) => words.includes(w))
  return (
    <div className="mt-5 border-t border-rule pt-4">
      <p className="folio">{t('Test de sufijos', 'Suffix test')}</p>
      <ol className="mt-1.5 space-y-0.5 font-mono text-[0.95rem]">
        {sets.map((set, i) => (
          <li key={i} className="flex gap-x-3">
            <MathText text={`$S_{${i + 1}}$`} className="w-7 text-mute" />
            <span className="min-w-0 break-words">
              {set.length === 0
                ? '∅'
                : set.map((w, j) => (
                    <span key={w}>
                      {j > 0 && ', '}
                      <span
                        className={cn(
                          words.includes(w) && 'font-semibold text-wrong',
                        )}
                      >
                        {w}
                      </span>
                    </span>
                  ))}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-1.5 max-w-[42rem] leading-snug">
        {hit !== undefined ? (
          locale === 'es' ? (
            <>
              <Word>{hit}</Word> es una palabra código, así que existe alguna
              secuencia con dos decodificaciones.
            </>
          ) : (
            <>
              <Word>{hit}</Word> is a code word, so some string has two parses.
            </>
          )
        ) : last.length === 0 ? (
          t(
            'El conjunto de sufijos queda vacío, así que el código es de decodificación única.',
            'The suffix set is empty, so the code is uniquely decodable.',
          )
        ) : (
          t(
            'Un conjunto de sufijos se repite sin alcanzar ninguna palabra código, así que el código es de decodificación única.',
            'A suffix set repeats without hitting any code word, so the code is uniquely decodable.',
          )
        )}
      </p>
    </div>
  )
}

function Word({ children }: { readonly children: string }) {
  return (
    <span className="whitespace-nowrap border-b border-rule-strong font-mono text-[0.95em] text-ink">
      {children}
    </span>
  )
}
