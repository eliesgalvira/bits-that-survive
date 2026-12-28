import { useMemo } from 'react'
import { ExamStepper } from '@/components/ExamStepper.tsx'
import { ErrorRemainder } from '@/components/figures/ErrorRemainder.tsx'
import { PolyDivision } from '@/components/figures/PolyDivision.tsx'
import { StateCycles } from '@/components/figures/StateCycles.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { registerExam } from '@/content/register-exam.tsx'
import { useLocale } from '@/lib/locale-context.ts'

export function CyclicCodesPage() {
  const { locale, t } = useLocale()
  const toc = useMemo(
    (): readonly TocEntry[] => [
      {
        id: 'division',
        title:
          locale === 'es'
            ? 'Codificación por división'
            : 'Encoding by division',
      },
      {
        id: 'errors',
        title: locale === 'es' ? 'Errores y restos' : 'Errors and remainders',
      },
      {
        id: 'registers',
        title:
          locale === 'es' ? 'Registros de desplazamiento' : 'Shift registers',
      },
      {
        id: 'exam',
        title: locale === 'es' ? 'Pregunta tipo examen' : 'Exam-style question',
      },
    ],
    [locale],
  )
  const problem = useMemo(() => registerExam(locale), [locale])

  return (
    <LessonLayout entries={toc}>
      <LessonHeader title={t('Códigos cíclicos', 'Cyclic codes')}>
        <MathText
          text={t(
            'Representar 1011 como el polinomio $D^3+D+1$ condensa todo un código de bloque en un único polinomio generador $g(D)$. Las palabras código válidas son múltiplos de $g(D)$, de modo que una sola división módulo 2 calcula la redundancia y comprueba las tramas recibidas.',
            'Representing 1011 as the polynomial $D^3+D+1$ packs an entire block code into one generator $g(D)$. Valid code words are multiples of $g(D)$, so one modulo-2 division both computes parity bits and checks received frames.',
          )}
        />
      </LessonHeader>

      <Section
        id="division"
        title={t('Codificación por división', 'Encoding by division')}
      >
        <P>
          <MathText
            text={t(
              'Cada bit es el coeficiente de una potencia de $D$, con la potencia más alta a la izquierda. Multiplicar el mensaje $X(D)$ por $D^r$ lo desplaza $r=\\deg g(D)$ posiciones a la izquierda para reservar los huecos de paridad. Avanza por la división módulo 2 (donde sumar y restar son ambos XOR) para obtener el resto.',
              'Each bit is the coefficient of a power of $D$, highest power on the left. Multiplying the message $X(D)$ by $D^r$ shifts it left by $r=\\deg g(D)$ places to reserve parity positions. Step through the modulo-2 division (where addition and subtraction are both XOR) to obtain the remainder.',
            )}
          />
        </P>
        <PolyDivision />
        <P>
          <MathText
            text={t(
              'La palabra transmitida es $Y(D)=D^rX(D)+R(D)$, donde $R(D)=D^rX(D)\\bmod g(D)$. El receptor divide $Z(D)=Y(D)+e(D)$ entre $g(D)$. Como $g(D)$ divide a $Y(D)$, el resto vale $e(D)\\bmod g(D)$, un síndrome que solo depende del patrón de error. Los CRC estándar funcionan exactamente igual.',
              'The transmitted word is $Y(D)=D^rX(D)+R(D)$, where $R(D)=D^rX(D)\\bmod g(D)$. The receiver divides $Z(D)=Y(D)+e(D)$ by $g(D)$. Because $g(D)$ divides $Y(D)$, the remainder is $e(D)\\bmod g(D)$, a syndrome that depends only on the error pattern. Standard CRCs work the exact same way.',
            )}
          />
        </P>
        <P>
          <MathText
            text={t(
              'Siempre que $g(D)$ divide a $D^n+1$, rotar cíclicamente cualquier palabra código de longitud $n$ da otra palabra código, lo que hace que el código sea cíclico. Para $D^3+D+1$ esto ocurre en $n=7$, generando el código de Hamming $(7,4)$. En general, un polinomio primitivo de grado $r$ genera el código de Hamming de longitud $2^r-1$.',
              'Whenever $g(D)$ divides $D^n+1$, cyclically rotating any length-$n$ code word produces another code word, making the code cyclic. For $D^3+D+1$ this happens at $n=7$, yielding the Hamming $(7,4)$ code. In general, a primitive polynomial of degree $r$ generates the Hamming code of length $2^r-1$.',
            )}
          />
        </P>
      </Section>

      <Section
        id="errors"
        title={t('Errores y restos', 'Errors and remainders')}
      >
        <P>
          <MathText
            text={t(
              'Un patrón de error $e(D)$ pasa inadvertido siempre que es múltiplo de $g(D)$. Empieza con dos bits invertidos separados 7 posiciones, o pulsa bits sueltos para comprobar qué patrones dividen exactamente. Las filas sombreadas marcan cada regla de detección que se aplica al patrón actual.',
              'An error pattern $e(D)$ goes undetected whenever it is a multiple of $g(D)$. Start with two flipped bits 7 places apart, or toggle individual bits to test which patterns divide evenly. Shaded rows highlight every detection rule that applies to the current pattern.',
            )}
          />
        </P>
        <ErrorRemainder />
        <P>
          {locale === 'es' ? (
            <MathText text="Una ráfaga de longitud $b$ va desde su primer bit invertido hasta el último, con cualquier combinación de bits en medio. Un detector habitual usa $g(D)=(D+1)\,p(D)$ con $p(D)$ primitivo de grado $m$. Hasta longitud $2^m-1$, detecta todos los errores simples, dobles y triples, cualquier número impar de errores y toda ráfaga de longitud hasta $m+1$." />
          ) : (
            <>
              <MathText text="A burst (" />
              <Es>ráfaga</Es>
              <MathText text=") of length $b$ runs from its first flipped bit to its last, with arbitrary bits in between. A standard detector uses $g(D)=(D+1)\,p(D)$ with $p(D)$ primitive of degree $m$. Up to length $2^m-1$, it detects all 1-, 2-, and 3-bit errors, every odd number of errors, and every burst up to length $m+1$." />
            </>
          )}
        </P>
      </Section>

      <Section
        id="registers"
        title={t('Registros de desplazamiento', 'Shift registers')}
      >
        <P>
          <MathText
            text={t(
              'Un registro de desplazamiento con realimentación ejecuta la reducción módulo $c(D)$ en hardware. En cada pulso, los bits se desplazan una celda a la izquierda (multiplicando por $D$), y un 1 que sale de la celda más a la izquierda se realimenta en cada toma de $c(D)$. Los anillos muestran los ciclos de estados. Pulsa cualquier estado para fijarlo como $S_0(D)$.',
              'A feedback shift register performs reduction modulo $c(D)$ in hardware. On each tick, bits shift one cell left (multiplying by $D$), and a 1 leaving the leftmost cell feeds back into every tap of $c(D)$. The rings show the state cycles. Click any state to set it as $S_0(D)$.',
            )}
          />
        </P>
        <StateCycles />
        <P>
          <MathText
            text={t(
              'Este circuito es un LFSR. Como el estado todo ceros permanece en cero, el periodo máximo es $2^r-1$ y se alcanza cuando $c(D)$ es primitivo. Para avanzar $N$ iteraciones, reduce $N$ módulo el periodo. Sumar las salidas de dos registros produce un periodo igual al mínimo común múltiplo de sus periodos siempre que sus polinomios no compartan factores.',
              'This circuit is an LFSR. Because the all-zero state stays at zero, the maximum possible period is $2^r-1$, reached when $c(D)$ is primitive. To jump $N$ ticks ahead, reduce $N$ modulo the period. Summing the outputs of two registers yields a period equal to the least common multiple of their periods whenever their polynomials share no factor.',
            )}
          />
        </P>
        <P>
          <MathText
            text={t(
              'Todo estado pertenece a un ciclo cuando el término independiente de $c(D)$ es 1. Si falta, $D$ divide a $c(D)$ y algunos estados iniciales son transitorios. Para $c(D)=D(D^3+D+1)$ con $S_0(D)=1$, los estados avanzan $1, D, D^2, D^3, \\ldots$ y la iteración 8 vuelve a $D$ (iteración 1) en lugar de a 1. El periodo es 7, así que al reducir $N$ módulo 7 hay que aterrizar en la iteración 1 o posterior.',
              'Every state belongs to a cycle when the constant term of $c(D)$ is 1. Without it, $D$ divides $c(D)$ and some starting states are transient. For $c(D)=D(D^3+D+1)$ with $S_0(D)=1$, states advance $1, D, D^2, D^3, \\ldots$ and tick 8 returns to $D$ (tick 1) instead of 1. The period is 7, so reducing $N$ modulo 7 must land at or above tick 1.',
            )}
          />
        </P>
        <P>
          <MathText
            text={t(
              'Los ciclos largos de un LFSR parecen pseudoaleatorios, pero un único registro es fácil de invertir por ser lineal. Leyendo los primeros $r$ bits de salida subrayados como $O(D)$ (potencia más alta a la izquierda), multiplicando por $c(D)$ y conservando los términos desde $D^r$ hacia arriba desplazados $r$ posiciones hacia abajo se recupera $S_0(D)$. Para $c(D)=D^3+D^2+1$ y salida 111, $(D^2+D+1)\\,c(D)=D^5+D+1$, de modo que $S_0(D)=D^2$. Si ningún registro más corto genera la misma secuencia, $2r$ bits de salida determinan además las conexiones de realimentación.',
              'Long LFSR cycles look pseudorandom, yet a single register is easy to invert because it is linear. Reading the first $r$ underlined output bits as $O(D)$ (highest power first), multiplying by $c(D)$, and keeping terms from $D^r$ upward shifted down by $r$ recovers $S_0(D)$. For $c(D)=D^3+D^2+1$ and output 111, $(D^2+D+1)\\,c(D)=D^5+D+1$, so $S_0(D)=D^2$. If no shorter register produces the same sequence, $2r$ output bits also determine the feedback taps.',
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
