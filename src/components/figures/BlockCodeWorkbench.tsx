import { useState } from 'react'
import { BitRow, type BitTone } from '@/components/BitRow.tsx'
import {
  Choice,
  ControlRow,
  Readouts,
  StepTabs,
} from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { Figure } from '@/components/Section.tsx'
import { useStepParam } from '@/components/useStepParam.ts'
import {
  codeFromParity,
  decode,
  encode,
  fillErasures,
  guarantees,
  hammingParity,
  minimumDistance,
  type BlockCode,
} from '@/domain/block-code.ts'
import {
  flip,
  parseBits,
  showBits,
  weight,
  xor,
  type Bit,
  type BitMatrix,
} from '@/domain/gf2.ts'
import { cn } from '@/lib/cn.ts'
import { useLocale, type Locale } from '@/lib/locale-context.ts'

const STEP_COUNT = 4

const PRESETS: Record<
  string,
  { labelEn: string; labelEs: string; P: BitMatrix }
> = {
  hamming: {
    labelEn: 'Hamming (7,4)',
    labelEs: 'Hamming (7,4)',
    P: hammingParity(3),
  },
  six: {
    labelEn: 'Shortened (6,3)',
    labelEs: 'Acortado (6,3)',
    P: ['110', '101', '011'].map(parseBits),
  },
  five: {
    labelEn: '(5,2)',
    labelEs: '(5,2)',
    P: ['110', '011'].map(parseBits),
  },
}

const sameMatrix = (a: BitMatrix, b: BitMatrix) =>
  a.map(showBits).join() === b.map(showBits).join()

const toneOf =
  (k: number): ((i: number) => BitTone) =>
  (i) =>
    i < k ? 'message' : 'parity'

