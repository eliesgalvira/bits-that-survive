import { useState } from 'react'
import { Choice, ControlRow, StepButtons } from '@/components/controls.tsx'
import { Figure } from '@/components/Section.tsx'
import { clampStep, useLessonParams } from '@/components/useStepParam.ts'
import { lz77Encode, lz78Encode } from '@/domain/lempel-ziv.ts'
import { cn } from '@/lib/cn.ts'
import { useLocale } from '@/lib/locale-context.ts'

const TEXTS = ['ABABCABABCABB', 'AAAAAAAB', 'BANANABANDANA']
const LIMIT = 26

export function LzTape() {
  const { t } = useLocale()
  const [params, setParams] = useLessonParams({
    lz: '77',
    text: TEXTS[0] ?? '',
    token: '3',
  })
  const text = params.text
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, LIMIT)
  const [draft, setDraft] = useState(text)
  const lz77 = params.lz !== '78'
  const tokens77 = lz77Encode(text)
  const tokens78 = lz78Encode(text)
  const total = Math.max(1, lz77 ? tokens77.length : tokens78.length)
  const step = clampStep(params.token, total)
  const t77 = tokens77[step - 1]
  const t78 = tokens78[step - 1]
  const at = (lz77 ? t77?.at : t78?.at) ?? 0
  const copied = lz77 ? (t77?.length ?? 0) : (t78?.phrase.length ?? 1) - 1
  const source = lz77 && t77 !== undefined && copied > 0 ? at - t77.offset : -1

  const change = (value: string) => {
    setDraft(value)
    setParams({ text: value, token: '1' })
  }

  return (
    <Figure
      label={t(
        'Codificación de Lempel-Ziv, elemento a elemento',
        'Lempel-Ziv coding, one token at a time',
      )}
    >
      <div className="space-y-3">
        <ControlRow label={t('Método', 'Method')}>
          <Choice
            label={t('Método', 'Method')}
            value={lz77 ? '77' : '78'}
            onChange={(lz) => setParams({ lz, token: '1' })}
            options={[
              { value: '77', label: 'LZ77' },
              { value: '78', label: 'LZ78' },
            ]}
          />
        </ControlRow>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label htmlFor="lz-text" className="text-[0.95rem] text-mute">
            {t('Texto', 'Text')}
          </label>
          <input
            id="lz-text"
            value={draft}
            maxLength={LIMIT}
            spellCheck={false}
            autoComplete="off"
            onChange={(e) =>
              change(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))
            }
            className="min-h-10 w-full max-w-[19rem] rounded-sm border border-rule-strong bg-paper px-3 font-mono tracking-wide text-ink"
          />
          <Choice
            label={t('Texto de ejemplo', 'Example text')}
            value={text}
            onChange={change}
            options={TEXTS.map((s) => ({ value: s, label: s }))}
          />
        </div>
      </div>

      {text !== '' && (
        <>
          <div
            className="mt-6 flex flex-wrap gap-x-0.5 gap-y-3"
            role="img"
            aria-label={t(
              `Texto ${text}. El elemento ${step} empieza en la posición ${at + 1}, copia ${copied} y añade ${text[at + copied] ?? ''}`,
              `Text ${text}. Token ${step} starts at position ${at + 1}, copies ${copied} and adds ${text[at + copied] ?? ''}`,
            )}
          >
            {[...text].map((c, i) => {
              const copying = i >= at && i < at + copied
              const literal = i === at + copied
              const reused = source >= 0 && i >= source && i < source + copied
              return (
                <span key={i} aria-hidden className="w-7 text-center">
                  <span
                    className={cn(
                      'flex h-10 items-center justify-center border font-mono text-base',
                      copying
                        ? 'border-gold bg-gold-wash text-ink'
                        : literal
                          ? 'border-focus bg-paper font-semibold text-focus'
                          : i < at
                            ? 'border-rule-strong bg-paper text-text'
                            : 'border-dashed border-rule text-mute',
                    )}
                  >
                    {c}
                  </span>
                  <span
                    className={cn(
                      'mt-1 block h-1',
                      reused ? 'bg-known' : 'bg-transparent',
                    )}
                  />
                  <span className="font-mono text-[0.68rem] text-mute">
                    {i + 1}
                  </span>
                </span>
              )
            })}
          </div>

          <div
            className="mt-4 grid gap-x-10 gap-y-5 border-t border-rule pt-4 md:grid-cols-[1.2fr_1fr]"
            aria-live="polite"
          >
            <div>
              <p className="font-mono text-[1.4rem] text-ink">
                {lz77
                  ? `(${t77?.offset ?? 0},${t77?.length ?? 0})${t77?.next ?? ''}`
                  : `(${t78?.index ?? 0},${t78?.next ?? ''})`}
              </p>
              <p className="mt-1 max-w-[26rem] leading-snug">
                {lz77
                  ? copied === 0
                    ? text.slice(0, at).includes(text[at] ?? '')
                      ? t(
                          `${text[at] ?? ''} es el último símbolo, así que se emite como literal.`,
                          `${text[at] ?? ''} is the last symbol, so emit it as a literal.`,
                        )
                      : t(
                          `${text[at] ?? ''} aún no ha aparecido, así que se emite como literal.`,
                          `${text[at] ?? ''} has not appeared yet, so emit it as a literal.`,
                        )
                    : t(
                        `Retrocede ${t77?.offset ?? 0}, copia ${copied} y añade ${t77?.next ?? ''}.${source + copied > at ? ' La copia sobrepasa su punto de partida y repite caracteres recién escritos.' : ''}`,
                        `Step back ${t77?.offset ?? 0}, copy ${copied}, then append ${t77?.next ?? ''}.${source + copied > at ? ' The copy extends past its start and repeats characters it just wrote.' : ''}`,
                      )
                  : t(
                      `${
                        copied === 0
                          ? t78?.fresh === false
                            ? 'Solo queda el último símbolo, así que se toma la entrada vacía 0'
                            : 'Ninguna entrada del diccionario empieza aquí, así que se toma la entrada vacía 0'
                          : `La entrada ${t78?.index ?? 0} (${t78?.phrase.slice(0, -1) ?? ''}) es la coincidencia más larga que deja un símbolo por añadir`
                      }, se añade ${t78?.next ?? ''}${
                        t78?.fresh === false
                          ? `. ${t78.phrase} ya es la entrada ${t78.entry}.`
                          : ` y se guarda ${t78?.phrase ?? ''} como entrada ${t78?.entry ?? 0}.`
                      }`,
                      `${
                        copied === 0
                          ? t78?.fresh === false
                            ? 'Only the last symbol remains, so reference empty entry 0'
                            : 'No dictionary entry starts here, so reference empty entry 0'
                          : `Entry ${t78?.index ?? 0} (${t78?.phrase.slice(0, -1) ?? ''}) is the longest match that leaves one symbol to append`
                      }, append ${t78?.next ?? ''}${
                        t78?.fresh === false
                          ? `. ${t78.phrase} is already entry ${t78.entry}.`
                          : `, and store ${t78?.phrase ?? ''} as entry ${t78?.entry ?? 0}.`
                      }`,
                    )}
              </p>
              <StepButtons
                className="mt-4"
                step={step}
                total={total}
                onStep={(n) => setParams({ token: String(n) })}
                next={t('Siguiente elemento', 'Next token')}
              />
            </div>
            {lz77 ? (
              <ol className="flex flex-wrap content-start gap-x-4 gap-y-1.5 font-mono text-[0.95rem]">
                {tokens77.slice(0, step).map((tok, i) => (
                  <li
                    key={i}
                    className={i === step - 1 ? 'font-semibold text-focus' : ''}
                  >
                    ({tok.offset},{tok.length}){tok.next}
                  </li>
                ))}
              </ol>
            ) : (
              <table className="w-full self-start font-mono text-[0.92rem]">
                <thead>
                  <tr className="text-left text-mute">
                    <th className="pb-1 font-normal">
                      {t('entrada', 'entry')}
                    </th>
                    <th className="pb-1 font-normal">{t('frase', 'phrase')}</th>
                    <th className="pb-1 text-right font-normal">
                      {t('par', 'token')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tokens78.slice(0, step).map((tok, i) => (
                    <tr
                      key={i}
                      className={cn(
                        'border-t border-rule',
                        i === step - 1 && 'font-semibold text-focus',
                      )}
                    >
                      <td className="py-1">
                        {tok.fresh ? tok.entry : t('ninguna', 'none')}
                      </td>
                      <td className="py-1">{tok.phrase}</td>
                      <td className="py-1 text-right">
                        ({tok.index},{tok.next})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </Figure>
  )
}
