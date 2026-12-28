import { useMemo } from 'react'
import { ExamStepper } from '@/components/ExamStepper.tsx'
import { ConvolutionalEncoder } from '@/components/figures/ConvolutionalEncoder.tsx'
import { FreeDistance } from '@/components/figures/FreeDistance.tsx'
import { ViterbiWalk } from '@/components/figures/ViterbiWalk.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { viterbiExam } from '@/content/viterbi-exam.tsx'
import { useLocale } from '@/lib/locale-context.ts'

export function ConvolutionalCodesPage() {
  const { locale, t } = useLocale()
  const toc = useMemo(
    (): readonly TocEntry[] => [
      {
        id: 'encoder',
        title:
          locale === 'es'
            ? 'Codificador y estados'
            : 'Encoder and state diagram',
      },
      {
        id: 'viterbi',
        title:
          locale === 'es' ? 'Decodificación de Viterbi' : 'Viterbi decoding',
      },
      {
        id: 'free',
        title: locale === 'es' ? 'Distancia libre' : 'Free distance',
      },
      {
        id: 'exam',
        title: locale === 'es' ? 'Pregunta tipo examen' : 'Exam-style question',
      },
    ],
    [locale],
  )
  const problem = useMemo(() => viterbiExam(locale), [locale])

  return (
    <LessonLayout entries={toc}>
      <LessonHeader title={t('Códigos convolucionales', 'Convolutional codes')}>
        {t(
          'Un codificador convolucional protege un flujo continuo sin trocearlo en bloques independientes. Cada par de salida depende de la entrada actual y de los últimos bits en memoria, y el algoritmo de Viterbi recupera el camino válido más cercano en el diagrama de trellis.',
          'A convolutional encoder protects a continuous stream without cutting it into independent blocks. Each output pair depends on the current input and the last few bits in memory, and the Viterbi algorithm recovers the closest valid path through the trellis.',
        )}
      </LessonHeader>

      <Section
        id="encoder"
        title={t(
          'Codificador y diagrama de estados',
          'Encoder and state diagram',
        )}
      >
        <P>
          <MathText
            text={t(
              'El bit rodeado es la entrada actual $U$, y las celdas verdes guardan las entradas anteriores, empezando por la más reciente. Cada sumador aplica XOR sobre las celdas conectadas para emitir un bit de salida antes de que el registro se desplace a la derecha. Junto al circuito, el diagrama de estados muestra el mismo instante como una arista etiquetada entrada/salida, con flechas discontinuas para la entrada 0.',
              'The circled bit is the current input $U$, and the green cells hold previous inputs, newest first. Each adder XORs its tapped cells to emit one output bit before the register shifts right. Beside the circuit, the state diagram shows the same tick as an edge labeled input/output, with dashed arrows for input 0.',
            )}
          />
        </P>
        <ConvolutionalEncoder />
        <P>
          <MathText
            text={t(
              'Salen dos bits por cada bit que entra, lo que da tasa $1/2$. Añadir un cero por cada celda de memoria devuelve el registro al estado todo ceros con un pequeño coste de tasa. Como el código es lineal, cada secuencia de salida es el producto polinómico $V_j(D)=U(D)\\,g_j(D)$, donde $g_j(D)$ recoge las conexiones del sumador $j$.',
              'Two bits leave for each bit entering, giving rate $1/2$. Appending one zero per memory cell returns the register to its all-zero state at a small rate cost. Because the code is linear, each output stream is the polynomial product $V_j(D)=U(D)\\,g_j(D)$, where $g_j(D)$ lists the taps of adder $j$.',
            )}
          />
        </P>
      </Section>

      <Section
        id="viterbi"
        title={t('Decodificación de Viterbi', 'Viterbi decoding')}
      >
        <P>
          {locale === 'es' ? (
            'Dibujar los estados una vez por instante despliega el diagrama de estados en un diagrama de trellis (o diagrama de enrejado). Cada mensaje traza un camino de izquierda a derecha etiquetado con sus bits transmitidos. El número dentro de cada nodo es la menor distancia de Hamming para llegar a ese estado. Pulsa los bits recibidos arriba para introducir o quitar errores.'
          ) : (
            <>
              Drawing the states once per tick unrolls the state diagram into a
              trellis, <Es>diagrama de enrejado</Es>. Every message traces a
              path from left to right labeled by its transmitted bits. The
              number inside each node is the smallest Hamming distance to reach
              that state. Click received bits along the top to toggle errors.
            </>
          )}
        </P>
        <ViterbiWalk />
        <P>
          <MathText
            text={t(
              'En cuanto dos caminos coinciden en el mismo estado, cualquier transición futura les cuesta lo mismo. El camino con mayor distancia acumulada ya nunca puede alcanzar al otro, así que conservar un único superviviente por estado no pierde nada. Para $L$ instantes y $m$ celdas de memoria, Viterbi procesa como mucho $2^m$ estados por instante, mientras que con $m$ ceros finales hay $2^{L-m}$ mensajes posibles.',
              'Once two paths reach the same state, every future transition costs them equally. The path with the larger accumulated distance can never catch up, so keeping only the winning survivor per state loses nothing. For $L$ ticks and $m$ memory cells, Viterbi processes at most $2^m$ states per tick, whereas with $m$ trailing zeros there are $2^{L-m}$ possible messages.',
            )}
          />
        </P>
        <P>
          {locale === 'es' ? (
            <MathText text="Minimizar la distancia de Hamming equivale a decodificación de máxima verosimilitud en un canal binario simétrico con $p<\tfrac12$, donde menos errores siempre son más probables. Esto es la decodificación por decisión firme. Con ruido gaussiano blanco aditivo, un decodificador de decisión blanda evita redondear a 0 o 1 y suma las distancias cuadráticas entre las tensiones recibidas y los niveles ideales sobre el mismo trellis." />
          ) : (
            <>
              <MathText text="Minimizing Hamming distance is maximum-likelihood decoding on a binary symmetric channel with $p<\tfrac12$, where fewer flips are always more likely. This is hard-decision decoding (" />
              <Es>decisión firme</Es>
              <MathText text="). Under additive white Gaussian noise, a soft-decision decoder skips rounding to 0 or 1 and sums squared distances between received voltages and ideal levels on the same trellis." />
            </>
          )}
        </P>
      </Section>

      <Section id="free" title={t('Distancia libre', 'Free distance')}>
        <P>
          {t(
            'Un error de decodificación ocurre cuando el ruido del canal acerca la secuencia recibida a un camino distinto del enviado. Como el código es lineal, basta comparar con el camino todo ceros de la fila superior. Los desvíos resaltados salen del estado cero y vuelven a él, y el desvío de menor peso es el más fácil de confundir con todo ceros.',
            'A decoding error happens when channel noise pushes the received sequence closer to a wrong path. Because the code is linear, comparing against the all-zero path along the top is enough. Highlighted detours leave the zero state and return to it, and the lowest-weight detour is the easiest to confuse with all zeros.',
          )}
        </P>
        <FreeDistance />
        <P>
          <MathText
            text={t(
              'Ese menor peso de un desvío no nulo es la distancia libre $d_{\\text{free}}$, que desempeña el mismo papel que $d_{\\min}$ en los códigos de bloque. Siempre se corrigen hasta $\\lfloor(d_{\\text{free}}-1)/2\\rfloor$ errores, y un flujo largo resiste muchos más mientras los grupos de errores queden lo bastante separados para que el decodificador vuelva al camino correcto.',
              'That smallest nonzero detour weight is the free distance $d_{\\text{free}}$, playing the same role as $d_{\\min}$ in block codes. Up to $\\lfloor(d_{\\text{free}}-1)/2\\rfloor$ errors are always corrected, and a long stream survives many more provided error clusters stay far enough apart for the decoder to return to the true path.',
            )}
          />
        </P>
      </Section>

      <Section
        id="exam"
        title={t('Pregunta tipo examen', 'Exam-style question')}
      >
        <ExamStepper problem={problem} />
      </Section>
    </LessonLayout>
  )
}