/** One matrix, with rows or columns that can be picked out. */
function Matrix({
  name,
  rows,
  split,
  litRows,
  litColumns,
  onToggle,
}: {
  readonly name: string
  readonly rows: BitMatrix
  /** Column where the identity block and the P block meet. */
  readonly split: number
  readonly litRows?: readonly boolean[]
  readonly litColumns?: readonly boolean[]
  readonly onToggle?: (row: number, column: number) => void
}) {
  const { t } = useLocale()
  return (
    <div className="inline-flex items-center gap-3">
      <MathText text={`$${name}=$`} className="text-[1.15rem] text-ink" />
      <div className="relative px-2.5 py-0.5 font-mono text-[0.95rem]">
        <span className="absolute inset-y-0 left-0 w-1.5 border-y-2 border-l-2 border-ink" />
        <span className="absolute inset-y-0 right-0 w-1.5 border-y-2 border-r-2 border-ink" />
        {rows.map((r, i) => (
          <div
            key={i}
            className={cn(
              'flex',
              litRows?.[i] === true && 'bg-gold-wash font-semibold text-ink',
              litRows?.[i] === false && 'text-mute',
            )}
          >
            {r.map((b, j) => {
              const look = cn(
                'flex h-9 w-7 items-center justify-center sm:w-8',
                j === split && 'ml-1 border-l border-rule-strong',
                litColumns?.[j] === true &&
                  'bg-gold-wash font-semibold text-wrong',
              )
              return onToggle === undefined || j < split ? (
                <span key={j} className={look}>
                  {b}
                </span>
              ) : (
                <button
                  key={j}
                  type="button"
                  aria-label={t(
                    `Fila ${i + 1}, columna ${j + 1} de ${name}: ${b}`,
                    `Row ${i + 1}, column ${j + 1} of ${name}: ${b}`,
                  )}
                  onClick={() => onToggle(i, j)}
                  className={cn(
                    look,
                    'cursor-pointer hover:bg-gold-wash hover:text-ink',
                  )}
                >
                  {b}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

function listPositions(bits: readonly Bit[], locale: Locale): string {
  const at = bits.flatMap((b, i) => (b === 1 ? [String(i + 1)] : []))
  return at.length <= 1
    ? at.join('')
    : `${at.slice(0, -1).join(', ')} ${locale === 'es' ? 'y' : 'and'} ${at.at(-1)}`
}

export function BlockCodeWorkbench() {
  const { locale, t } = useLocale()
  const steps =
    locale === 'es'
      ? ['Codificar', 'Comprobar', 'Corregir', 'Borrones']
      : ['Encode', 'Check', 'Correct', 'Erasures']
  const [step, setStep] = useStepParam('step', STEP_COUNT)
  const [P, setP] = useState<BitMatrix>(hammingParity(3))
  const [x, setX] = useState<readonly Bit[]>([1, 0, 1, 1])
  const [e, setE] = useState<readonly Bit[]>([0, 0, 1, 0, 0, 0, 0])
  const [lost, setLost] = useState<readonly Bit[]>([0, 1, 0, 0, 1, 0, 0])
  const code: BlockCode = codeFromParity(P)
  const { n, k, r } = code
  const d = minimumDistance(code)
  const y = encode(code, x)
  const z = xor(y, e)
  const out = decode(code, z)
  const hollow = y.map((b, i) => (lost[i] === 1 ? null : b))
  const fills = fillErasures(code, hollow)
  const g = guarantees(d)

  const choose = (id: string) => {
    const next = PRESETS[id]
    if (next === undefined) return
    const c = codeFromParity(next.P)
    setP(next.P)
    setX(Array.from({ length: c.k }, (_, i) => x[i] ?? 1))
    setE(Array.from({ length: c.n }, (_, i) => (i === 2 ? 1 : 0)))
    setLost(Array.from({ length: c.n }, (_, i) => (i === 1 || i === 4 ? 1 : 0)))
  }

  const captions = [
    t(
      `El mensaje tiene $k=${k}$ bits y la palabra código $n=${n}$ bits. El bloque izquierdo $I$ copia el mensaje y $P$ calcula $r=${r}$ bits de paridad. Cada 1 del mensaje selecciona una fila de $G$ para sumar módulo 2. Pulsa los bits del mensaje o modifica las entradas de $P$ para cambiar el código.`,
      `The message has $k=${k}$ bits and the code word has $n=${n}$ bits. The left block $I$ copies the message and $P$ computes $r=${r}$ parity bits. Each 1 in the message selects a row of $G$ to XOR. Click message bits, or edit entries of $P$ to modify the code.`,
    ),
    t(
      `Cada fila de $H=(P^{\\mathsf T}\\mid I)$ impone una comprobación de paridad par sobre un subconjunto de posiciones. Toda palabra código válida cumple $y\\,H^{\\mathsf T}=0$, y cualquier vector de ${n} bits que pase las ${r} comprobaciones es una palabra código válida.`,
      `Each row of $H=(P^{\\mathsf T}\\mid I)$ enforces an even-parity check over a subset of positions. Every valid code word satisfies $y\\,H^{\\mathsf T}=0$, and any ${n}-bit vector passing all ${r} checks is a valid code word.`,
    ),
    t(
      'Invierte bits de la palabra recibida $z=y+e$. El síndrome $s=z\\,H^{\\mathsf T}=e\\,H^{\\mathsf T}$ suma las columnas de $H$ en las posiciones erróneas, con independencia de la palabra enviada. Con un solo error, $s$ coincide con esa columna de $H$ y señala su posición siempre que todas las columnas sean distintas y no nulas.',
      'Flip bits of the received word $z=y+e$. The syndrome $s=z\\,H^{\\mathsf T}=e\\,H^{\\mathsf T}$ sums the columns of $H$ at the error positions, independent of the transmitted word. For a single error, $s$ equals that exact column of $H$, pinpointing its position when all columns are distinct and nonzero.',
    ),
    t(
      'El receptor conoce las posiciones borradas, así que resolver $y\\,H^{\\mathsf T}=0$ rellena los bits que faltan siempre que las columnas borradas de $H$ sean linealmente independientes. Pulsa posiciones para marcar o quitar borrones.',
      'Erased positions are known to the receiver, so solving $y\\,H^{\\mathsf T}=0$ fills in the missing bits whenever the erased columns of $H$ are linearly independent. Click positions to toggle erasures.',
    ),
  ]
  const decoded = showBits(out.word) === showBits(y)
  const blamed = weight(out.error)
  const left = weight(xor(out.word, y))

  return (
    <Figure label={steps[step - 1] ?? ''}>
      <StepTabs titles={steps} step={step} onStep={setStep} />
      <p className="max-w-[46rem] text-[1.1rem] leading-relaxed">
        <MathText text={captions[step - 1] ?? ''} />
      </p>
      <div className="mt-4">
        <ControlRow label={t('Código', 'Code')}>
          <Choice
            label={t('Código', 'Code')}
            value={
              Object.entries(PRESETS).find(([, c]) =>
                sameMatrix(c.P, P),
              )?.[0] ?? ''
            }
            onChange={choose}
            options={Object.entries(PRESETS).map(([value, c]) => ({
              value,
              label: locale === 'es' ? c.labelEs : c.labelEn,
            }))}
          />
        </ControlRow>
      </div>

      <div className="mt-5 grid items-center gap-x-10 gap-y-5 border-t border-rule pt-5 lg:grid-cols-[auto_1fr]">
        <Scrollable>
          {step === 1 ? (
            <Matrix
              name="G"
              rows={code.G}
              split={k}
              litRows={x.map((b) => b === 1)}
              onToggle={(i, j) => {
                setP(
                  P.map((row, a) =>
                    a === i
                      ? row.map((b, c) => (c === j - k ? flip(b) : b))
                      : row,
                  ),
                )
              }}
            />
          ) : (
            <Matrix
              name="H"
              rows={code.H}
              split={k}
              {...(step === 3 ? { litColumns: e.map((b) => b === 1) } : {})}
              {...(step === 4 ? { litColumns: lost.map((b) => b === 1) } : {})}
            />
          )}
        </Scrollable>

        <div className="min-w-0 space-y-4" aria-live="polite">
          {step <= 2 && (
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
              <div>
                <p className="mb-1.5 text-[0.95rem] text-mute">
                  <MathText text={t('Mensaje $x$', 'Message $x$')} />
                </p>
                <BitRow
                  bits={x}
                  label={t('Mensaje', 'Message')}
                  tone={() => 'message'}
                  onFlip={(i) => setX(x.map((b, j) => (i === j ? flip(b) : b)))}
                />
              </div>
              <div>
                <p className="mb-1.5 text-[0.95rem] text-mute">
                  <MathText
                    text={t('Palabra código $y=xG$', 'Code word $y=xG$')}
                  />
                </p>
                <BitRow
                  bits={y}
                  label={t('Palabra código', 'Code word')}
                  tone={toneOf(k)}
                />
              </div>
            </div>
          )}
          {step === 1 && (
            <Readouts
              items={[
                { tex: 'd_{\\min}', value: d, emphasis: true },
                { tex: 'R=k/n', value: `${k}/${n}` },
                {
                  tex: t('\\text{detecta}', '\\text{detects}'),
                  value: Math.max(0, g.detects),
                },
                {
                  tex: t('\\text{corrige}', '\\text{corrects}'),
                  value: Math.max(0, g.corrects),
                },
              ]}
            />
          )}
          {step === 2 && (
            <ul className="space-y-1.5 font-mono text-[0.95rem]">
              {code.H.map((h, i) => {
                const picked = h.flatMap((b, j) => (b === 1 ? [y[j] ?? 0] : []))
                return (
                  <li key={i} className="flex flex-wrap gap-x-4">
                    <span className="text-mute">
                      {h
                        .flatMap((b, j) => (b === 1 ? [`y${j + 1}`] : []))
                        .join('+')}
                    </span>
                    <span>
                      {picked.join('+')} ={' '}
                      <strong className="font-semibold text-known">0</strong>
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          {step === 3 && (
            <>
              <div>
                <p className="mb-1.5 text-[0.95rem] text-mute">
                  <MathText text={t('Recibida $z=y+e$', 'Received $z=y+e$')} />
                </p>
                <BitRow
                  bits={z}
                  label={t('Palabra recibida', 'Received word')}
                  tone={(i) => (e[i] === 1 ? 'error' : toneOf(k)(i))}
                  onFlip={(i) => setE(e.map((b, j) => (i === j ? flip(b) : b)))}
                />
              </div>
              <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <div>
                  <p className="mb-1.5 text-[0.95rem] text-mute">
                    <MathText
                      text={t(
                        'Síndrome $s=z\\,H^{\\mathsf T}$',
                        'Syndrome $s=z\\,H^{\\mathsf T}$',
                      )}
                    />
                  </p>
                  <BitRow
                    bits={out.syndrome}
                    label={t('Síndrome', 'Syndrome')}
                    tone={() => 'focus'}
                  />
                </div>
                <div>
                  <p className="mb-1.5 text-[0.95rem] text-mute">
                    {t('Palabra decodificada', 'Decoded word')}
                  </p>
                  <BitRow
                    bits={out.word}
                    label={t('Palabra decodificada', 'Decoded word')}
                    tone={(i) =>
                      out.word[i] !== y[i] ? 'error' : toneOf(k)(i)
                    }
                  />
                </div>
              </div>
              <p className="min-h-[3.2em] max-w-[30rem] leading-snug">
                {weight(e) === 0
                  ? t(
                      'Sin errores, el síndrome es nulo.',
                      'No errors, syndrome is zero.',
                    )
                  : out.kind === 'none'
                    ? t(
                        'El vector de error es una palabra código no nula, así que el síndrome es nulo y el error pasa inadvertido.',
                        'The error vector is a nonzero code word, so the syndrome is zero and the error goes undetected.',
                      )
                    : out.kind === 'tie'
                      ? t(
                          `${out.candidates.length} patrones de ${blamed} ${blamed === 1 ? 'error' : 'errores'} comparten este síndrome y empatan.`,
                          `${out.candidates.length} patterns of ${blamed} ${blamed === 1 ? 'error' : 'errors'} share this syndrome, leaving a tie.`,
                        )
                      : blamed > 1
                        ? t(
                            `Ninguna columna suelta coincide. La suma mínima de columnas usa las posiciones ${listPositions(out.error, 'es')}, así que el decodificador las invierte. ${decoded ? 'La palabra queda recuperada.' : `Quedan ${left} bits erróneos.`}`,
                            `No single column matches. The shortest column sum uses positions ${listPositions(out.error, 'en')}, so the decoder flips them. ${decoded ? 'The word is restored.' : `${left} bits remain wrong.`}`,
                          )
                        : decoded
                          ? t(
                              `El síndrome coincide con la columna ${listPositions(out.error, 'es')}. Invertir ese bit recupera la palabra código.`,
                              `Syndrome matches column ${listPositions(out.error, 'en')}. Flipping that bit restores the code word.`,
                            )
                          : t(
                              `El síndrome coincide con la columna ${listPositions(out.error, 'es')}, así que el decodificador invierte ese bit (que era ${e[out.error.indexOf(1)] === 1 ? 'un error' : 'correcto'}), dejando ${left} ${left === 1 ? 'bit erróneo' : 'bits erróneos'}.`,
                              `Syndrome matches column ${listPositions(out.error, 'en')}, so the decoder flips that bit (which was ${e[out.error.indexOf(1)] === 1 ? 'an error' : 'correct'}), leaving ${left} ${left === 1 ? 'bit' : 'bits'} wrong.`,
                            )}
              </p>
            </>
          )}
          {step === 4 && (
            <>
              <div>
                <p className="mb-1.5 text-[0.95rem] text-mute">
                  {t('Recibida con borrones', 'Received with erasures')}
                </p>
                <BitRow
                  bits={hollow}
                  label={t('Palabra recibida', 'Received word')}
                  tone={(i) => (lost[i] === 1 ? 'erased' : toneOf(k)(i))}
                  onFlip={(i) =>
                    setLost(lost.map((b, j) => (i === j ? flip(b) : b)))
                  }
                />
              </div>
              <div>
                <p className="mb-1.5 text-[0.95rem] text-mute">
                  {t('Palabras código compatibles', 'Matching code words')}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                  {fills.slice(0, 4).map((w) => (
                    <BitRow
                      key={showBits(w)}
                      small
                      bits={w}
                      label={t('Candidata', 'Candidate')}
                      tone={(i) => (lost[i] === 1 ? 'focus' : 'faint')}
                    />
                  ))}
                </div>
              </div>
              <p className="min-h-[3.2em] max-w-[30rem] leading-snug">
                {weight(lost) === 0
                  ? t('Sin borrones.', 'No erasures.')
                  : fills.length === 1
                    ? t(
                        `Solución única para ${weight(lost)} ${weight(lost) === 1 ? 'borrón' : 'borrones'}${weight(lost) > g.erasures ? `, por encima de los ${g.erasures} garantizados` : ''}.`,
                        `Unique solution for ${weight(lost)} ${weight(lost) === 1 ? 'erasure' : 'erasures'}${weight(lost) > g.erasures ? `, beyond the ${g.erasures} guaranteed` : ''}.`,
                      )
                    : t(
                        `Coinciden ${fills.length} palabras código${fills.length > 4 ? ' (se muestran las cuatro primeras)' : ''}. Las columnas borradas de H son linealmente dependientes, así que las ecuaciones de paridad no bastan para determinarlas.`,
                        `${fills.length} code words match${fills.length > 4 ? ' (first four shown)' : ''}. The erased columns of H are linearly dependent, so the parity checks cannot resolve them.`,
                      )}
              </p>
            </>
          )}
        </div>
      </div>
    </Figure>
  )
}
