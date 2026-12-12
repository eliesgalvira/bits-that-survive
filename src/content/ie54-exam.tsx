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
  hint: 'Check the last two rows. One needs two bits and one needs none. Both count in the average.',
  steps: [
    {
      title: 'Find the known variable',
      body: 'In $H(Y/X)$ you know the row $X$. Cover every row except $x_4$. How many columns are still possible? This is one of the four cases that contribute to $H(Y\\mid X)$.',
      result: 'Asked for $H(Y\\mid X)$, an average over the rows.',
    },
    {
      title: 'Add up each row',
      body: `Each row occupies $${t(a.px[0] ?? 0)}$ of the square. These row sums $p(x_i)$ tell you how often to count each case.`,
      result: `$p(x_i) = ${t(a.px[0] ?? 0)}$ for every row.`,
    },
    {
      title: 'Zoom into each row',
      body: `Divide each cell by its row sum. The first row becomes $${zoomedRows[0]}$. The second swaps the first two entries. In the third, all columns tie. In the last, $y_1$ is certain.`,
      result: `The first two rows have the same probabilities in different orders. The last two are $${zoomedRows[2]}$ and $${zoomedRows[3]}$.`,
    },
    {
      title: 'Entropy of each row',
      body: `Halve the interval once for $\\tfrac12$, twice for $\\tfrac14$ and three times for $\\tfrac18$. Weight those bit costs by their widths. For $x_1$ this gives $\\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3) = ${t(a.rowEntropies[0] ?? 0)}$, and row $x_2$ has the same probabilities in another order. Row $x_3$ is uniform over four values, giving $\\log_2 4 = 2$, and row $x_4$ is certain, giving 0.`,
      result: `Row entropies ${a.rowEntropies.map((h) => `$${t(h)}$`).join(', ')}.`,
    },
    {
      title: 'Weight the four rows',
      body: `Averaging the four row entropies with weight $\\tfrac14$ gives $H(Y\\mid X) = \\tfrac14\\left(${a.rowEntropies.map((h) => t(h)).join(' + ')}\\right) = ${t(a.hYgX)}$ bits, which is option b). The chain rule confirms the same value through $H(X,Y) - H(X) = ${t(a.hXY)} - ${t(a.hX)} = ${t(a.hYgX)}$. Subtracting $H(Y) = ${t(a.hY)}$ instead gives $H(X\\mid Y) = ${t(a.hXgY)}$, which answers the reverse question.`,
      result: `$H(Y\\mid X) = ${t(a.hYgX)}$ bits.`,
    },
  ],
}
