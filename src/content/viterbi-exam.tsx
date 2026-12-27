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
  hint: 'Choosing the closest branch at every step can lead to a path that turns out worse later. Keep one path for each state until the end.',
  steps: [
    {
      title: 'Draw the first two groups',
      body: `From 00 an input of 0 sends 00 and an input of 1 sends 11. Count the bits in which each branch differs from what arrived. After two groups every state has been reached by one path. The totals, for states 00, 10, 01 and 11, are ${metrics(2)}.`,
      result: `Totals after two groups: ${metrics(2)}.`,
      visual: trellis(2),
    },
    {
      title: 'Keep one path per state',
      body: `From the third group on, two branches enter each state. Add, compare, and keep the smaller. After four groups the totals are ${metrics(4)}. The branch from 01 with input 0 matches the fourth group exactly, and the one with input 1 costs 2. Both survive for now, because they end in different states.`,
      result: `Totals after four groups: ${metrics(4)}.`,
      visual: trellis(4),
    },
    {
      title: 'Close at state 00',
      body: `The two final zeros bring the encoder back to 00, so only the path that ends there counts. The branch that cost 2 belongs to it, and it has cost nothing since. Its total is ${result.metric}.`,
      result: `The best path to 00 has total ${result.metric}.`,
      visual: trellis(RECEIVED.length),
    },
    {
      title: 'Trace back',
      body: `Follow the kept branches from the last 00 to the start. The inputs along the path are ${showBits(result.input)}, and the last two are the closing zeros.`,
      result: `The message is ${message}, option b).`,
      visual: trellis(RECEIVED.length, true),
    },
    {
      title: 'The other options',
      body: `Option a) is what you get by taking the closest branch at every step without looking back. Option c) reads the traceback in the order it is found, from the end to the start.`,
      result: 'Option b).',
    },
  ],
}
