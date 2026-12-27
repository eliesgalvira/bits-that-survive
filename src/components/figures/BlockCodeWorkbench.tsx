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

const STEPS = ['Encode', 'Check', 'Correct', 'Erasures']

const PRESETS: Record<string, { label: string; P: BitMatrix }> = {
  hamming: { label: 'Hamming (7,4)', P: hammingParity(3) },
  six: { label: 'Shortened (6,3)', P: ['110', '101', '011'].map(parseBits) },
  five: { label: '(5,2)', P: ['110', '011'].map(parseBits) },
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
                  aria-label={`Row ${i + 1}, column ${j + 1} of ${name}: ${b}`}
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

function listPositions(bits: readonly Bit[]): string {
  const at = bits.flatMap((b, i) => (b === 1 ? [String(i + 1)] : []))
  return at.length <= 1
    ? at.join('')
    : `${at.slice(0, -1).join(', ')} and ${at.at(-1)}`
}

export function BlockCodeWorkbench() {
  const [step, setStep] = useStepParam('step', STEPS.length)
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
    `The message has $k=${k}$ bits and the word $n=${n}$. The left block of $G$ copies the message, and the right block $P$ adds $r=${r}$ parity bits. Each 1 in the message selects a row, and the selected rows are added modulo 2. Tap the message, or tap an entry of $P$ to design another code.`,
    `Each row of $H=(P^{\\mathsf T}\\mid I)$ is a question about parity: is the sum of these positions even? A code word answers yes to all ${r}, so $y\\,H^{\\mathsf T}=0$. In the other direction, any ${n} bits that pass all ${r} checks form a code word.`,
    'Flip bits of the word on its way to the receiver. The syndrome collects the checks that fail. It is the sum of the columns of $H$ where the errors fell, whatever word was sent. For one error it is a copy of that column. That gives the position away when the columns are all different and none is zero.',
    'An erased bit is one the receiver could not decide. Its position is known, so no search is needed. Choose the missing bits that make every check come out even. Tap positions to erase them.',
  ]
  const decoded = showBits(out.word) === showBits(y)
  const blamed = weight(out.error)
  const left = weight(xor(out.word, y))

  return (
    <Figure label={STEPS[step - 1] ?? ''}>
      <StepTabs titles={STEPS} step={step} onStep={setStep} />
      <p className="max-w-[46rem] text-[1.1rem] leading-relaxed">
        <MathText text={captions[step - 1] ?? ''} />
      </p>
      <div className="mt-4">
        <ControlRow label="Code">
          <Choice
            label="Code"
            value={
              Object.entries(PRESETS).find(([, c]) =>
                sameMatrix(c.P, P),
              )?.[0] ?? ''
            }
            onChange={choose}
            options={Object.entries(PRESETS).map(([value, c]) => ({
              value,
              label: c.label,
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
                  <MathText text="Message $x$" />
                </p>
                <BitRow
                  bits={x}
                  label="Message"
                  tone={() => 'message'}
                  onFlip={(i) => setX(x.map((b, j) => (i === j ? flip(b) : b)))}
                />
              </div>
              <div>
                <p className="mb-1.5 text-[0.95rem] text-mute">
                  <MathText text="Code word $y=xG$" />
                </p>
                <BitRow bits={y} label="Code word" tone={toneOf(k)} />
              </div>
            </div>
          )}
          {step === 1 && (
            <Readouts
              items={[
                { tex: 'd_{\\min}', value: d, emphasis: true },
                { tex: 'R=k/n', value: `${k}/${n}` },
                { tex: '\\text{detects}', value: Math.max(0, g.detects) },
                { tex: '\\text{corrects}', value: Math.max(0, g.corrects) },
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
                  <MathText text="Received $z=y+e$" />
                </p>
                <BitRow
                  bits={z}
                  label="Received word"
                  tone={(i) => (e[i] === 1 ? 'error' : toneOf(k)(i))}
                  onFlip={(i) => setE(e.map((b, j) => (i === j ? flip(b) : b)))}
                />
              </div>
              <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <div>
                  <p className="mb-1.5 text-[0.95rem] text-mute">
                    <MathText text="Syndrome $s=z\,H^{\mathsf T}$" />
                  </p>
                  <BitRow
                    bits={out.syndrome}
                    label="Syndrome"
                    tone={() => 'focus'}
                  />
                </div>
                <div>
                  <p className="mb-1.5 text-[0.95rem] text-mute">
                    Decoder writes
                  </p>
                  <BitRow
                    bits={out.word}
                    label="Decoded word"
                    tone={(i) =>
                      out.word[i] !== y[i] ? 'error' : toneOf(k)(i)
                    }
                  />
                </div>
              </div>
              <p className="min-h-[3.2em] max-w-[30rem] leading-snug">
                {weight(e) === 0
                  ? 'No errors. The syndrome is zero.'
                  : out.kind === 'none'
                    ? 'The errors turned the word into another code word. Every check passes and nobody notices.'
                    : out.kind === 'tie'
                      ? `${out.candidates.length} patterns of ${blamed} ${blamed === 1 ? 'error' : 'errors'} share this syndrome. The decoder has to guess.`
                      : blamed > 1
                        ? `No column matches. The syndrome is the sum of columns ${listPositions(out.error)}, the shortest sum there is, so the decoder flips those bits. ${decoded ? 'That restores the word.' : `${left} bits are now wrong.`}`
                        : decoded
                          ? `The syndrome is column ${listPositions(out.error)}. Flipping that bit restores the word.`
                          : `The syndrome matches column ${listPositions(out.error)}, so the decoder flips that bit. It was ${e[out.error.indexOf(1)] === 1 ? 'one of the errors' : 'correct'}, and ${left} ${left === 1 ? 'bit is' : 'bits are'} now wrong.`}
              </p>
            </>
          )}
          {step === 4 && (
            <>
              <div>
                <p className="mb-1.5 text-[0.95rem] text-mute">
                  Received with erasures
                </p>
                <BitRow
                  bits={hollow}
                  label="Received word"
                  tone={(i) => (lost[i] === 1 ? 'erased' : toneOf(k)(i))}
                  onFlip={(i) =>
                    setLost(lost.map((b, j) => (i === j ? flip(b) : b)))
                  }
                />
              </div>
              <div>
                <p className="mb-1.5 text-[0.95rem] text-mute">
                  Code words that agree with the rest
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                  {fills.slice(0, 4).map((w) => (
                    <BitRow
                      key={showBits(w)}
                      small
                      bits={w}
                      label="Candidate"
                      tone={(i) => (lost[i] === 1 ? 'focus' : 'faint')}
                    />
                  ))}
                </div>
              </div>
              <p className="min-h-[3.2em] max-w-[30rem] leading-snug">
                {weight(lost) === 0
                  ? 'Nothing is missing.'
                  : fills.length === 1
                    ? `One solution. ${weight(lost)} ${weight(lost) === 1 ? 'erasure is' : 'erasures are'} filled in${weight(lost) > g.erasures ? `, more than the ${g.erasures} this code guarantees` : ''}.`
                    : `${fills.length} code words fit${fills.length > 4 ? ', four of them shown' : ''}. The columns of H under the erasures are dependent, so the checks cannot decide.`}
              </p>
            </>
          )}
        </div>
      </div>
    </Figure>
  )
}
