import { useState } from 'react'
import { BitRow } from '@/components/BitRow.tsx'
import { StepButtons } from '@/components/controls.tsx'
import { TrellisDiagram } from '@/components/figures/TrellisDiagram.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { Figure } from '@/components/Section.tsx'
import { useStepParam } from '@/components/useStepParam.ts'
import { useWidth } from '@/components/useWidth.ts'
import {
  convolutional,
  run,
  stateName,
  viterbi,
  type ViterbiArrival,
} from '@/domain/convolutional.ts'
import {
  distance,
  flip,
  showBits,
  weight,
  xor,
  zeros,
  type Bit,
} from '@/domain/gf2.ts'
import { cn } from '@/lib/cn.ts'

const CODE = convolutional('111', '101')
const LENGTH = 5
const GROUPS = LENGTH + CODE.m
const reversed = (s: number) => (s >> 1) | ((s & 1) << 1)
const chunk = (bits: readonly Bit[], t: number) => bits.slice(2 * t, 2 * t + 2)

export function ViterbiWalk() {
  const [ref, width] = useWidth<HTMLDivElement>(806)
  const [x, setX] = useState<readonly Bit[]>([1, 0, 1, 1, 0])
  const [e, setE] = useState<readonly Bit[]>(
    zeros(2 * GROUPS).map((b, i) => (i === 2 || i === 7 ? 1 : b)),
  )
  const [step, setStep] = useStepParam('stage', GROUPS + 1)
  const sent = run(CODE, x).map((t) => t.output)
  const received = sent.map((o, t) => xor(o, chunk(e, t)))
  const result = viterbi(CODE, received)
  const traced = step === GROUPS + 1
  const stage = Math.min(step, GROUPS)
  // From top to bottom of the trellis.
  const rows = (result.stages[stage] ?? [])
    .map((node, s) => ({ node, s }))
    .sort((a, b) => reversed(a.s) - reversed(b.s))
  const errors = weight(e)
  const trellisWidth = Math.max(width, 680)
  const decoded = result.input.slice(0, LENGTH)
  const wrong = distance(decoded, x)
  const cost = (a: ViterbiArrival) =>
    distance(a.output, received[stage - 1] ?? [])

  return (
    <Figure label="Viterbi decoding on a trellis">
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        <div>
          <p className="mb-1.5 text-[0.95rem] text-mute">Message</p>
          <BitRow
            bits={x}
            label="Message"
            tone={() => 'message'}
            onFlip={(i) => setX(x.map((b, j) => (i === j ? flip(b) : b)))}
          />
        </div>
        <p className="font-mono text-[0.95rem] leading-10 text-mute">
          sent {sent.map(showBits).join(' ')}
        </p>
        <button
          type="button"
          onClick={() => setE(zeros(2 * GROUPS))}
          disabled={errors === 0}
          className="min-h-10 cursor-pointer rounded-sm border border-rule-strong bg-sheet px-3 text-[0.95rem] enabled:hover:border-ink disabled:cursor-default disabled:opacity-40"
        >
          Clear errors
        </button>
      </div>
      <div ref={ref} className="mt-4 min-w-0">
        <Scrollable focusX={(stage - 0.5) * (trellisWidth / GROUPS)}>
          <TrellisDiagram
            code={CODE}
            received={received}
            sent={sent}
            result={result}
            stage={stage}
            traced={traced}
            width={trellisWidth}
            onFlip={(t, i) =>
              setE(e.map((b, j) => (j === 2 * t + i ? flip(b) : b)))
            }
          />
        </Scrollable>
      </div>

      <div
        className="mt-4 min-h-[10.5rem] border-t border-rule pt-4"
        aria-live="polite"
      >
        {traced ? (
          <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
            <div>
              <p className="mb-1.5 text-[0.95rem] text-mute">Decoded</p>
              <BitRow
                bits={decoded}
                label="Decoded message"
                tone={(i) => (decoded[i] === x[i] ? 'message' : 'error')}
              />
            </div>
            <p className="max-w-[32rem] flex-1 basis-72">
              {`Start at the last 00 and follow the kept branches back. This path differs from the received bits in ${result.metric} ${result.metric === 1 ? 'place' : 'places'}, and no other path is closer. `}
              {wrong === 0
                ? 'It is the path that was sent.'
                : `${wrong} ${wrong === 1 ? 'bit of the message is' : 'bits of the message are'} wrong. ${errors === result.metric ? 'The path that was sent is just as close, and the tie went to this one.' : `The path that was sent is at distance ${errors}, because the errors moved the received bits nearer to this one.`}`}
            </p>
          </div>
        ) : (
          <>
            <p className="max-w-[44rem]">
              The channel delivered {showBits(received[stage - 1] ?? [])}. Each
              branch adds the number of bits in which its label differs from it.
              {stage <= CODE.m
                ? ' So far only one branch reaches each state.'
                : ' Where two branches meet, keep the smaller total.'}
            </p>
            <ul className="mt-3 grid gap-x-8 gap-y-1.5 font-mono text-[0.95rem] sm:grid-cols-2">
              {rows.map(({ node, s }) =>
                node.arrivals.length === 0 ? null : (
                  <li key={s} className="flex flex-wrap gap-x-4">
                    <span className="text-mute">{stateName(CODE, s)}</span>
                    {node.arrivals.map((a, rank) => (
                      <span
                        key={a.from}
                        className={cn(
                          rank === 0
                            ? 'font-semibold text-ink'
                            : 'text-mute line-through decoration-1',
                        )}
                      >
                        from {stateName(CODE, a.from)} {a.metric - cost(a)}+
                        {cost(a)}={a.metric}
                      </span>
                    ))}
                    {node.arrivals[1]?.metric === node.metric && (
                      <span className="font-serif text-mute">
                        tie, either will do
                      </span>
                    )}
                  </li>
                ),
              )}
            </ul>
          </>
        )}
      </div>
      <StepButtons
        className="mt-4"
        step={step}
        total={GROUPS + 1}
        onStep={setStep}
        next={step === GROUPS ? 'Trace back' : 'Next group'}
      />
    </Figure>
  )
}
