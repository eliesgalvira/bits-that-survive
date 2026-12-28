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
import { useLocale } from '@/lib/locale-context.ts'

const CODE = convolutional('111', '101')
const LENGTH = 5
const GROUPS = LENGTH + CODE.m
const reversed = (s: number) => (s >> 1) | ((s & 1) << 1)
const chunk = (bits: readonly Bit[], t: number) => bits.slice(2 * t, 2 * t + 2)

export function ViterbiWalk() {
  const { t: tr } = useLocale()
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
    <Figure
      label={tr(
        'Decodificación de Viterbi en un diagrama de trellis',
        'Viterbi decoding on a trellis',
      )}
    >
      <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
        <div>
          <p className="mb-1.5 text-[0.95rem] text-mute">
            {tr('Mensaje', 'Message')}
          </p>
          <BitRow
            bits={x}
            label={tr('Mensaje', 'Message')}
            tone={() => 'message'}
            onFlip={(i) => setX(x.map((b, j) => (i === j ? flip(b) : b)))}
          />
        </div>
        <p className="font-mono text-[0.95rem] leading-10 text-mute">
          {tr('enviada', 'sent')} {sent.map(showBits).join(' ')}
        </p>
        <button
          type="button"
          onClick={() => setE(zeros(2 * GROUPS))}
          disabled={errors === 0}
          className="min-h-10 cursor-pointer rounded-sm border border-rule-strong bg-sheet px-3 text-[0.95rem] enabled:hover:border-ink disabled:cursor-default disabled:opacity-40"
        >
          {tr('Borrar errores', 'Clear errors')}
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
              <p className="mb-1.5 text-[0.95rem] text-mute">
                {tr('Decodificado', 'Decoded')}
              </p>
              <BitRow
                bits={decoded}
                label={tr('Mensaje decodificado', 'Decoded message')}
                tone={(i) => (decoded[i] === x[i] ? 'message' : 'error')}
              />
            </div>
            <p className="max-w-[32rem] flex-1 basis-72">
              {tr(
                `Recorre hacia atrás los supervivientes desde el 00 final. Este camino está a distancia total ${result.metric} de la secuencia recibida, la mínima posible. `,
                `Trace back along survivors from the final 00. This path has total distance ${result.metric} from the received sequence, the minimum possible. `,
              )}
              {wrong === 0
                ? tr(
                    'Coincide con el mensaje transmitido.',
                    'It matches the transmitted message.',
                  )
                : tr(
                    `${wrong === 1 ? 'Hay 1 bit de mensaje erróneo' : `Hay ${wrong} bits de mensaje erróneos`}. ${errors === result.metric ? 'El camino transmitido empató a la misma distancia.' : `El camino transmitido queda a distancia ${errors}, más lejos que este superviviente.`}`,
                    `${wrong} ${wrong === 1 ? 'message bit is' : 'message bits are'} wrong. ${errors === result.metric ? 'The transmitted path tied at the same distance.' : `The transmitted path sits at distance ${errors}, farther than this survivor.`}`,
                  )}
            </p>
          </div>
        ) : (
          <>
            <p className="max-w-[44rem]">
              {tr(
                `Cada rama suma su distancia de Hamming al par recibido ${showBits(received[stage - 1] ?? [])}.`,
                `Each branch adds its Hamming distance from the received pair ${showBits(received[stage - 1] ?? [])}.`,
              )}
              {stage <= CODE.m
                ? tr(
                    ' Por ahora solo llega una rama a cada estado alcanzable.',
                    ' Only one branch enters each reachable state so far.',
                  )
                : tr(
                    ' Cuando coinciden dos ramas, conserva la suma menor.',
                    ' Where two branches meet, keep the smaller total.',
                  )}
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
                        {tr('desde', 'from')} {stateName(CODE, a.from)}{' '}
                        {a.metric - cost(a)}+{cost(a)}={a.metric}
                      </span>
                    ))}
                    {node.arrivals[1]?.metric === node.metric && (
                      <span className="font-serif text-mute">
                        {tr('empate', 'tie')}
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
        next={
          step === GROUPS
            ? tr('Recorrer hacia atrás', 'Trace back')
            : tr('Grupo siguiente', 'Next group')
        }
      />
    </Figure>
  )
}
