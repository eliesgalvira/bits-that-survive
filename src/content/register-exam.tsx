import type { ExamProblem } from '@/components/ExamStepper.tsx'
import {
  mod,
  multiply,
  orderOfD,
  polyTex,
  powerOfD,
  type Poly,
} from '@/domain/poly2.ts'
import { translator, type Locale } from '@/lib/locale-context.ts'

const C = 0b10011n
const START = 0b101n
const N = 1234
const period = orderOfD(C)
const left = N % period
const after = (steps: number, from: Poly) =>
  mod(multiply(from, powerOfD(steps, C)), C)
const answer = after(N, START)
const wrongPeriod = after(N % (period + 1), START)
const noStart = after(N, 1n)

export function registerExam(locale: Locale = 'es'): ExamProblem {
  const t = translator(locale)
  return {
    id: 'register',
    source: t(
      'Pregunta tipo examen sobre registros de desplazamiento',
      'Exam-style question on shift registers',
    ),
    statement: `Un LFSR tiene polinomio de conexiones $c(D)=${polyTex(C)}$, primitivo, y estado inicial $S_0(D)=${polyTex(START)}$. ¿Cuál es su estado al cabo de ${N} iteraciones?`,
    options: [
      `$${polyTex(answer)}$`,
      `$${polyTex(wrongPeriod)}$`,
      `$${polyTex(noStart)}$`,
      'Ninguna de las otras respuestas es cierta',
    ],
    answer: 0,
    hint: t(
      'Halla primero el periodo del polinomio primitivo y reduce 1234 módulo ese periodo.',
      'Find the cycle period of the primitive polynomial first, then reduce 1234 modulo that period.',
    ),
    steps: [
      {
        title: t('Hallar el periodo', 'Find the period'),
        body: t(
          `Cada pulso de reloj multiplica el estado por $D$ módulo $c(D)$. Como $c(D)$ es primitivo de grado 4, todo estado no nulo se repite al cabo de $2^4-1=${period}$ iteraciones, así que $D^{${period}}=1$.`,
          `Each tick multiplies the state by $D$ modulo $c(D)$. Because $c(D)$ is primitive of degree 4, every nonzero state repeats after $2^4-1=${period}$ ticks, so $D^{${period}}=1$.`,
        ),
        result: t(`El periodo es ${period}.`, `Period is ${period}.`),
      },
      {
        title: t('Reducir el número de iteraciones', 'Reduce the tick count'),
        body: t(
          `$${N}=${Math.floor(N / period)}\\cdot ${period}+${left}$, de modo que la iteración ${N} cae en el mismo estado que la iteración ${left}.`,
          `$${N}=${Math.floor(N / period)}\\cdot ${period}+${left}$, so tick ${N} lands on the same state as tick ${left}.`,
        ),
        result: t(
          `$D^{${N}}=D^{${left}}$ módulo $c(D)$.`,
          `$D^{${N}}=D^{${left}}$ modulo $c(D)$.`,
        ),
      },
      {
        title: t(
          'Multiplicar por el estado inicial',
          'Multiply by the initial state',
        ),
        body: t(
          `$S_{${N}}(D)=D^{${left}}(${polyTex(START)})=${polyTex(multiply(START, 1n << BigInt(left)))}$. Ambas potencias superan el grado 3 y hay que reducirlas módulo $c(D)$.`,
          `$S_{${N}}(D)=D^{${left}}(${polyTex(START)})=${polyTex(multiply(START, 1n << BigInt(left)))}$. Both powers exceed degree 3 and must be reduced modulo $c(D)$.`,
        ),
        result: t(
          `$S_{${N}}(D)=${polyTex(multiply(START, 1n << BigInt(left)))}$ antes de reducir.`,
          `$S_{${N}}(D)=${polyTex(multiply(START, 1n << BigInt(left)))}$ before reduction.`,
        ),
      },
      {
        title: t('Reducir módulo c(D)', 'Reduce modulo c(D)'),
        body: t(
          `Al igualar $c(D)=0$ resulta $D^4=${polyTex(after(4, 1n))}$, y al multiplicar por $D^2$ queda $D^6=${polyTex(after(6, 1n))}$. Sumando ambos se obtiene $${polyTex(answer)}$, sin que se cancele ningún término.`,
          `Setting $c(D)=0$ gives $D^4=${polyTex(after(4, 1n))}$, and multiplying by $D^2$ gives $D^6=${polyTex(after(6, 1n))}$. Adding both yields $${polyTex(answer)}$, where nothing cancels.`,
        ),
        result: t(
          `$S_{${N}}(D)=${polyTex(answer)}$ (opción a).`,
          `$S_{${N}}(D)=${polyTex(answer)}$ (option a).`,
        ),
      },
      {
        title: t('Comprobar los distractores', 'Check the distractors'),
        body: t(
          `La opción b) divide ${N} entre 16, incluyendo por error el estado todo ceros. La opción c) calcula solo $D^{${left}}$ y olvida multiplicar por $S_0(D)$.`,
          `Option b) divides ${N} by 16, wrongly including the all-zero state. Option c) computes $D^{${left}}$ alone and forgets $S_0(D)$.`,
        ),
        result: t('Opción a).', 'Option a).'),
      },
    ],
  }
}
