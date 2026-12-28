import type { ExamProblem } from '@/components/ExamStepper.tsx'
import { PowerLadder } from '@/components/figures/ExamVisuals.tsx'
import { rsaCrtDecrypt } from '@/domain/rsa.ts'
import { translator, type Locale } from '@/lib/locale-context.ts'

const INPUT = { p: 101, q: 103, d: 511, c: 108 }
const s = rsaCrtDecrypt(INPUT)
const [lp, lq] = s.lanes
const { p, q, d, c } = INPUT

const used = lp.ladder.filter((r) => r.used)
const usedDesc = [...used].reverse()

export function rsaExam(locale: Locale = 'es'): ExamProblem {
  const t = translator(locale)
  return {
    id: 'rsa',
    source: t(
      'Control 10-04-2026, pregunta 4',
      'Control 10-04-2026, question 4',
    ),
    statement: `Un usuario tiene una clave pública RSA con $p = ${p}$, $q = ${q}$, y $d = ${d}$. Se desea decodificar el criptograma $C = ${c}$, aplicando el Teorema Chino del Resto. ¿Cuánto valdrán los valores calculados del mensaje mod $p$ y mod $q$?`,
    options: [
      '$M_p = 51$; $M_q = 5$',
      'Ninguna de las otras respuestas es cierta',
      '$M_p = 26$; $M_q = 48$',
      '$M_p = 31$; $M_q = 23$',
    ],
    answer: lp.result === 51 && lq.result === 5 ? 0 : 1,
    hint: t(
      'Reduce primero el exponente 511 módulo $q-1 = 102$.',
      'Reduce the exponent 511 modulo $q-1 = 102$ first.',
    ),
    steps: [
      {
        title: t('Separar por primo', 'Split by prime'),
        body: t(
          `Por el teorema chino del resto, $M = C^d \\bmod ${s.n}$ queda determinado por $M_p = C^d \\bmod ${p}$ y $M_q = C^d \\bmod ${q}$. Como la pregunta pide solo $M_p$ y $M_q$, se calcula cada resto por separado.`,
          `By the Chinese remainder theorem, $M = C^d \\bmod ${s.n}$ is determined by $M_p = C^d \\bmod ${p}$ and $M_q = C^d \\bmod ${q}$. Since the question asks only for $M_p$ and $M_q$, compute each prime separately.`,
        ),
        result: t(
          `Calcular $M_p$ módulo $${p}$ y $M_q$ módulo $${q}$ por separado.`,
          `Compute $M_p$ modulo $${p}$ and $M_q$ modulo $${q}$ separately.`,
        ),
      },
      {
        title: t('Reducir la base', 'Reduce the base'),
        body: t(
          `Reduce primero $C = ${c}$ módulo cada primo: $${c} \\bmod ${p} = ${lp.base}$ y $${c} \\bmod ${q} = ${lq.base}$.`,
          `Reduce $C = ${c}$ modulo each prime first, giving $${c} \\bmod ${p} = ${lp.base}$ and $${c} \\bmod ${q} = ${lq.base}$.`,
        ),
        result: t(
          `Las bases son $${lp.base}$ (mod $${p}$) y $${lq.base}$ (mod $${q}$).`,
          `Bases are $${lp.base}$ (mod $${p}$) and $${lq.base}$ (mod $${q}$).`,
        ),
      },
      {
        title: t('Reducir el exponente', 'Reduce the exponent'),
        body: t(
          `Por el pequeño teorema de Fermat, $a^{p-1} \\equiv 1 \\pmod p$ para todo resto no nulo. Al quitar múltiplos de ${p - 1} y de ${q - 1} quedan $${d} \\bmod ${p - 1} = ${lp.exponent}$ y $${d} \\bmod ${q - 1} = ${lq.exponent}$.`,
          `By Fermat's little theorem, $a^{p-1} \\equiv 1 \\pmod p$ for any nonzero residue. Discarding multiples of ${p - 1} and ${q - 1} leaves $${d} \\bmod ${p - 1} = ${lp.exponent}$ and $${d} \\bmod ${q - 1} = ${lq.exponent}$.`,
        ),
        result: t(
          `$M_p = ${lp.base}^{${lp.exponent}} \\bmod ${p}$ y $M_q = ${lq.base}^{${lq.exponent}} \\bmod ${q}$.`,
          `$M_p = ${lp.base}^{${lp.exponent}} \\bmod ${p}$ and $M_q = ${lq.base}^{${lq.exponent}} \\bmod ${q}$.`,
        ),
      },
      {
        title: t('Elevar al cuadrado y multiplicar', 'Square and multiply'),
        body: t(
          `Módulo ${q} el exponente es ${lq.exponent}, así que $M_q = ${lq.result}$. Módulo $${p}$, escribe $${lp.exponent} = ${usedDesc.map((r) => r.power).join(' + ')}$ en binario y multiplica los cuadrados resaltados: $${lp.base}^{${lp.exponent}} = ${usedDesc.map((r) => `${lp.base}^{${r.power}}`).join(' \\times ')} \\equiv ${usedDesc.map((r) => r.value).join(' \\times ')} \\equiv ${lp.result} \\pmod{${p}}$.`,
          `Modulo ${q} the exponent is ${lq.exponent}, so $M_q = ${lq.result}$. Modulo $${p}$, write $${lp.exponent} = ${usedDesc.map((r) => r.power).join(' + ')}$ in binary and multiply the highlighted squares to get $${lp.base}^{${lp.exponent}} = ${usedDesc.map((r) => `${lp.base}^{${r.power}}`).join(' \\times ')} \\equiv ${usedDesc.map((r) => r.value).join(' \\times ')} \\equiv ${lp.result} \\pmod{${p}}$.`,
        ),
        result: t(
          `$M_p = ${lp.result}$ y $M_q = ${lq.result}$.`,
          `$M_p = ${lp.result}$ and $M_q = ${lq.result}$.`,
        ),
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
        title: t('Leer la respuesta', 'Read the answer'),
        body: t(
          `$M_p = ${lp.result}$ y $M_q = ${lq.result}$ corresponde a la opción a). Recomponer ambas coordenadas con el TCR recupera $M = ${s.message}$, que deja los mismos restos módulo ${p} y ${q}.`,
          `$M_p = ${lp.result}$ and $M_q = ${lq.result}$ is option a). Recombining both coordinates via CRT recovers $M = ${s.message}$, which leaves the same remainders modulo ${p} and ${q}.`,
        ),
        result: t(
          `Opción a), que corresponde a $M = ${s.message}$.`,
          `Option a), giving $M = ${s.message}$.`,
        ),
      },
    ],
  }
}
