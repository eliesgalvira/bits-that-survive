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
  hint: 'Check how many branches meet at the root. With 6 symbols and 3-way merges, one branch is left empty unless you pad with a 0-probability dummy.',
  steps: [
    {
      title: 'Check the symbol count',
      body: 'Each ternary merge replaces 3 nodes with 1, lowering the count by 2. Starting from 6 gives $6 \\to 4 \\to 2$, leaving an empty branch at the root. Adding one dummy symbol of probability 0 gives $7 \\to 5 \\to 3 \\to 1$.',
      result: 'Pad with one dummy symbol of probability 0 (7 nodes total).',
    },
    {
      title: 'Merge three at a time',
      body: `Start with the three smallest nodes, including the dummy. The merges are $${plus(first?.parts ?? [])}=0.2$, then $${plus(second?.parts ?? [])}=0.5$, and finally $${plus(third?.parts ?? [])}=1$. Skipping the dummy leaves an unused branch at the root and gives the suboptimal efficiency ${wasteful.toFixed(2)}.`,
      result: `Code word lengths are ${[...code.lengths].sort().join(', ')}.`,
    },
    {
      title: 'Compute average length',
      body: `Each symbol pays one digit for every merge above it, so summing the internal-node probabilities gives $\\bar l = 0.2 + 0.5 + 1 = ${mean.toFixed(1)}$ ternary digits per symbol.`,
      result: `$\\bar l = ${mean.toFixed(1)}$ ternary digits per symbol.`,
    },
    {
      title: 'Convert entropy to ternary digits',
      body: `The source entropy is $H = ${h.toFixed(3)}$ bits. Because one ternary digit carries at most $\\log_2 3 = 1.585$ bits, the lower bound is $H/\\log_2 3 = ${h.toFixed(3)}/1.585 = ${(h / Math.log2(3)).toFixed(3)}$ ternary digits. Forgetting to divide by $\\log_2 3$ yields $${(h / mean).toFixed(2)} > 1$.`,
      result: `$H/\\log_2 3 = ${(h / Math.log2(3)).toFixed(3)}$ ternary digits per symbol.`,
    },
    {
      title: 'Compute efficiency',
      body: `$\\eta = ${(h / Math.log2(3)).toFixed(3)}/${mean.toFixed(1)} = ${eta.toFixed(3)}$, which is option b). Option c) is the binary Huffman efficiency for the same source.`,
      result: `$\\eta = ${eta.toFixed(3)}$ (option b).`,
    },
  ],
}
