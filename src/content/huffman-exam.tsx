import type { ExamProblem } from '@/components/ExamStepper.tsx'
import { entropy } from '@/domain/entropy.ts'
import { averageLength, efficiency, huffman } from '@/domain/huffman.ts'
import { translator, type Locale } from '@/lib/locale-context.ts'

const P = [0.3, 0.2, 0.2, 0.1, 0.1, 0.1]
const code = huffman(P, 3)
const h = entropy(P)
const mean = averageLength(P, code.lengths)
const eta = efficiency(P, code.lengths, 3)
/** Joining three symbols first leaves only two branches at the root. */
const wasteful = efficiency(P, [1, 2, 2, 3, 3, 3], 3)
const binary = efficiency(P, huffman(P).lengths)

const es = (v: number) => v.toFixed(2).replace('.', '{,}')
const decEs = (v: number, digits: number) => v.toFixed(digits).replace('.', ',')
const plus = (parts: readonly { readonly p: number }[], locale: Locale) =>
  [...parts]
    .reverse()
    .map((n) => {
      const s = String(Number(n.p.toFixed(2)))
      return locale === 'es' ? s.replace('.', '{,}') : s
    })
    .join('+')
const [first, second, third] = code.merges

export function huffmanExam(locale: Locale = 'es'): ExamProblem {
  const t = translator(locale)
  return {
    id: 'huffman',
    source: t(
      'Pregunta tipo examen sobre códigos de Huffman ternarios',
      'Exam-style question on ternary Huffman codes',
    ),
    statement:
      'Una fuente sin memoria emite seis símbolos con probabilidades $\\{0{,}3;\\ 0{,}2;\\ 0{,}2;\\ 0{,}1;\\ 0{,}1;\\ 0{,}1\\}$. Se codifica símbolo a símbolo con un código de Huffman TERNARIO. ¿Cuánto vale, aproximadamente, la eficiencia de la codificación?',
    options: [
      `$${es(wasteful)}$`,
      `$${es(eta)}$`,
      `$${es(binary)}$`,
      'Ninguna de las otras respuestas es cierta',
    ],
    answer: 1,
    hint: t(
      'Comprueba cuántas ramas llegan a la raíz. Con 6 símbolos y agrupaciones de 3, queda una rama vacía si no añades un símbolo ficticio de probabilidad 0.',
      'Check how many branches meet at the root. With 6 symbols and 3-way merges, one branch is left empty unless you pad with a 0-probability dummy.',
    ),
    steps: [
      {
        title: t('Comprobar el número de símbolos', 'Check the symbol count'),
        body: t(
          'Cada agrupación ternaria sustituye 3 nodos por 1, reduciendo la cuenta en 2. Partir de 6 lleva a $6 \\to 4 \\to 2$ y deja una rama libre en la raíz. Añadir un símbolo ficticio de probabilidad 0 produce $7 \\to 5 \\to 3 \\to 1$.',
          'Each ternary merge replaces 3 nodes with 1, lowering the count by 2. Starting from 6 gives $6 \\to 4 \\to 2$, leaving an empty branch at the root. Adding one dummy symbol of probability 0 gives $7 \\to 5 \\to 3 \\to 1$.',
        ),
        result: t(
          'Añadir un símbolo ficticio de probabilidad 0 (7 nodos en total).',
          'Pad with one dummy symbol of probability 0 (7 nodes total).',
        ),
      },
      {
        title: t('Agrupar de tres en tres', 'Merge three at a time'),
        body: t(
          `Empieza por los tres nodos menos probables, incluido el ficticio. Las agrupaciones son $${plus(first?.parts ?? [], 'es')}=0{,}2$, después $${plus(second?.parts ?? [], 'es')}=0{,}5$ y por último $${plus(third?.parts ?? [], 'es')}=1$. Omitir el símbolo ficticio deja una rama sin usar en la raíz y da la eficiencia subóptima ${decEs(wasteful, 2)}.`,
          `Start with the three smallest nodes, including the dummy. The merges are $${plus(first?.parts ?? [], 'en')}=0.2$, then $${plus(second?.parts ?? [], 'en')}=0.5$, and finally $${plus(third?.parts ?? [], 'en')}=1$. Skipping the dummy leaves an unused branch at the root and gives the suboptimal efficiency ${wasteful.toFixed(2)}.`,
        ),
        result: t(
          `Las longitudes de las palabras código son ${[...code.lengths].sort().join(', ')}.`,
          `Code word lengths are ${[...code.lengths].sort().join(', ')}.`,
        ),
      },
      {
        title: t('Calcular la longitud media', 'Compute average length'),
        body: t(
          `Cada símbolo paga un dígito por cada agrupación por encima de él, así que sumar las probabilidades de los nodos internos da $\\bar l = 0{,}2 + 0{,}5 + 1 = ${mean.toFixed(1).replace('.', '{,}')}$ dígitos ternarios por símbolo.`,
          `Each symbol pays one digit for every merge above it, so summing the internal-node probabilities gives $\\bar l = 0.2 + 0.5 + 1 = ${mean.toFixed(1)}$ ternary digits per symbol.`,
        ),
        result: t(
          `$\\bar l = ${mean.toFixed(1).replace('.', '{,}')}$ dígitos ternarios por símbolo.`,
          `$\\bar l = ${mean.toFixed(1)}$ ternary digits per symbol.`,
        ),
      },
      {
        title: t(
          'Pasar la entropía a dígitos ternarios',
          'Convert entropy to ternary digits',
        ),
        body: t(
          `La entropía de la fuente es $H = ${h.toFixed(3).replace('.', '{,}')}$ bits. Como cada dígito ternario transporta como mucho $\\log_2 3 = 1{,}585$ bits, la cota inferior es $H/\\log_2 3 = ${h.toFixed(3).replace('.', '{,}')}/1{,}585 = ${(h / Math.log2(3)).toFixed(3).replace('.', '{,}')}$ dígitos ternarios. Olvidar dividir por $\\log_2 3$ daría $${(h / mean).toFixed(2).replace('.', '{,}')} > 1$.`,
          `The source entropy is $H = ${h.toFixed(3)}$ bits. Because one ternary digit carries at most $\\log_2 3 = 1.585$ bits, the lower bound is $H/\\log_2 3 = ${h.toFixed(3)}/1.585 = ${(h / Math.log2(3)).toFixed(3)}$ ternary digits. Forgetting to divide by $\\log_2 3$ yields $${(h / mean).toFixed(2)} > 1$.`,
        ),
        result: t(
          `$H/\\log_2 3 = ${(h / Math.log2(3)).toFixed(3).replace('.', '{,}')}$ dígitos ternarios por símbolo.`,
          `$H/\\log_2 3 = ${(h / Math.log2(3)).toFixed(3)}$ ternary digits per symbol.`,
        ),
      },
      {
        title: t('Calcular la eficiencia', 'Compute efficiency'),
        body: t(
          `$\\eta = ${(h / Math.log2(3)).toFixed(3).replace('.', '{,}')}/${mean.toFixed(1).replace('.', '{,}')} = ${eta.toFixed(3).replace('.', '{,}')}$, que es la opción b). La opción c) es la eficiencia del código de Huffman binario para la misma fuente.`,
          `$\\eta = ${(h / Math.log2(3)).toFixed(3)}/${mean.toFixed(1)} = ${eta.toFixed(3)}$, which is option b). Option c) is the binary Huffman efficiency for the same source.`,
        ),
        result: t(
          `$\\eta = ${eta.toFixed(3).replace('.', '{,}')}$ (opción b).`,
          `$\\eta = ${eta.toFixed(3)}$ (option b).`,
        ),
      },
    ],
  }
}
