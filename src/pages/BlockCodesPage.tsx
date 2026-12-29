import { useMemo } from 'react'
import { ExamStepper } from '@/components/ExamStepper.tsx'
import { BlockCodeWorkbench } from '@/components/figures/BlockCodeWorkbench.tsx'
import { ErrorRates } from '@/components/figures/ErrorRates.tsx'
import { HammingCube } from '@/components/figures/HammingCube.tsx'
import { SyndromeBudget } from '@/components/figures/SyndromeBudget.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { syndromeExam } from '@/content/syndrome-exam.tsx'
import { useLocale } from '@/lib/locale-context.ts'

export function BlockCodesPage() {
  const { locale, t } = useLocale()
  const toc = useMemo(
    (): readonly TocEntry[] => [
      {
        id: 'distance',
        title:
          locale === 'es'
            ? 'Distancia entre palabras'
            : 'Distance between words',
      },
      {
        id: 'matrices',
        title:
          locale === 'es'
            ? 'Generadora y paridad'
            : 'Generator and parity checks',
      },
      {
        id: 'perfect',
        title: locale === 'es' ? 'Códigos perfectos' : 'Perfect codes',
      },
      {
        id: 'rates',
        title:
          locale === 'es' ? 'Probabilidades de fallo' : 'Failure probabilities',
      },
      {
        id: 'exam',
        title: locale === 'es' ? 'Pregunta tipo examen' : 'Exam-style question',
      },
    ],
    [locale],
  )
  const problem = useMemo(() => syndromeExam(locale), [locale])

  return (
    <LessonLayout entries={toc}>
      <LessonHeader title={t('Códigos de bloque', 'Block codes')}>
        <MathText
          text={t(
            'Un código de Hamming $(7,4)$ añade 3 bits de paridad a 4 bits de mensaje para localizar y corregir cualquier error de un bit. Esas 3 comprobaciones producen $2^3 - 1 = 7$ síndromes no nulos, uno para cada posición del bloque.',
            'A Hamming $(7,4)$ code appends 3 parity bits to 4 message bits so any single-bit flip can be located and repaired. Those 3 checks yield $2^3 - 1 = 7$ nonzero syndromes, one for each position in the block.',
          )}
        />
      </LessonHeader>

      <Section
        id="distance"
        title={t('Distancia entre palabras', 'Distance between words')}
      >
        <P>
          {t(
            'Cada secuencia de 3 bits ocupa un vértice del cubo, y cada arista invierte un bit. Los puntos rellenos marcan las palabras código válidas. Pulsa cualquier vértice como secuencia recibida para ver qué palabras código quedan más cerca.',
            'Each 3-bit string sits at a corner of the cube, and each edge flips one bit. Solid dots mark valid code words. Select any corner as the received string to see which code words are closest.',
          )}
        </P>
        <HammingCube />
        <P>
          {locale === 'es' ? (
            <MathText text="La distancia de Hamming cuenta las posiciones en que difieren dos secuencias, y la distancia mínima $d_{\min}$ entre palabras código distintas fija las garantías del código. Hasta $d_{\min}-1$ errores nunca convierten una palabra código en otra y siempre se detectan. Hasta $\lfloor(d_{\min}-1)/2\rfloor$ errores dejan la palabra enviada estrictamente más cerca y se corrigen. Hasta $d_{\min}-1$ borrones dejan una única palabra código compatible. Cada cota asume que el código realiza solo esa tarea; corregir $t$ errores y recuperar $s$ borrones a la vez exige $2t+s<d_{\min}$." />
          ) : (
            <>
              <MathText text="Hamming distance counts the positions where two strings differ, and the minimum distance $d_{\min}$ between distinct code words sets what the code guarantees. Up to $d_{\min}-1$ errors cannot turn one code word into another and are always detected. Up to $\lfloor(d_{\min}-1)/2\rfloor$ errors leave the sent word strictly closest and are corrected. Up to $d_{\min}-1$ erasures (" />
              <Es>borrones</Es>
              <MathText text=") leave a unique matching code word. Each bound assumes the code performs only that task. Correcting $t$ errors and filling $s$ erasures together requires $2t+s<d_{\min}$." />
            </>
          )}
        </P>
      </Section>

      <Section
        id="matrices"
        title={t(
          'Matriz generadora y control de paridad',
          'Generator and parity checks',
        )}
      >
        <P>
          <MathText
            text={t(
              'Sin linealidad, el emisor necesitaría una tabla de $2^k$ filas para asociar cada mensaje $x$ de $k$ bits con su palabra código $y$ de $n$ bits ($x\\to y$). Como en un código lineal la suma de dos palabras código es otra palabra código, basta guardar $k$ filas base en la matriz generadora $G$ y calcular $y=xG$. En el receptor, cuando llega una secuencia $z$ con ruido (que normalmente no está en la tabla), habría que medir la distancia a las $2^k$ palabras código válidas o guardar una tabla de $2^n$ entradas ($z\\to\\hat y$) con la palabra decodificada. Con la matriz de control de paridad $H$, el síndrome $s=z\\,H^{\\mathsf T}$ reduce la búsqueda de un solo error a las $n$ columnas de $H$.',
              'Without linearity, the sender would need a $2^k$-row lookup table mapping each $k$-bit message $x$ to its $n$-bit code word $y$ ($x\\to y$). Because the sum of two code words in a linear code is another code word, storing $k$ basis rows in the generator matrix $G$ is enough to compute $y=xG$. At the receiver, when a noisy $n$-bit sequence $z$ arrives (usually not in the table), decoding would require measuring distance to all $2^k$ valid code words or storing a $2^n$-entry table ($z\\to\\hat y$) of decoded words. With the parity-check matrix $H$, the syndrome $s=z\\,H^{\\mathsf T}$ reduces single-error lookup to the $n$ columns of $H$.',
            )}
          />
        </P>
        <BlockCodeWorkbench />
        <P>
          <MathText
            text={t(
              'Como la diferencia de dos palabras código es otra palabra código, $d_{\\min}$ coincide con el peso mínimo de una palabra código no nula, y también con el menor número de columnas de $H$ que suman cero. Columnas no nulas y distintas entre sí garantizan $d_{\\min}\\ge 3$. Un código de Hamming usa las $2^r-1$ columnas no nulas de $r$ bits, con longitud de bloque $n=2^r-1$.',
              'Because the difference of two code words is another code word, $d_{\\min}$ equals the minimum weight of a nonzero code word, and also the fewest columns of $H$ that sum to zero. Distinct nonzero columns guarantee $d_{\\min}\\ge 3$. A Hamming code uses all $2^r-1$ nonzero columns of $r$ bits, giving block length $n=2^r-1$.',
            )}
          />
        </P>
        <P>
          {locale === 'es' ? (
            <MathText text="Fijar a cero algunos bits de mensaje y omitirlos produce un código acortado. Tanto $n$ como $k$ bajan en la misma cantidad, $r$ no cambia y $d_{\min}$ nunca disminuye. Suprimir en cambio bits de paridad se llama perforación: sube la tasa y puede reducir $d_{\min}$." />
          ) : (
            <>
              <MathText text="Fixing some message bits to zero and omitting them yields a shortened code (" />
              <Es>código acortado</Es>
              <MathText text="). Both $n$ and $k$ drop by the same amount, $r$ stays fixed, and $d_{\min}$ never decreases. Dropping parity bits instead is puncturing, which raises the rate and can lower $d_{\min}$." />
            </>
          )}
        </P>
      </Section>

      <Section id="perfect" title={t('Códigos perfectos', 'Perfect codes')}>
        <P>
          <MathText
            text={t(
              'Para corregir todos los patrones de hasta $e$ errores, cada patrón necesita su propio síndrome. La barra recoge los $q^{\\,n-k}$ síndromes disponibles, coloreados según el peso del error que identifica cada uno.',
              'To correct every pattern of up to $e$ errors, each pattern needs its own syndrome. The bar holds all $q^{\\,n-k}$ syndromes, colored by the error weight each one identifies.',
            )}
          />
        </P>
        <SyndromeBudget />
        <P>
          <MathText
            text={t(
              'Encajar todos los patrones corregibles dentro de los síndromes disponibles da la cota de Hamming $\\sum_{j\\le e}\\binom nj(q-1)^j\\le q^{\\,n-k}$, y un código perfecto alcanza la igualdad. Los únicos códigos lineales perfectos son los de Hamming, los de repetición binarios de longitud impar y los códigos de Golay binario y ternario. La cota de Singleton $d_{\\min}\\le n-k+1$ limita directamente la distancia. Cumplir ambas cotas no garantiza que el código exista.',
              'Fitting all correctable error patterns into the available syndromes gives the Hamming bound $\\sum_{j\\le e}\\binom nj(q-1)^j\\le q^{\\,n-k}$, and a perfect code achieves equality. The only perfect linear codes are the Hamming codes, odd-length binary repetition codes, and the binary and ternary Golay codes. The Singleton bound $d_{\\min}\\le n-k+1$ caps the distance directly. Satisfying both bounds does not guarantee that a code exists.',
            )}
          />
        </P>
      </Section>

      <Section
        id="rates"
        title={t('Probabilidades de fallo', 'Failure probabilities')}
      >
        <P>
          <MathText
            text={t(
              'El mismo código de Hamming puede trabajar como corrector de 1 error, detector de 2 errores o recuperador de 2 borrones. Tanto el detector como el recuperador de borrones tienen dos filas: la primera cuenta patrones por encima de la garantía y la segunda cuenta los fallos reales. Para $p$ pequeña, el término dominante recoge casi toda la probabilidad.',
              'The same Hamming code can operate as a 1-error corrector, a 2-error detector, or a 2-erasure decoder. The detector and erasure decoder each have two rows. The first counts patterns beyond the guarantee, and the second counts actual failures. For small $p$, the leading term captures nearly the entire probability.',
            )}
          />
        </P>
        <ErrorRates />
        <P>
          <MathText
            text={t(
              'En modo corrector, dos bits invertidos provocan siempre una palabra errónea porque todo síndrome no nulo señala una columna e invierte un tercer bit. En modo detector, la mayoría de los patrones de 3 errores dejan un síndrome no nulo y se detectan. Un error pasa inadvertido solo cuando el vector de error es en sí una palabra código no nula, y un código de Hamming tiene $A_3=n(n-1)/6$ palabras de peso 3. Tres borrones fallan de forma análoga solo cuando cubren una palabra código de peso 3. Las plantillas de exámenes anteriores usan la tercera fila, $\\binom{n}{3}p^3$, como probabilidad de error no detectado, así que ten presente esa aproximación al leer las opciones.',
              'In correction mode, two bit flips always cause a wrong word because every nonzero syndrome points to some column and flips a third bit. In detection mode, most 3-error patterns still leave a nonzero syndrome and get flagged. An error goes undetected only when the error vector itself is a nonzero code word, and a Hamming code has $A_3=n(n-1)/6$ words of weight 3. Three erasures similarly fail only when they cover a weight-3 code word. Past exam keys use the third row, $\\binom{n}{3}p^3$, as the undetected-error probability, so watch for that approximation among exam options.',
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
