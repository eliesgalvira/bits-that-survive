import type { ExamProblem } from '@/components/ExamStepper.tsx'
import { PrintedJointTable } from '@/components/figures/ExamVisuals.tsx'
import { IE54 } from '@/content/tables.ts'
import { analyzeJoint } from '@/domain/entropy.ts'
import { texExact } from '@/domain/fraction.ts'
import { translator, type Locale } from '@/lib/locale-context.ts'

const a = analyzeJoint(IE54.cells)
const ex = texExact
const zoomedRows = a.yGivenX.map((r) => `(${r.map((p) => ex(p)).join(',\\ ')})`)

export function ie54Exam(locale: Locale = 'es'): ExamProblem {
  const t = translator(locale)
  return {
    id: 'ie54',
    source: t(
      'Control 11-05-2022, pregunta 11',
      'Control 11-05-2022, question 11',
    ),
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
    hint: t(
      'Revisa las dos últimas filas. La fila $x_3$ es uniforme en las cuatro columnas (2 bits) y la fila $x_4$ es segura (0 bits). Ambas entran en la media.',
      'Check the last two rows. Row $x_3$ is uniform over four columns (2 bits) and row $x_4$ is certain (0 bits). Both enter the average.',
    ),
    steps: [
      {
        title: t(
          'Identificar la variable conocida',
          'Identify the known variable',
        ),
        body: t(
          'En $H(Y/X)$, la variable detrás de la barra, $X$, es la conocida. Se calcula la incertidumbre que queda en $Y$ dentro de cada fila $x_i$ y después se promedia sobre las cuatro filas.',
          'In $H(Y/X)$ the variable after the slash, $X$, is known. Compute the uncertainty left in $Y$ inside each row $x_i$, then average across the four rows.',
        ),
        result: t(
          'El objetivo es $H(Y\\mid X)$, la media ponderada de las entropías de fila.',
          'Target is $H(Y\\mid X)$, a weighted average of row entropies.',
        ),
      },
      {
        title: t('Sumar cada fila', 'Sum each row'),
        body: t(
          `Sumando los elementos de cada fila se obtiene $p(x_i) = ${ex(a.px[0] ?? 0)}$ en las cuatro filas. Estas probabilidades marginales ponderan la media final.`,
          `Adding across each row gives $p(x_i) = ${ex(a.px[0] ?? 0)}$ for all four rows. These row probabilities weight the final average.`,
        ),
        result: t(
          `$p(x_i) = ${ex(a.px[0] ?? 0)}$ en cada fila.`,
          `$p(x_i) = ${ex(a.px[0] ?? 0)}$ for every row.`,
        ),
      },
      {
        title: t('Normalizar cada fila', 'Normalize each row'),
        body: t(
          `Divide cada celda entre la suma de su fila $\\tfrac14$ para obtener $p(y\\mid x_i)$. La fila $x_1$ queda en $${zoomedRows[0]}$ y $x_2$ permuta los mismos valores. La fila $x_3$ es uniforme $${zoomedRows[2]}$ y la fila $x_4$ es segura $${zoomedRows[3]}$.`,
          `Divide every cell by its row sum $\\tfrac14$ to obtain $p(y\\mid x_i)$. Row $x_1$ becomes $${zoomedRows[0]}$ and $x_2$ permutes the same entries. Row $x_3$ is uniform $${zoomedRows[2]}$, and row $x_4$ is certain $${zoomedRows[3]}$.`,
        ),
        result: t(
          `Las filas $x_1$ y $x_2$ comparten las probabilidades $${zoomedRows[0]}$, mientras que $x_3$ es $${zoomedRows[2]}$ y $x_4$ es $${zoomedRows[3]}$.`,
          `Rows $x_1$ and $x_2$ share the probabilities $${zoomedRows[0]}$, while $x_3$ is $${zoomedRows[2]}$ and $x_4$ is $${zoomedRows[3]}$.`,
        ),
      },
      {
        title: t(
          'Calcular la entropía de cada fila',
          'Compute each row entropy',
        ),
        body: t(
          `Como $\\log_2(1/p)$ vale 1, 2 y 3 bits para $\\tfrac12$, $\\tfrac14$ y $\\tfrac18$, la fila $x_1$ da $\\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3) = ${ex(a.rowEntropies[0] ?? 0)}$ bits, y $x_2$ da lo mismo. La fila $x_3$ tiene $\\log_2 4 = 2$ bits y la fila $x_4$ tiene 0 bits.`,
          `Because $\\log_2(1/p)$ equals 1, 2, and 3 bits for $\\tfrac12$, $\\tfrac14$, and $\\tfrac18$, row $x_1$ gives $\\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3) = ${ex(a.rowEntropies[0] ?? 0)}$ bits, and $x_2$ gives the same. Row $x_3$ has $\\log_2 4 = 2$ bits, and row $x_4$ has 0 bits.`,
        ),
        result: t(
          `Las entropías de fila son ${a.rowEntropies.map((h) => `$${ex(h)}$`).join(', ')} bits.`,
          `Row entropies are ${a.rowEntropies.map((h) => `$${ex(h)}$`).join(', ')} bits.`,
        ),
      },
      {
        title: t('Promediar sobre las filas', 'Average over the rows'),
        body: t(
          `Ponderando las cuatro filas con $p(x_i)=\\tfrac14$ resulta $H(Y\\mid X) = \\tfrac14\\left(${a.rowEntropies.map((h) => ex(h)).join(' + ')}\\right) = ${ex(a.hYgX)}$ bits, que es la opción b). La regla de la cadena confirma el resultado mediante $H(X,Y) - H(X) = ${ex(a.hXY)} - ${ex(a.hX)} = ${ex(a.hYgX)}$. Restar $H(Y) = ${ex(a.hY)}$ en su lugar daría $H(X\\mid Y) = ${ex(a.hXgY)}$.`,
          `Weighting all four rows by $p(x_i)=\\tfrac14$ gives $H(Y\\mid X) = \\tfrac14\\left(${a.rowEntropies.map((h) => ex(h)).join(' + ')}\\right) = ${ex(a.hYgX)}$ bits, which is option b). The chain rule confirms the same result through $H(X,Y) - H(X) = ${ex(a.hXY)} - ${ex(a.hX)} = ${ex(a.hYgX)}$. Subtracting $H(Y) = ${ex(a.hY)}$ instead gives $H(X\\mid Y) = ${ex(a.hXgY)}$.`,
        ),
        result: t(
          `$H(Y\\mid X) = ${ex(a.hYgX)}$ bits (opción b).`,
          `$H(Y\\mid X) = ${ex(a.hYgX)}$ bits (option b).`,
        ),
      },
    ],
  }
}
