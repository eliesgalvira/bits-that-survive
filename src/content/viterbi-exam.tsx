import type { ExamProblem } from '@/components/ExamStepper.tsx'
import { TrellisDiagram } from '@/components/figures/TrellisDiagram.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { convolutional, transition, viterbi } from '@/domain/convolutional.ts'
import { distance, parseBits, showBits, type Bit } from '@/domain/gf2.ts'

const CODE = convolutional('111', '101')
const RECEIVED = ['11', '01', '01', '11', '10', '11'].map(parseBits)
const WIDTH = 620
const LENGTH = RECEIVED.length - CODE.m
const result = viterbi(CODE, RECEIVED)
const message = showBits(result.input.slice(0, LENGTH))

/** Follows the closest branch at each step and never reconsiders. */
function greedy(): string {
  const out: Bit[] = []
  let state = 0
  for (const r of RECEIVED.slice(0, LENGTH)) {
    const zero = transition(CODE, state, 0)
    const one = transition(CODE, state, 1)
    const next = distance(one.output, r) < distance(zero.output, r) ? one : zero
    out.push(next.input)
    state = next.to
  }
  return showBits(out)
}

const metrics = (t: number) =>
  ['00', '10', '01', '11']
    .map((s) => result.stages[t]?.[parseInt(s, 2)]?.metric ?? Infinity)
    .join(', ')

const trellis = (stage: number, traced = false) => (
  <Scrollable focusX={(stage - 0.5) * (WIDTH / RECEIVED.length)}>
    <TrellisDiagram
      code={CODE}
      received={RECEIVED}
      result={result}
      stage={stage}
      traced={traced}
      width={WIDTH}
    />
  </Scrollable>
)

export const viterbiExam: ExamProblem = {
  id: 'viterbi',
  source: 'Exam-style question on Viterbi decoding',
  statement: `Un codificador convolucional con un bit de entrada $U$ y dos celdas de memoria, $S_1$ (la más reciente) y $S_0$, tiene salidas $V_1=U+S_1+S_0$ y $V_2=U+S_0$. Partiendo del estado 00 codifica ${LENGTH} bits de mensaje seguidos de dos ceros. Se recibe ${RECEIVED.map(showBits).join(' ')}. El canal es binario simétrico y sin memoria, con probabilidad de error $0<p<\\tfrac12$. Con decisión firme y máxima verosimilitud, ¿qué mensaje se decodifica?`,
  options: [
    greedy(),
    message,
    [...message].reverse().join(''),
    'Ninguna de las otras respuestas es cierta',
  ],
  answer: 1,
  hint: 'Picking the locally closest branch at each tick can miss the global minimum. Keep one survivor per state until the final 00.',
  steps: [
    {
      title: 'Expand the first two stages',
      body: `From state 00, input 0 outputs 00 and input 1 outputs 11. Add the Hamming distance to each received pair. After two stages, every state has one incoming path, with metrics ${metrics(2)} for states 00, 10, 01, and 11.`,
      result: `Metrics after stage 2 are ${metrics(2)}.`,
      visual: trellis(2),
    },
    {
      title: 'Prune to one survivor per state',
      body: `From stage 3 onward, two branches enter each state. Keep the smaller accumulated metric. After stage 4, the metrics are ${metrics(4)}. From state 01, input 0 matches the fourth pair (cost 0) while input 1 costs 2, and both survive because they land in different states.`,
      result: `Metrics after stage 4 are ${metrics(4)}.`,
      visual: trellis(4),
    },
    {
      title: 'Terminate at state 00',
      body: `The two trailing zeros force the encoder back to state 00, so only the survivor ending at 00 counts. That winning path includes the cost-2 branch and accumulates zero further error, finishing at distance ${result.metric}.`,
      result: `Best path to 00 has total distance ${result.metric}.`,
      visual: trellis(RECEIVED.length),
    },
    {
      title: 'Trace back the inputs',
      body: `Follow the surviving branches backwards from the final 00 to the start. Reading forward gives inputs ${showBits(result.input)}, where the last two bits are the closing zeros.`,
      result: `Decoded message is ${message} (option b).`,
      visual: trellis(RECEIVED.length, true),
    },
    {
      title: 'Check the distractors',
      body: `Option a) takes the locally closest branch at each tick without backtracking. Option c) lists the traced bits in reverse order.`,
      result: 'Option b).',
    },
  ],
}
