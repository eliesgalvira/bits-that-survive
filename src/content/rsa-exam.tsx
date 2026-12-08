import type { ExamProblem } from '@/components/ExamStepper.tsx'
import { rsaCrtDecrypt } from '@/domain/rsa.ts'
import { PowerLadder } from '@/components/figures/ExamVisuals.tsx'

const INPUT = { p: 101, q: 103, d: 511, c: 108 }
const s = rsaCrtDecrypt(INPUT)
const [lp, lq] = s.lanes
const { p, q, d, c } = INPUT

const used = lp.ladder.filter((r) => r.used)
const usedDesc = [...used].reverse()

export const rsaExam: ExamProblem = {
  id: 'rsa',
  source: 'Control 10-04-2026, question 4',
  statement: `Un usuario tiene una clave pública RSA con $p = ${p}$, $q = ${q}$, y $d = ${d}$. Se desea decodificar el criptograma $C = ${c}$, aplicando el Teorema Chino del Resto. ¿Cuánto valdrán los valores calculados del mensaje mod $p$ y mod $q$?`,
  options: [
    '$M_p = 51$; $M_q = 5$',
    'Ninguna de las otras respuestas es cierta',
    '$M_p = 26$; $M_q = 48$',
    '$M_p = 31$; $M_q = 23$',
  ],
  answer: lp.result === 51 && lq.result === 5 ? 0 : 1,
  steps: [
    {
      title: 'Split the modulus',
      body: `Decrypting computes $M = C^d \\bmod n$ with $n = ${p} \\times ${q} = ${s.n}$. The Chinese remainder theorem splits that calculation across the two primes, and this question stops right before the final recombination by asking for $M_p = M \\bmod ${p}$ and $M_q = M \\bmod ${q}$.`,
      result: `Work modulo $${p}$ and modulo $${q}$ separately.`,
    },
    {
      title: 'Reduce the base',
      body: `Modulo ${p} the cryptogram is $${c} \\bmod ${p} = ${lp.base}$, and modulo ${q} it is $${c} \\bmod ${q} = ${lq.base}$.`,
      result: `Bases $${lp.base}$ modulo $${p}$ and $${lq.base}$ modulo $${q}$.`,
    },
    {
      title: 'Reduce the exponent',
      body: `Fermat's little theorem gives $a^{p-1} \\equiv 1 \\pmod p$ whenever $p$ does not divide $a$, so an exponent modulo $p$ reduces modulo $p - 1$. Here $${d} \\bmod ${p - 1} = ${lp.exponent}$ and $${d} \\bmod ${q - 1} = ${lq.exponent}$, whereas reducing $${d}$ modulo $n$ or $\\varphi(n) = ${s.phi}$ would leave $${d}$ unchanged.`,
      result: `$M_p = ${lp.base}^{${lp.exponent}} \\bmod ${p}$ and $M_q = ${lq.base}^{${lq.exponent}} \\bmod ${q}$.`,
    },
    {
      title: 'Raise',
      body: `Modulo ${q} the exponent is ${lq.exponent}, so $M_q = ${lq.result}$. Modulo ${p}, repeatedly square ${lp.base} in the table below and multiply the highlighted squares whose powers sum to $${lp.exponent} = ${usedDesc.map((r) => r.power).join(' + ')}$, giving $${lp.base}^{${lp.exponent}} = ${usedDesc.map((r) => `${lp.base}^{${r.power}}`).join(' \\times ')} \\equiv ${usedDesc.map((r) => r.value).join(' \\times ')} \\equiv ${lp.result} \\pmod{${p}}$.`,
      result: `$M_p = ${lp.result}$ and $M_q = ${lq.result}$.`,
      visual: (
        <PowerLadder
          base={lp.base}
          exponent={lp.exponent}
          modulus={p}
          ladder={lp.ladder}
        />
      ),
    },
    {
      title: 'Read the answer',
      body: `$M_p = ${lp.result}$ and $M_q = ${lq.result}$ is option a), which answers the question. Combining those two remainders with the Chinese remainder theorem recovers $M = ${s.message}$, matching $${c}^{${d}} \\bmod ${s.n}$ computed directly${s.direct === s.message ? '' : ` ($${s.direct}$)`}.`,
      result: `Option a), $M = ${s.message}$.`,
    },
  ],
}
