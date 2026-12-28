import type { ExamProblem } from '@/components/ExamStepper.tsx'
import { binaryEntropy, entropy } from '@/domain/entropy.ts'

const P = [1 / 2, 1 / 4, 1 / 8, 1 / 8]
const SPEED = 2000
const FLIP = 0.05
const h = entropy(P)
const capacity = 1 - binaryEntropy(FLIP)
const needed = (h * SPEED) / capacity
const naive = (2 * SPEED) / capacity

export const regimeExam: ExamProblem = {
  id: 'regime',
  source: 'Exam-style question on transmission rates',
  statement: `Una fuente sin memoria emite ${SPEED} símbolos por segundo con probabilidades $\\{\\tfrac12,\\tfrac14,\\tfrac18,\\tfrac18\\}$. Se transmite por un canal binario simétrico de probabilidad de error $p=0{,}05$. Con los codificadores de fuente y de canal adecuados, ¿cuántos bits por segundo debe admitir el canal, como mínimo, para que la transmisión pueda ser fiable?`,
  options: [
    `${Math.round(h * SPEED)} bits/s`,
    `${Math.round(naive)} bits/s`,
    `${Math.round(needed)} bits/s`,
    'Ninguna de las otras respuestas es cierta',
  ],
  answer: 2,
  hint: 'Compare the source information rate $H\\,v_s$ against the channel capacity per second $C\\,v_c$.',
  steps: [
    {
      title: 'Source information rate',
      body: `The source entropy is $\\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3)=${h}$ bits per symbol. At ${SPEED} symbols per second, the source produces $${h}\\times ${SPEED}=${h * SPEED}$ bits of information per second. Uncompressed 2-bit symbols would send ${2 * SPEED} bits/s, and an ideal source coder removes the extra 500 bits/s.`,
      result: `Source rate is $${h * SPEED}$ bits/s.`,
    },
    {
      title: 'Channel capacity per use',
      body: `For a binary symmetric channel, $C=1-h(p)$. At $p=${FLIP}$, $h(p)=${binaryEntropy(FLIP).toFixed(4)}$ and $C=${capacity.toFixed(4)}$ bits per channel use.`,
      result: `$C=${capacity.toFixed(4)}$ bits per use.`,
    },
    {
      title: 'Solve for channel speed',
      body: `Reliable transmission requires $H\\,v_s < C\\,v_c$, where $v_s$ is the symbol rate and $v_c$ is the channel bit rate. That gives $v_c > ${h * SPEED}/${capacity.toFixed(4)} \\approx ${Math.round(needed)}$ bits/s, which is option c).`,
      result: `$v_c \\ge ${Math.round(needed)}$ bits/s (option c).`,
    },
    {
      title: 'Check the distractors',
      body: `Option a) uses $H\\,v_s$ directly, ignoring channel noise. Option b) divides the uncompressed rate ${2 * SPEED} by $C$, skipping source compression.`,
      result: 'Option c).',
    },
  ],
}
