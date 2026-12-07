import type { ExamProblem } from '@/components/ExamStepper.tsx'
import { IE54 } from '@/content/tables.ts'
import { analyzeJoint } from '@/domain/entropy.ts'
import { PrintedJointTable } from '@/components/figures/ExamVisuals.tsx'
import { texExact } from '@/domain/fraction.ts'

const a = analyzeJoint(IE54.cells)
const t = texExact
const zoomedRows = a.yGivenX.map((r) => `(${r.map((p) => t(p)).join(',\\ ')})`)

export const ie54Exam: ExamProblem = {
  id: 'ie54',
  source: 'Control 11-05-2022, question 11',
  statement:
    'Sean $X$ e $Y$ dos variables aleatorias discretas con la función de distribución caracterizada por la tabla siguiente. ¿Cuánto vale la entropía de $Y$ condicionada al conocimiento de $X$?',
  statementVisual: <PrintedJointTable table={IE54} />,
  options: [
    '$H(Y/X) = 7/4$ bits',
    '$H(Y/X) = 11/8$ bits',
    '$H(Y/X) = 2$ bits',
    'Ninguna de las otras respuestas es cierta',
  ],
  answer: 1,
  steps: [
    {
      title: 'Read what is asked',
      body: '"Y condicionada al conocimiento de X" is $H(Y\\mid X)$, which the exam writes $H(Y/X)$. You know $X$, so $X$ goes behind the bar and you average over the rows of the table.',
      result: 'Asked for $H(Y\\mid X)$, an average over the rows.',
    },
    {
      title: 'Add up each row',
      body: `The rows add up to ${a.px.map((p) => `$${t(p)}$`).join(', ')}. These are the weights $p(x_i)$ of the average.`,
      result: `$p(x_i) = ${t(a.px[0] ?? 0)}$ for every row.`,
    },
    {
      title: 'Zoom into each row',
      body: `Divide every cell by its row sum so each row adds up to 1. The four rows become $${zoomedRows.join(',\\ ')}$. The last row puts all its probability on $y_1$, so knowing $x_4$ leaves nothing to guess.`,
      result: `Rows of $p(y\\mid x)$: $${zoomedRows.join(',\\ ')}$.`,
    },
    {
      title: 'Entropy of each row',
      body: `Each probability $p$ costs $\\log_2\\frac1p$ bits: $\\tfrac12$ costs 1, $\\tfrac14$ costs 2 and $\\tfrac18$ costs 3. So $H(Y\\mid x_1) = \\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3) = ${t(a.rowEntropies[0] ?? 0)}$, the second row is the same numbers in another order, the uniform third row gives $\\log_2 4 = 2$ and the certain fourth row gives 0.`,
      result: `Row entropies ${a.rowEntropies.map((h) => `$${t(h)}$`).join(', ')}.`,
    },
    {
      title: 'Average them',
      body: `$H(Y\\mid X) = \\tfrac14\\left(${a.rowEntropies.map((h) => t(h)).join(' + ')}\\right) = ${t(a.hYgX)}$ bits, option b). The chain rule checks it: $H(X,Y) - H(X) = ${t(a.hXY)} - ${t(a.hX)} = ${t(a.hYgX)}$. Subtracting $H(Y) = ${t(a.hY)}$ instead gives $${t(a.hXgY)}$, which is $H(X\\mid Y)$ and would send you to option d).`,
      result: `$H(Y\\mid X) = ${t(a.hYgX)}$ bits.`,
    },
  ],
}
