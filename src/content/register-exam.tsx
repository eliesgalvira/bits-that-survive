import type { ExamProblem } from '@/components/ExamStepper.tsx'
import {
  mod,
  multiply,
  orderOfD,
  polyTex,
  powerOfD,
  type Poly,
} from '@/domain/poly2.ts'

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

export const registerExam: ExamProblem = {
  id: 'register',
  source: 'Exam-style question on shift registers',
  statement: `Un LFSR tiene polinomio de conexiones $c(D)=${polyTex(C)}$, primitivo, y estado inicial $S_0(D)=${polyTex(START)}$. ¿Cuál es su estado al cabo de ${N} iteraciones?`,
  options: [
    `$${polyTex(answer)}$`,
    `$${polyTex(wrongPeriod)}$`,
    `$${polyTex(noStart)}$`,
    'Ninguna de las otras respuestas es cierta',
  ],
  answer: 0,
  hint: 'The states repeat. Find the period first, and see how far 1234 ticks go past the last full turn.',
  steps: [
    {
      title: 'Find the period',
      body: `Each tick multiplies the state by $D$ modulo $c(D)$. The polynomial is primitive of degree 4, so every nonzero state returns after $2^4-1=${period}$ ticks and $D^{${period}}=1$.`,
      result: `The period is ${period}.`,
    },
    {
      title: 'Discard the full turns',
      body: `$${N}=${Math.floor(N / period)}\\cdot ${period}+${left}$, so ${N} ticks end where ${left} ticks do.`,
      result: `$D^{${N}}=D^{${left}}$ modulo $c(D)$.`,
    },
    {
      title: 'Move the initial state',
      body: `$S_{${N}}(D)=D^{${left}}(${polyTex(START)})=${polyTex(multiply(START, 1n << BigInt(left)))}$. The two terms are too high for the register and have to be reduced.`,
      result: `$S_{${N}}(D)=${polyTex(multiply(START, 1n << BigInt(left)))}$ before reducing.`,
    },
    {
      title: 'Reduce modulo c(D)',
      body: `$c(D)=0$ gives $D^4=${polyTex(after(4, 1n))}$. Multiplying by $D^2$, $D^6=${polyTex(after(6, 1n))}$. The sum is $${polyTex(answer)}$, and nothing cancels.`,
      result: `$S_{${N}}(D)=${polyTex(answer)}$, option a).`,
    },
    {
      title: 'The other options',
      body: `Option b) divides ${N} by 16, the number of states including 0000, which is never reached. Option c) computes $D^{${left}}$ and forgets the initial state.`,
      result: 'Option a).',
    },
  ],
}
