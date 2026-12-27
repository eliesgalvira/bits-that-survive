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
  hint: 'Two rates meet here. How much information leaves the source each second, and how much survives each use of the channel?',
  steps: [
    {
      title: 'What the source produces',
      body: `The entropy is $\\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3)=${h}$ bits per symbol. At ${SPEED} symbols per second that is $${h}\\times ${SPEED}=${h * SPEED}$ bits of information per second. Two plain digits per symbol would send ${2 * SPEED}, and an ideal source coder removes the difference.`,
      result: `The source needs $${h * SPEED}$ bits/s.`,
    },
    {
      title: 'What one use of the channel carries',
      body: `A binary symmetric channel has $C=1-h(p)$. With $p=${FLIP}$, $h(p)=${binaryEntropy(FLIP).toFixed(4)}$ and $C=${capacity.toFixed(4)}$ bits per use.`,
      result: `$C=${capacity.toFixed(4)}$ bits per use.`,
    },
    {
      title: 'Match the two rates',
      body: `Reliable transmission is possible when $H\\,v_s<C\\,v_c$, with $v_s$ the symbols per second of the source and $v_c$ the uses per second of the channel. The limit is $v_c=${h * SPEED}/${capacity.toFixed(4)}=${Math.round(needed)}$ bits/s, option c).`,
      result: `$v_c=${Math.round(needed)}$ bits/s.`,
    },
    {
      title: 'The other options',
      body: `Option a) sends exactly the information of the source, as if no bit were ever flipped. Option b) divides ${2 * SPEED} by the capacity and forgets that the source can be compressed first.`,
      result: 'Option c).',
    },
  ],
}
