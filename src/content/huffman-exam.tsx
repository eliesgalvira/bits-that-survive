import type { ExamProblem } from '@/components/ExamStepper.tsx'
import { entropy } from '@/domain/entropy.ts'
import { averageLength, efficiency, huffman } from '@/domain/huffman.ts'

const P = [0.3, 0.2, 0.2, 0.1, 0.1, 0.1]
const code = huffman(P, 3)
const h = entropy(P)
const mean = averageLength(P, code.lengths)
const eta = efficiency(P, code.lengths, 3)
/** Joining three symbols first leaves only two branches at the root. */
const wasteful = efficiency(P, [1, 2, 2, 3, 3, 3], 3)
const binary = efficiency(P, huffman(P).lengths)

const es = (v: number) => v.toFixed(2).replace('.', '{,}')
const plus = (parts: readonly { readonly p: number }[]) =>
  [...parts]
    .reverse()
    .map((n) => Number(n.p.toFixed(2)))
    .join('+')
const [first, second, third] = code.merges

export const huffmanExam: ExamProblem = {
  id: 'huffman',
  source: 'Exam-style question on ternary Huffman codes',
  statement:
    'Una fuente sin memoria emite seis símbolos con probabilidades $\\{0{,}3;\\ 0{,}2;\\ 0{,}2;\\ 0{,}1;\\ 0{,}1;\\ 0{,}1\\}$. Se codifica símbolo a símbolo con un código de Huffman TERNARIO. ¿Cuánto vale, aproximadamente, la eficiencia de la codificación?',
  options: [
    `$${es(wasteful)}$`,
    `$${es(eta)}$`,
    `$${es(binary)}$`,
    'Ninguna de las otras respuestas es cierta',
  ],
  answer: 1,
  hint: 'Count the branches at the root of your tree. Did one of the three stay empty?',
  steps: [
    {
      title: 'Count the symbols',
      body: 'Each round takes three nodes and returns one, so the count drops by 2. Starting from 6 the counts are 6, 4, 2 and the last round finds only two nodes. One symbol of probability 0 makes it 7, 5, 3, 1.',
      result: 'Six symbols plus one of probability 0.',
    },
    {
      title: 'Join three at a time',
      body: `The three least likely nodes go first, the empty one included. The rounds are $${plus(first?.parts ?? [])}=0.2$, then $${plus(second?.parts ?? [])}=0.5$ and $${plus(third?.parts ?? [])}=1$. Without the empty symbol the root would have a free branch while other words are three digits long, which is where ${wasteful.toFixed(2)} comes from.`,
      result: `Lengths ${[...code.lengths].sort().join(', ')}.`,
    },
    {
      title: 'Average length',
      body: `Every symbol pays one digit for each join above it. Adding the probabilities of the joined nodes gives the mean length at once, $\\bar l = 0.2 + 0.5 + 1 = ${mean.toFixed(1)}$ ternary digits.`,
      result: `$\\bar l = ${mean.toFixed(1)}$ ternary digits per symbol.`,
    },
    {
      title: 'Entropy in the same units',
      body: `The entropy is $H = ${h.toFixed(3)}$ bits. A ternary digit can carry $\\log_2 3 = 1.585$ bits, so $H = ${h.toFixed(3)}/1.585 = ${(h / Math.log2(3)).toFixed(3)}$ ternary digits. Dividing bits by ternary digits would give ${(h / mean).toFixed(2)}, and an efficiency can never pass 1.`,
      result: `$H = ${(h / Math.log2(3)).toFixed(3)}$ ternary digits per symbol.`,
    },
    {
      title: 'Read the answer',
      body: `$\\eta = ${(h / Math.log2(3)).toFixed(3)}/${mean.toFixed(1)} = ${eta.toFixed(3)}$, option b). Option c) is the efficiency of the binary code for the same source.`,
      result: `$\\eta = ${eta.toFixed(3)}$.`,
    },
  ],
}
