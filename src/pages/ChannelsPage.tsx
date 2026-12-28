import { useMemo } from 'react'
import { ExamStepper } from '@/components/ExamStepper.tsx'
import { ChannelExplorer } from '@/components/figures/ChannelExplorer.tsx'
import { NoiseCloud } from '@/components/figures/NoiseCloud.tsx'
import { RateMap } from '@/components/figures/RateMap.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { regimeExam } from '@/content/regime-exam.tsx'
import { useLocale } from '@/lib/locale-context.ts'

const MATRICES = [
  {
    nameEn: 'Equal rows',
    nameEs: 'Filas iguales',
    es: 'capacidad nula',
    texEn: '\\begin{pmatrix}0.3&0.7\\\\0.3&0.7\\end{pmatrix}',
    texEs: '\\begin{pmatrix}0{,}3&0{,}7\\\\0{,}3&0{,}7\\end{pmatrix}',
    capacityEn: '0',
    capacityEs: '0',
    whyEn:
      'Every input produces the same output distribution, so $Y$ is independent of $X$.',
    whyEs:
      'Toda entrada produce la misma distribución de salida, así que $Y$ es independiente de $X$.',
  },
  {
    nameEn: 'One entry per row',
    nameEs: 'Un valor por fila',
    es: 'determinista',
    texEn: '\\begin{pmatrix}1&0\\\\1&0\\\\0&1\\end{pmatrix}',
    texEs: '\\begin{pmatrix}1&0\\\\1&0\\\\0&1\\end{pmatrix}',
    capacityEn: '\\log_2 2=1',
    capacityEs: '\\log_2 2=1',
    whyEn:
      'The input determines the output, so $H(Y\\mid X)=0$. Count the reachable outputs (here 2) and take $\\log_2$.',
    whyEs:
      'La entrada determina la salida, así que $H(Y\\mid X)=0$. Cuenta las salidas alcanzables (aquí 2) y toma $\\log_2$.',
  },
  {
    nameEn: 'One entry per column',
    nameEs: 'Un valor por columna',
    es: 'sin pérdida',
    texEn:
      '\\begin{pmatrix}\\tfrac12&\\tfrac12&0&0\\\\0&0&\\tfrac14&\\tfrac34\\end{pmatrix}',
    texEs:
      '\\begin{pmatrix}\\tfrac12&\\tfrac12&0&0\\\\0&0&\\tfrac14&\\tfrac34\\end{pmatrix}',
    capacityEn: '\\log_2|\\mathcal X|',
    capacityEs: '\\log_2|\\mathcal X|',
    whyEn: 'Each output comes from a unique input, so $H(X\\mid Y)=0$.',
    whyEs: 'Cada salida procede de una única entrada, así que $H(X\\mid Y)=0$.',
  },
  {
    nameEn: 'Permuted rows and columns',
    nameEs: 'Filas y columnas permutadas',
    es: 'simétrico',
    texEn:
      '\\begin{pmatrix}0.7&0.2&0.1\\\\0.1&0.7&0.2\\\\0.2&0.1&0.7\\end{pmatrix}',
    texEs:
      '\\begin{pmatrix}0{,}7&0{,}2&0{,}1\\\\0{,}1&0{,}7&0{,}2\\\\0{,}2&0{,}1&0{,}7\\end{pmatrix}',
    capacityEn: '\\log_2|\\mathcal Y|-H(\\text{row})',
    capacityEs: '\\log_2|\\mathcal Y|-H(\\text{fila})',
    whyEn:
      'Every row has the same entropy, and a uniform input yields a uniform output.',
    whyEs:
      'Todas las filas tienen la misma entropía y una entrada uniforme produce una salida uniforme.',
  },
]

