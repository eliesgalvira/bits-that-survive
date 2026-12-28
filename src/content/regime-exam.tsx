import type { ExamProblem } from '@/components/ExamStepper.tsx'
import { binaryEntropy, entropy } from '@/domain/entropy.ts'
import { translator, type Locale } from '@/lib/locale-context.ts'

const P = [1 / 2, 1 / 4, 1 / 8, 1 / 8]
const SPEED = 2000
const FLIP = 0.05
const h = entropy(P)
const capacity = 1 - binaryEntropy(FLIP)
const needed = (h * SPEED) / capacity
const naive = (2 * SPEED) / capacity

export function regimeExam(locale: Locale = 'es'): ExamProblem {
  const t = translator(locale)
  const hEs = String(h).replace('.', '{,}')
  const capEs = capacity.toFixed(4).replace('.', '{,}')
  const hpEs = binaryEntropy(FLIP).toFixed(4).replace('.', '{,}')
  return {
    id: 'regime',
    source: t(
      'Pregunta tipo examen sobre regímenes de transmisión',
      'Exam-style question on transmission rates',
    ),
    statement: `Una fuente sin memoria emite ${SPEED} símbolos por segundo con probabilidades $\\{\\tfrac12,\\tfrac14,\\tfrac18,\\tfrac18\\}$. Se transmite por un canal binario simétrico de probabilidad de error $p=0{,}05$. Con los codificadores de fuente y de canal adecuados, ¿cuántos bits por segundo debe admitir el canal, como mínimo, para que la transmisión pueda ser fiable?`,
    options: [
      `${Math.round(h * SPEED)} bits/s`,
      `${Math.round(naive)} bits/s`,
      `${Math.round(needed)} bits/s`,
      'Ninguna de las otras respuestas es cierta',
    ],
    answer: 2,
    hint: t(
      'Compara el régimen de información de la fuente $H\\,v_s$ con la capacidad por segundo del canal $C\\,v_c$.',
      'Compare the source information rate $H\\,v_s$ against the channel capacity per second $C\\,v_c$.',
    ),
    steps: [
      {
        title: t(
          'Régimen de información de la fuente',
          'Source information rate',
        ),
        body: t(
          `La entropía de la fuente es $\\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3)=${hEs}$ bits por símbolo. A ${SPEED} símbolos por segundo, la fuente genera $${hEs}\\times ${SPEED}=${h * SPEED}$ bits de información por segundo. Sin comprimir, con 2 bits por símbolo se enviarían ${2 * SPEED} bits/s, y un codificador de fuente ideal elimina esos 500 bits/s sobrantes.`,
          `The source entropy is $\\tfrac12(1)+\\tfrac14(2)+\\tfrac18(3)+\\tfrac18(3)=${h}$ bits per symbol. At ${SPEED} symbols per second, the source produces $${h}\\times ${SPEED}=${h * SPEED}$ bits of information per second. Uncompressed 2-bit symbols would send ${2 * SPEED} bits/s, and an ideal source coder removes the extra 500 bits/s.`,
        ),
        result: t(
          `El régimen de la fuente es $${h * SPEED}$ bits/s.`,
          `Source rate is $${h * SPEED}$ bits/s.`,
        ),
      },
      {
        title: t('Capacidad del canal por uso', 'Channel capacity per use'),
        body: t(
          `En un canal binario simétrico, $C=1-h(p)$. Para $p=0{,}05$, $h(p)=${hpEs}$ y $C=${capEs}$ bits por uso del canal.`,
          `For a binary symmetric channel, $C=1-h(p)$. At $p=${FLIP}$, $h(p)=${binaryEntropy(FLIP).toFixed(4)}$ and $C=${capacity.toFixed(4)}$ bits per channel use.`,
        ),
        result: t(
          `$C=${capEs}$ bits por uso.`,
          `$C=${capacity.toFixed(4)}$ bits per use.`,
        ),
      },
      {
        title: t('Despejar la velocidad del canal', 'Solve for channel speed'),
        body: t(
          `La transmisión fiable exige $H\\,v_s < C\\,v_c$, donde $v_s$ es la velocidad de símbolos y $v_c$ la tasa binaria del canal. Resulta $v_c > ${h * SPEED}/${capEs} \\approx ${Math.round(needed)}$ bits/s, que es la opción c).`,
          `Reliable transmission requires $H\\,v_s < C\\,v_c$, where $v_s$ is the symbol rate and $v_c$ is the channel bit rate. That gives $v_c > ${h * SPEED}/${capacity.toFixed(4)} \\approx ${Math.round(needed)}$ bits/s, which is option c).`,
        ),
        result: t(
          `$v_c \\ge ${Math.round(needed)}$ bits/s (opción c).`,
          `$v_c \\ge ${Math.round(needed)}$ bits/s (option c).`,
        ),
      },
      {
        title: t('Comprobar los distractores', 'Check the distractors'),
        body: t(
          `La opción a) toma $H\\,v_s$ directamente, ignorando el ruido del canal. La opción b) divide la tasa sin comprimir ${2 * SPEED} entre $C$, prescindiendo de la codificación de fuente.`,
          `Option a) uses $H\\,v_s$ directly, ignoring channel noise. Option b) divides the uncompressed rate ${2 * SPEED} by $C$, skipping source compression.`,
        ),
        result: t('Opción c).', 'Option c).'),
      },
    ],
  }
}
