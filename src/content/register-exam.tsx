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
  hint: 'Find the cycle period of the primitive polynomial first, then reduce 1234 modulo that period.',
  steps: [
    {
      title: 'Find the period',
      body: `Each tick multiplies the state by $D$ modulo $c(D)$. Because $c(D)$ is primitive of degree 4, every nonzero state repeats after $2^4-1=${period}$ ticks, so $D^{${period}}=1$.`,
      result: `Period is ${period}.`,
    },
    {
      title: 'Reduce the tick count',
      body: `$${N}=${Math.floor(N / period)}\\cdot ${period}+${left}$, so tick ${N} lands on the same state as tick ${left}.`,
      result: `$D^{${N}}=D^{${left}}$ modulo $c(D)$.`,
    },
    {
      title: 'Multiply by the initial state',
      body: `$S_{${N}}(D)=D^{${left}}(${polyTex(START)})=${polyTex(multiply(START, 1n << BigInt(left)))}$. Both powers exceed degree 3 and must be reduced modulo $c(D)$.`,
      result: `$S_{${N}}(D)=${polyTex(multiply(START, 1n << BigInt(left)))}$ before reduction.`,
    },
    {
      title: 'Reduce modulo c(D)',
      body: `Setting $c(D)=0$ gives $D^4=${polyTex(after(4, 1n))}$, and multiplying by $D^2$ gives $D^6=${polyTex(after(6, 1n))}$. Adding both yields $${polyTex(answer)}$, where nothing cancels.`,
      result: `$S_{${N}}(D)=${polyTex(answer)}$ (option a).`,
    },
    {
      title: 'Check the distractors',
      body: `Option b) divides ${N} by 16, wrongly including the all-zero state. Option c) computes $D^{${left}}$ alone and forgets $S_0(D)$.`,
      result: 'Option a).',
    },
  ],
}
