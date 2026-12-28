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
  hint: 'Check the last two rows. Row $x_3$ is uniform over four columns (2 bits) and row $x_4$ is certain (0 bits). Both enter the average.',
  steps: [
    {
      title: 'Identify the known variable',
      body: 'In $H(Y/X)$ the variable after the slash, $X$, is known. Compute the uncertainty left in $Y$ inside each row $x_i$, then average across the four rows.',
      result: 'Target is $H(Y\\mid X)$, a weighted average of row entropies.',
    },
    {
      title: 'Sum each row',
      body: `Adding across each row gives $p(x_i) = ${t(a.px[0] ?? 0)}$ for all four rows. These row probabilities weight the final average.`,
      result: `$p(x_i) = ${t(a.px[0] ?? 0)}$ for every row.`,
    },
    {
      title: 'Normalize each row',
      body: `Divide every cell by its row sum $\\tfrac14$ to obtain $p(y\\mid x_i)$. Row $x_1$ becomes $${zoomedRows[0]}$ and $x_2$ permutes the same entries. Row $x_3$ is uniform $${zoomedRows[2]}$, and row $x_4$ is certain $${zoomedRows[3]}$.`,
      result: `Rows $x_1$ and $x_2$ share the probabilities $${zoomedRows[0]}$, while $x_3$ is $${zoomedRows[2]}$ and $x_4$ is $${zoomedRows[3]}$.`,
    },
    {
      title: 'Compute each row entropy',
      body: `Because $\\log_2(1/p)$ equals 1, 2, and 3 bits for $\\tfrac12$, $\\tfrac14$, and $\\tfrac18$, row $x_1$ gives $\\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3) = ${t(a.rowEntropies[0] ?? 0)}$ bits, and $x_2$ gives the same. Row $x_3$ has $\\log_2 4 = 2$ bits, and row $x_4$ has 0 bits.`,
      result: `Row entropies are ${a.rowEntropies.map((h) => `$${t(h)}$`).join(', ')} bits.`,
    },
    {
      title: 'Average over the rows',
      body: `Weighting all four rows by $p(x_i)=\\tfrac14$ gives $H(Y\\mid X) = \\tfrac14\\left(${a.rowEntropies.map((h) => t(h)).join(' + ')}\\right) = ${t(a.hYgX)}$ bits, which is option b). The chain rule confirms the same result through $H(X,Y) - H(X) = ${t(a.hXY)} - ${t(a.hX)} = ${t(a.hYgX)}$. Subtracting $H(Y) = ${t(a.hY)}$ instead gives $H(X\\mid Y) = ${t(a.hXgY)}$.`,
      result: `$H(Y\\mid X) = ${t(a.hYgX)}$ bits (option b).`,
    },
  ],
}
