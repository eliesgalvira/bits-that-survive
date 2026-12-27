import type { ExamProblem } from '@/components/ExamStepper.tsx'
import {
  codeFromWords,
  decode,
  encode,
  type BlockCode,
} from '@/domain/block-code.ts'
import { flip, parseBits, showBits, type BitMatrix } from '@/domain/gf2.ts'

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

export const syndromeExam: ExamProblem = {
  id: 'syndrome',
  source: 'Exam-style question on syndrome decoding',
  statement: `Un código binario lineal y sistemático $Cod(6,3)$, con los dígitos de usuario en las tres primeras posiciones, contiene las palabras 110011, 011101 y 111000. Se recibe $z=${showBits(RECEIVED)}$ y el decodificador corrige por síndrome. ¿Qué mensaje entrega al usuario?`,
  options: [
    showBits(RECEIVED.slice(0, code.k)),
    misread([...showBits(out.syndrome)].reverse().join('')),
    user,
    'Ninguna de las otras respuestas es cierta',
  ],
  answer: 2,
  hint: 'The first three received bits may contain the error. Rebuild G from the words you know, then H, then the syndrome.',
  steps: [
    {
      title: 'Rebuild G',
      body: `Adding two code words gives another code word. $111000+011101=${row('100')}$ starts with 100, so it is the first row of $G$. $111000+110011=${row('001')}$ is the third. Adding the first row to $110011$ leaves $${row('010')}$, the second.`,
      result: `$G=${matrixTex(code.G)}$`,
    },
    {
      title: 'Turn it into H',
      body: `$G=(I\\mid P)$ and $H=(P^{\\mathsf T}\\mid I)$. The rows of $P$ become the first columns of $H$.`,
      result: `$H=${matrixTex(code.H)}$`,
    },
    {
      title: 'Compute the syndrome',
      body: `Each row of $H$ picks some bits of $z=${showBits(RECEIVED)}$ and adds them. From top to bottom, the sums are ${out.syndrome.join(', ')}.`,
      result: `$s=z\\,H^{\\mathsf T}=${showBits(out.syndrome)}$`,
    },
    {
      title: 'Find the column',
      body: `Read downwards, column ${position} of $H$ is ${showBits(out.syndrome)}. All the columns are different and none is zero, so the code corrects any single error. The decoder assumes that there was one, in bit ${position}. Flipping it gives $${showBits(out.word)}$, whose first three bits are the message.`,
      result: `The message is ${user}, option c).`,
    },
    {
      title: 'The other options',
      body: 'Option a) copies the first three bits as they arrived. Option b) matches the syndrome read from bottom to top and flips a correct bit.',
      result: 'Option c).',
    },
  ],
}
