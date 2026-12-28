import type { ExamProblem } from '@/components/ExamStepper.tsx'
import {
  codeFromWords,
  decode,
  encode,
  type BlockCode,
} from '@/domain/block-code.ts'
import { flip, parseBits, showBits, type BitMatrix } from '@/domain/gf2.ts'
import { translator, type Locale } from '@/lib/locale-context.ts'

const WORDS = ['110011', '011101', '111000'].map(parseBits)
const RECEIVED = parseBits('011011')

function given(): BlockCode {
  const code = codeFromWords(WORDS)
  if (code === null) throw new Error('the words must give a systematic code')
  return code
}

const code = given()
const out = decode(code, RECEIVED)
const user = showBits(out.word.slice(0, code.k))
const position = out.error.indexOf(1) + 1

/** The user bits after flipping the column that matches some other syndrome. */
function misread(syndrome: string): string {
  const at = code.H[0]?.findIndex(
    (_, j) => code.H.map((row) => row[j] ?? 0).join('') === syndrome,
  )
  return showBits(
    RECEIVED.map((b, i) => (i === at ? flip(b) : b)).slice(0, code.k),
  )
}

const matrixTex = (m: BitMatrix) =>
  `\\begin{pmatrix}${m.map((r) => r.join('&')).join('\\\\')}\\end{pmatrix}`
const row = (x: string) => showBits(encode(code, parseBits(x)))

export function syndromeExam(locale: Locale = 'es'): ExamProblem {
  const t = translator(locale)
  return {
    id: 'syndrome',
    source: t(
      'Pregunta tipo examen sobre decodificación por síndrome',
      'Exam-style question on syndrome decoding',
    ),
    statement: `Un código binario lineal y sistemático $Cod(6,3)$, con los dígitos de usuario en las tres primeras posiciones, contiene las palabras 110011, 011101 y 111000. Se recibe $z=${showBits(RECEIVED)}$ y el decodificador corrige por síndrome. ¿Qué mensaje entrega al usuario?`,
    options: [
      showBits(RECEIVED.slice(0, code.k)),
      misread([...showBits(out.syndrome)].reverse().join('')),
      user,
      'Ninguna de las otras respuestas es cierta',
    ],
    answer: 2,
    hint: t(
      'El error puede caer en los tres primeros bits recibidos. Reconstruye $G$ a partir de las tres palabras dadas, obtén $H$ y calcula el síndrome.',
      'The error may sit inside the first three received bits. Reconstruct $G$ from the three given words, derive $H$, and compute the syndrome.',
    ),
    steps: [
      {
        title: t('Reconstruir G', 'Reconstruct G'),
        body: t(
          `En un código lineal, sumar módulo 2 dos palabras código produce otra palabra código. $111000+011101=${row('100')}$ empieza por 100 (fila 1 de $G$), $111000+110011=${row('001')}$ empieza por 001 (fila 3), y sumar la fila 1 a $110011$ da $${row('010')}$ (fila 2).`,
          `In a linear code, XORing any two code words yields another code word. $111000+011101=${row('100')}$ starts with 100 (row 1 of $G$), $111000+110011=${row('001')}$ starts with 001 (row 3), and adding row 1 to $110011$ gives $${row('010')}$ (row 2).`,
        ),
        result: `$G=${matrixTex(code.G)}$`,
      },
      {
        title: t('Formar H a partir de G', 'Form H from G'),
        body: t(
          `Para $G=(I\\mid P)$ en forma sistemática, la matriz de control de paridad es $H=(P^{\\mathsf T}\\mid I)$. Las filas de $P$ pasan a ser las tres primeras columnas de $H$.`,
          `For systematic $G=(I\\mid P)$, the parity-check matrix is $H=(P^{\\mathsf T}\\mid I)$. The rows of $P$ become the first three columns of $H$.`,
        ),
        result: `$H=${matrixTex(code.H)}$`,
      },
      {
        title: t('Calcular el síndrome', 'Compute the syndrome'),
        body: t(
          `Multiplica $z=${showBits(RECEIVED)}$ por $H^{\\mathsf T}$ módulo 2. De arriba abajo, las tres sumas de paridad valen ${out.syndrome.join(', ')}.`,
          `Multiply $z=${showBits(RECEIVED)}$ by $H^{\\mathsf T}$ modulo 2. Reading top to bottom, the three check sums are ${out.syndrome.join(', ')}.`,
        ),
        result: `$s=z\\,H^{\\mathsf T}=${showBits(out.syndrome)}$`,
      },
      {
        title: t('Localizar y corregir el error', 'Locate and flip the error'),
        body: t(
          `Leída de arriba abajo, la columna ${position} de $H$ coincide con ${showBits(out.syndrome)}. Como todas las columnas son distintas y no nulas, el código corrige cualquier error simple. Invertir el bit ${position} da $${showBits(out.word)}$, cuyos tres primeros bits son el mensaje.`,
          `Reading downwards, column ${position} of $H$ matches ${showBits(out.syndrome)}. Because all columns are distinct and nonzero, the code corrects any single error. Flipping bit ${position} produces $${showBits(out.word)}$, whose first three bits are the message.`,
        ),
        result: t(
          `El mensaje decodificado es ${user} (opción c).`,
          `Decoded message is ${user} (option c).`,
        ),
      },
      {
        title: t('Comprobar los distractores', 'Check the distractors'),
        body: t(
          'La opción a) copia los tres primeros bits recibidos sin corregirlos. La opción b) lee el síndrome al revés e invierte un bit que era correcto.',
          'Option a) copies the first three received bits without correcting them. Option b) reads the syndrome upside down and flips a valid bit.',
        ),
        result: t('Opción c).', 'Option c).'),
      },
    ],
  }
}
