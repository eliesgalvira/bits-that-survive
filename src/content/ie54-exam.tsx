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
      body: '"Y condicionada al conocimiento de X" is $H(Y\\mid X)$, which the exam writes $H(Y/X)$. Because you know $X$, it sits behind the bar and you average over the rows of the table.',
      result: 'Asked for $H(Y\\mid X)$, an average over the rows.',
    },
    {
      title: 'Add up each row',
      body: `The four rows sum to ${a.px.map((p) => `$${t(p)}$`).join(', ')}, which are the marginal weights $p(x_i)$ for the average.`,
      result: `$p(x_i) = ${t(a.px[0] ?? 0)}$ for every row.`,
    },
    {
      title: 'Zoom into each row',
      body: `Divide every cell by its row sum so each row adds up to 1, giving the conditional rows $${zoomedRows.join(',\\ ')}$. The last row puts all its probability on $y_1$, so knowing $x_4$ leaves no uncertainty about $Y$.`,
      result: `Rows of $p(y\\mid x)$: $${zoomedRows.join(',\\ ')}$.`,
    },
    {
      title: 'Entropy of each row',
      body: `Each outcome of probability $p$ has surprisal $\\log_2\\frac1p$ bits, so $\\tfrac12$ gives 1 bit, $\\tfrac14$ gives 2 bits, and $\\tfrac18$ gives 3 bits. That makes $H(Y\\mid x_1) = \\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3) = ${t(a.rowEntropies[0] ?? 0)}$, and row $x_2$ has the same probabilities in another order. Row $x_3$ is uniform over four values, giving $\\log_2 4 = 2$, and row $x_4$ is certain, giving 0.`,
      result: `Row entropies ${a.rowEntropies.map((h) => `$${t(h)}$`).join(', ')}.`,
    },
    {
      title: 'Average them',
      body: `Averaging the four row entropies with weight $\\tfrac14$ gives $H(Y\\mid X) = \\tfrac14\\left(${a.rowEntropies.map((h) => t(h)).join(' + ')}\\right) = ${t(a.hYgX)}$ bits, which is option b). The chain rule confirms the same value through $H(X,Y) - H(X) = ${t(a.hXY)} - ${t(a.hX)} = ${t(a.hYgX)}$. Subtracting $H(Y) = ${t(a.hY)}$ instead gives $H(X\\mid Y) = ${t(a.hXgY)}$, the trap behind option d).`,
      result: `$H(Y\\mid X) = ${t(a.hYgX)}$ bits.`,
    },
  ],
}
