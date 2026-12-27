import { Choice, ControlRow, Readouts } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Figure } from '@/components/Section.tsx'
import { useLessonParams } from '@/components/useStepParam.ts'
import { ambiguity, kraft, prefixConflict } from '@/domain/prefix.ts'
import { cn } from '@/lib/cn.ts'

const DEPTH: Record<string, number> = { '2': 4, '3': 2 }

const EXAMPLES = [
  { value: '0.10.110.111', label: 'Complete' },
  { value: '00.01.10', label: 'Room left' },
  { value: '0.01.011.0111', label: 'Must wait' },
  { value: '0.10.011.100', label: 'Ambiguous' },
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

  /** The shortest word that still fits, from what the budget has left. */
  const left = sum.den - sum.num
  const fits =
    left > 0
      ? Math.max(
          1,
          Math.ceil(Math.log(sum.den / left) / Math.log(arity) - 1e-9),
        )
      : null

  return (
    <Figure label="Code words on a tree of prefixes">
      <div className="mb-5 space-y-3">
        <ControlRow label="Digits">
          <Choice
            label="Digits"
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
          <ControlRow label="Code">
            <Choice
              label="Example code"
              value={words.join('.')}
              onChange={(code) => setParams({ code })}
              options={EXAMPLES.map((e) => ({
                ...e,
                value: e.value.split('.').sort().join('.'),
              }))}
            />
          </ControlRow>
        )}
      </div>

      <div role="group" aria-label="Prefix tree, one row per word length">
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
                    aria-label={`Word ${word}${chosen ? ', in the code' : under === undefined ? '' : `, blocked by ${under}`}`}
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
            { tex: '\\text{words}', value: words.length },
          ]}
        />
        <div aria-live="polite" className="max-w-[34rem] leading-snug">
          {words.length === 0 ? (
            <p>Tap a node to make it a code word.</p>
          ) : clash === null ? (
            <>
              <p className="folio text-known">Instantaneous</p>
              <p className="mt-1">
                {fits === null ? (
                  'The words cover the whole width. Adding any other word would put one below another.'
                ) : (
                  <MathText
                    text={`There is room for more. The next word can have length ${fits}${fits > depth ? ', one row below this tree' : ''}.`}
                  />
                )}
              </p>
            </>
          ) : twice === null ? (
            <>
              <p className="folio text-gold-ink">Uniquely decodable</p>
              <p className="mt-1">
                After <Word>{clash[0]}</Word> the receiver has to look ahead,
                because <Word>{clash[1]}</Word> starts the same way. Every
                string still splits in only one way.
              </p>
            </>
          ) : (
            <>
              <p className="folio text-wrong">Ambiguous</p>
              <p className="mt-1">
                <Word>{twice.text}</Word> can be read as{' '}
                {twice.parses.map((parse, i) => (
                  <span key={i}>
                    {i === 1 && ' or as '}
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
    </Figure>
  )
}

function Word({ children }: { readonly children: string }) {
  return (
    <span className="whitespace-nowrap border-b border-rule-strong font-mono text-[0.95em] text-ink">
      {children}
    </span>
  )
}
