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
  hint: 'Reduce the exponent 511 modulo $q-1 = 102$ first.',
  steps: [
    {
      title: 'Split by prime',
      body: `By the Chinese remainder theorem, $M = C^d \\bmod ${s.n}$ is determined by $M_p = C^d \\bmod ${p}$ and $M_q = C^d \\bmod ${q}$. Since the question asks only for $M_p$ and $M_q$, compute each prime separately.`,
      result: `Compute $M_p$ modulo $${p}$ and $M_q$ modulo $${q}$ separately.`,
    },
    {
      title: 'Reduce the base',
      body: `Reduce $C = ${c}$ modulo each prime first, giving $${c} \\bmod ${p} = ${lp.base}$ and $${c} \\bmod ${q} = ${lq.base}$.`,
      result: `Bases are $${lp.base}$ (mod $${p}$) and $${lq.base}$ (mod $${q}$).`,
    },
    {
      title: 'Reduce the exponent',
      body: `By Fermat's little theorem, $a^{p-1} \\equiv 1 \\pmod p$ for any nonzero residue. Discarding multiples of ${p - 1} and ${q - 1} leaves $${d} \\bmod ${p - 1} = ${lp.exponent}$ and $${d} \\bmod ${q - 1} = ${lq.exponent}$.`,
      result: `$M_p = ${lp.base}^{${lp.exponent}} \\bmod ${p}$ and $M_q = ${lq.base}^{${lq.exponent}} \\bmod ${q}$.`,
    },
    {
      title: 'Square and multiply',
      body: `Modulo ${q} the exponent is ${lq.exponent}, so $M_q = ${lq.result}$. Modulo $${p}$, write $${lp.exponent} = ${usedDesc.map((r) => r.power).join(' + ')}$ in binary and multiply the highlighted squares to get $${lp.base}^{${lp.exponent}} = ${usedDesc.map((r) => `${lp.base}^{${r.power}}`).join(' \\times ')} \\equiv ${usedDesc.map((r) => r.value).join(' \\times ')} \\equiv ${lp.result} \\pmod{${p}}$.`,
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
      body: `$M_p = ${lp.result}$ and $M_q = ${lq.result}$ is option a). Recombining both coordinates via CRT recovers $M = ${s.message}$, which leaves the same remainders modulo ${p} and ${q}.`,
      result: `Option a), giving $M = ${s.message}$.`,
    },
  ],
}