export function ChannelsPage() {
  const { locale, t } = useLocale()
  const toc = useMemo(
    (): readonly TocEntry[] => [
      {
        id: 'capacity',
        title:
          locale === 'es'
            ? 'Información mutua y capacidad'
            : 'Mutual information and capacity',
      },
      {
        id: 'matrices',
        title:
          locale === 'es'
            ? 'Leer una matriz de canal'
            : 'Reading a channel matrix',
      },
      {
        id: 'noise',
        title:
          locale === 'es' ? 'Ruido en bloques largos' : 'Noise in long blocks',
      },
      {
        id: 'theorem',
        title:
          locale === 'es'
            ? 'Teorema de codificación de Shannon'
            : "Shannon's coding theorem",
      },
      {
        id: 'exam',
        title: locale === 'es' ? 'Pregunta tipo examen' : 'Exam-style question',
      },
    ],
    [locale],
  )
  const problem = useMemo(() => regimeExam(locale), [locale])

  return (
    <LessonLayout entries={toc}>
      <LessonHeader title={t('Capacidad de canal', 'Channel capacity')}>
        <MathText
          text={t(
            'Un canal binario simétrico invierte al azar el 10% de los bits. Como el receptor desconoce qué bits han cambiado, cada uso del canal transporta como mucho 0,531 bits de información, muy por debajo de 0,9.',
            'A binary symmetric channel flips 10% of bits at random. Because the receiver cannot tell which bits flipped, each channel use carries at most 0.531 bits of information, well below 0.9.',
          )}
        />
      </LessonHeader>

      <Section
        id="capacity"
        title={t(
          'Información mutua y capacidad',
          'Mutual information and capacity',
        )}
      >
        <P>
          <MathText
            text={t(
              'El diagrama izquierdo muestra las probabilidades de transición de la entrada $X$ a la salida $Y$, y la curva representa la información mutua $I(X;Y)$ que sobrevive según la distribución de entrada. Su máximo es la capacidad del canal $C$, en bits por uso.',
              'The left diagram shows transition probabilities from input $X$ to output $Y$, and the curve plots the surviving mutual information $I(X;Y)$ across input distributions. Its peak is the channel capacity $C$, in bits per channel use.',
            )}
          />
        </P>
        <ChannelExplorer />
        <P>
          <MathText
            text={t(
              'La barra divide la entropía de salida $H(Y)$ en dos partes: en verde aparece la información mutua $I(X;Y)$ que llega desde la entrada, y en oro la entropía de ruido $H(Y\\mid X)$ que añade el canal. Al maximizar sobre todas las distribuciones de entrada, $C=\\max_{p(x)} I(X;Y)$ depende únicamente del canal.',
              'The bar splits the output entropy $H(Y)$ into two parts. Green is the mutual information $I(X;Y)$ carrying the input, and gold is the noise entropy $H(Y\\mid X)$ added by the channel. Maximizing over all input distributions makes $C=\\max_{p(x)} I(X;Y)$ a property of the channel alone.',
            )}
          />
        </P>
        <P>
          {locale === 'es' ? (
            'Estos modelos carecen de memoria, de modo que cada bit se altera con independencia de los anteriores. Cuando un canal real sufre ráfagas de errores seguidos, el entrelazado escribe los bits en una tabla por filas y los transmite por columnas. Así, una ráfaga de longitud no superior al número de filas afecta como mucho a un bit por fila.'
          ) : (
            <>
              These models are memoryless, so each bit is corrupted
              independently of previous bits. When real channels suffer bursts
              of consecutive errors, interleaving (<Es>entrelazado</Es>) writes
              bits into a table by rows and sends them by columns. A burst no
              longer than the number of rows then affects at most one bit in
              each row.
            </>
          )}
        </P>
      </Section>

      <Section
        id="matrices"
        title={t('Leer una matriz de canal', 'Reading a channel matrix')}
      >
        <P>
          <MathText
            text={t(
              'La fila $x$ de la matriz de transición enumera $p(y\\mid x)$ para cada salida $y$. Cuatro formas de matriz dan la capacidad a simple vista.',
              'Row $x$ of the transition matrix lists $p(y\\mid x)$ for each output $y$. Four matrix patterns give the capacity by inspection.',
            )}
          />
        </P>
        <ul className="border-t border-rule-strong">
          {MATRICES.map((m) => (
            <li
              key={m.nameEn}
              className="grid items-center gap-x-8 gap-y-2 border-b border-rule py-4 sm:grid-cols-[13rem_1fr]"
            >
              <MathText
                text={`$${locale === 'es' ? m.texEs : m.texEn}$`}
                className="text-ink"
              />
              <div>
                <p className="text-[1.1rem] font-semibold text-ink">
                  {locale === 'es' ? m.nameEs : m.nameEn}{' '}
                  <span className="font-normal text-mute">
                    ({locale === 'es' ? m.es : <Es>{m.es}</Es>})
                  </span>
                </p>
                <p className="mt-0.5">
                  <MathText
                    text={
                      locale === 'es'
                        ? `$C=${m.capacityEs}$. ${m.whyEs}`
                        : `$C=${m.capacityEn}$. ${m.whyEn}`
                    }
                  />
                </p>
              </div>
            </li>
          ))}
        </ul>
        <P>
          <MathText
            text={t(
              'Si las filas son permutaciones unas de otras y todas las columnas suman lo mismo, el canal es débilmente simétrico y sigue valiendo $\\log_2|\\mathcal Y|-H(\\text{fila})$. En cualquier canal discreto, $C\\le\\min(\\log_2|\\mathcal X|,\\log_2|\\mathcal Y|)$.',
              'If the rows are permutations of each other and every column sums to the same total, the channel is weakly symmetric and $\\log_2|\\mathcal Y|-H(\\text{row})$ still holds. For any discrete channel, $C\\le\\min(\\log_2|\\mathcal X|,\\log_2|\\mathcal Y|)$.',
            )}
          />
        </P>
      </Section>

      <Section
        id="noise"
        title={t('Ruido en bloques largos', 'Noise in long blocks')}
      >
        <P>
          {t(
            'Con 10 bits y probabilidad de inversión 0,1, un único error es el resultado más probable. Con 1000 bits, la proporción de bits invertidos se concentra muy cerca de 0,1 aunque cada inversión siga siendo aleatoria.',
            'With 10 bits and flip probability 0.1, one flip is the most likely outcome. At 1000 bits, the fraction of flipped bits clusters tightly around 0.1 even though each individual flip remains random.',
          )}
        </P>
        <NoiseCloud />
        <P>
          <MathText
            text={t(
              'Cada palabra código cae dentro de una nube de ruido de unas $2^{n\\,h(p)}$ salidas típicas entre las $2^n$ secuencias posibles. Mantener esas nubes disjuntas permite como mucho $2^n/2^{n\\,h(p)}=2^{n(1-h(p))}$ palabras código. El exponente es $nC$, con $C=1-h(p)$, lo que acota cualquier tasa fiable $R=k/n$ por debajo de $C$.',
              'Each code word lands inside a noise cloud of roughly $2^{n\\,h(p)}$ likely output strings out of $2^n$ total strings. Keeping those clouds disjoint allows at most $2^n/2^{n\\,h(p)}=2^{n(1-h(p))}$ code words. The exponent is $nC$, where $C=1-h(p)$, which caps the reliable rate $R=k/n$ below $C$.',
            )}
          />
        </P>
      </Section>

      <Section
        id="theorem"
        title={t(
          'Teorema de codificación de Shannon',
          "Shannon's coding theorem",
        )}
      >
        <P>
          {t(
            'Empaquetar nubes de ruido da una cota superior, y el teorema de codificación de canal de Shannon demuestra que esa cota es alcanzable. Para cualquier tasa por debajo de la capacidad, existen códigos lo bastante largos que hacen la probabilidad de error tan pequeña como se quiera. Por encima de la capacidad, la transmisión fiable es imposible. La región sombreada en verde cubre todas las tasas por debajo de C.',
            "Packing noise clouds gives an upper bound, and Shannon's channel coding theorem proves that bound is achievable. For any rate below capacity, sufficiently long codes make the error probability arbitrarily small. Above capacity, reliable transmission is impossible. The shaded green region covers every rate below C.",
          )}
        </P>
        <RateMap />
        <P>
          <MathText
            text={t(
              'Los códigos de repetición (oro) reducen la probabilidad de error a costa de llevar la tasa hacia cero. Los códigos de Hamming más largos (carmín) acercan la tasa a 1, pero con ruido moderado su tasa de error crece con la longitud del bloque porque siguen corrigiendo un único error por bloque. Al aumentar $p$, la línea de capacidad se desplaza a la izquierda y cada punto queda hueco en cuanto su tasa supera $C$. Por debajo de $C$, el teorema de Shannon garantiza que existen códigos fiables sin dar una construcción concreta.',
              "Repetition codes (gold) lower error probability while pushing the rate toward zero. Longer Hamming codes (rose) raise the rate toward 1, yet under mild noise their error rate climbs with block length because they still correct only one flip per block. As $p$ increases, the capacity line moves left and each point becomes hollow once its rate exceeds $C$. Below $C$, Shannon's theorem guarantees reliable codes exist without giving a construction.",
            )}
          />
        </P>
        <P>
          <MathText
            text={t(
              'La codificación de fuente y la de canal se separan sin pérdida de generalidad. Una fuente de entropía $H$ que emite $v_s$ símbolos por segundo cabe por un canal usado $v_c$ veces por segundo siempre que $H\\,v_s < C\\,v_c$. La codificación de fuente elimina la redundancia sin estructura hasta llegar a $H$, y la de canal añade redundancia estructurada para que el receptor corrija los errores.',
              'Source coding and channel coding separate cleanly. A source of entropy $H$ emitting $v_s$ symbols per second fits through a channel used $v_c$ times per second whenever $H\\,v_s < C\\,v_c$. Source coding strips unstructured redundancy down to $H$, and channel coding adds structured redundancy so the receiver can undo errors.',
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
