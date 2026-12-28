import { useMemo } from 'react'
import { ExamStepper } from '@/components/ExamStepper.tsx'
import { ArithmeticZoom } from '@/components/figures/ArithmeticZoom.tsx'
import { BlockRate } from '@/components/figures/BlockRate.tsx'
import { CodeTree } from '@/components/figures/CodeTree.tsx'
import { HuffmanTree } from '@/components/figures/HuffmanTree.tsx'
import { LengthBound } from '@/components/figures/LengthBound.tsx'
import { LzTape } from '@/components/figures/LzTape.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { huffmanExam } from '@/content/huffman-exam.tsx'
import { useLocale } from '@/lib/locale-context.ts'

export function SourceCodingPage() {
  const { locale, t } = useLocale()
  const toc = useMemo(
    (): readonly TocEntry[] => [
      {
        id: 'tree',
        title: locale === 'es' ? 'Árboles de prefijos' : 'Prefix trees',
      },
      {
        id: 'length',
        title:
          locale === 'es'
            ? 'Longitud media y entropía'
            : 'Average length and entropy',
      },
      {
        id: 'huffman',
        title: locale === 'es' ? 'Códigos de Huffman' : 'Huffman codes',
      },
      {
        id: 'blocks',
        title: locale === 'es' ? 'Extensiones de bloque' : 'Block extensions',
      },
      {
        id: 'arithmetic',
        title:
          locale === 'es' ? 'Codificación aritmética' : 'Arithmetic coding',
      },
      { id: 'lempel-ziv', title: 'Lempel-Ziv' },
      {
        id: 'exam',
        title: locale === 'es' ? 'Pregunta tipo examen' : 'Exam-style question',
      },
    ],
    [locale],
  )
  const problem = useMemo(() => huffmanExam(locale), [locale])

  return (
    <LessonLayout entries={toc}>
      <LessonHeader title={t('Codificación de fuente', 'Source coding')}>
        {t(
          'Asignar una palabra código corta a un símbolo bloquea todas las secuencias más largas que empiezan por ella. Los símbolos frecuentes reciben palabras cortas y los menos probables pueden permitirse palabras más largas.',
          'Assigning a short code word to one symbol blocks every longer string that starts with it. Frequent symbols get shorter words, while rarer symbols can afford longer ones.',
        )}
      </LessonHeader>

      <Section id="tree" title={t('Árboles de prefijos', 'Prefix trees')}>
        <P>
          {locale === 'es' ? (
            'Cada fila añade un dígito. Elegir un nodo como palabra código sombrea en oro todos sus descendientes, porque esas secuencias más largas empiezan por esa palabra. Cuando ninguna palabra código es prefijo de otra, el receptor puede emitir cada símbolo en cuanto acaba su palabra: es un código instantáneo (o prefijo).'
          ) : (
            <>
              Each row adds one digit. Choosing a node as a code word shades
              every descendant in gold because those longer strings begin with
              your word. When no code word is a prefix of another, the receiver
              can output each symbol as soon as its word finishes. Such a code
              is instantaneous, <Es>código instantáneo</Es>.
            </>
          )}
        </P>
        <CodeTree />
        <P>
          <MathText
            text={t(
              'Con $D$ dígitos, una palabra de longitud $l$ ocupa una fracción $D^{-l}$ de la anchura del árbol. Que las palabras no se solapen equivale a que quepan en una anchura total de 1, lo que da la desigualdad de Kraft $\\sum D^{-l_i} \\le 1$. El recíproco también se cumple: cualquier conjunto de longitudes con $\\sum D^{-l_i} \\le 1$ se puede asignar a palabras sin prefijos de izquierda a derecha, empezando por las más cortas.',
              "With $D$ digits, a code word of length $l$ occupies a fraction $D^{-l}$ of the tree's width. Non-overlapping words fit inside a total width of 1, giving Kraft's inequality $\\sum D^{-l_i} \\le 1$. The converse holds too. Any lengths satisfying $\\sum D^{-l_i} \\le 1$ can be assigned to prefix-free words from left to right, shortest first.",
            )}
          />
        </P>
        <P>
          {locale === 'es' ? (
            'La desigualdad de Kraft solo comprueba las longitudes, así que un código con solapamientos como el ejemplo ambiguo puede sumar igualmente 1. McMillan demostró que todo código de decodificación única satisface esa misma desigualdad (Kraft-McMillan). Renunciar a la condición de prefijo nunca permite lograr una longitud media menor.'
          ) : (
            <>
              Kraft&apos;s inequality checks only word lengths, so a colliding
              code like the ambiguous example can still sum to 1. McMillan
              proved that every uniquely decodable code,{' '}
              <Es>de decodificación única</Es>, also satisfies that same bound.
              Dropping the prefix-free condition never allows shorter average
              lengths.
            </>
          )}
        </P>
        <P>
          <MathText
            text={t(
              'Cuando una palabra código es prefijo de otra, el test de sufijos de Sardinas-Patterson comprueba si hay ambigüedad. El primer conjunto $S_1$ reúne todos los sufijos sobrantes al quitar una palabra más corta del principio de otra más larga. Cada conjunto siguiente $S_{k+1}$ repite esa comparación entre $S_k$ y el código en ambos sentidos. Si algún $S_k$ contiene una palabra del código, existe alguna secuencia con dos lecturas. Si $S_k$ queda vacío o repite un conjunto anterior, el código es de decodificación única. Un código libre de sufijos pasa siempre el test porque es instantáneo leído al revés.',
              'When one code word begins another, the Sardinas-Patterson suffix test checks for ambiguity. The first set $S_1$ collects every dangling suffix left after stripping a shorter code word from a longer one. Each next set $S_{k+1}$ repeats that comparison between $S_k$ and the code in both directions. If any $S_k$ contains a code word, some string decodes two ways. If $S_k$ becomes empty or repeats an earlier set, the code is uniquely decodable. A suffix-free code always passes because it is instantaneous when read backwards.',
            )}
          />
        </P>
      </Section>

      <Section
        id="length"
        title={t('Longitud media y entropía', 'Average length and entropy')}
      >
        <P>
          <MathText
            text={t(
              'Cada símbolo ocupa una columna de anchura igual a su probabilidad $p_i$. El relleno dorado sube hasta su información propia $\\log_2(1/p_i)$, de modo que el área dorada total es la entropía $H$. El contorno sube hasta la longitud de palabra $l_i$, así que su área es la longitud media $\\bar l$.',
              'Each symbol occupies a column as wide as its probability $p_i$. Gold rises to the surprisal $\\log_2(1/p_i)$, so the total gold area is the entropy $H$. The outline rises to the word length $l_i$, so its area is the average length $\\bar l$.',
            )}
          />
        </P>
        <LengthBound />
        <P>
          <MathText
            text={t(
              'Cuando la suma de Kraft llega a 1, acortar una palabra obliga a alargar otra. Todo código binario de decodificación única cumple $\\bar l \\ge H$, con igualdad solo si todas las probabilidades cumplen $p_i = 2^{-l_i}$. Elegir $l_i = \\lceil\\log_2(1/p_i)\\rceil$ añade menos de un dígito por símbolo y garantiza un código con $H \\le \\bar l < H+1$. Para un alfabeto de $D$ símbolos, sustituye $H$ por $H/\\log_2 D$.',
              'Once the Kraft sum reaches 1, shortening one word forces another to grow. Every uniquely decodable binary code satisfies $\\bar l \\ge H$, with equality only when every $p_i = 2^{-l_i}$. Choosing $l_i = \\lceil\\log_2(1/p_i)\\rceil$ adds less than one digit per symbol, guaranteeing a code with $H \\le \\bar l < H+1$. For a $D$-ary alphabet, replace $H$ with $H/\\log_2 D$.',
            )}
          />
        </P>
      </Section>

      <Section id="huffman" title={t('Códigos de Huffman', 'Huffman codes')}>
        <P>
          <MathText
            text={t(
              'En un árbol prefijo óptimo, los dos símbolos menos probables pueden ocupar el nivel más profundo y diferir solo en su último dígito. Agruparlos en un único nodo con su probabilidad combinada reduce el problema en un símbolo, y repetir el proceso construye un árbol óptimo desde las hojas hasta la raíz. Con $D$ dígitos se agrupan $D$ nodos en cada paso, añadiendo símbolos ficticios de probabilidad 0 cuando hace falta para que todo nodo interno quede completo.',
              'In an optimal prefix tree, the two least probable symbols can share the deepest level and differ only in their last digit. Merging them into one node with their combined probability reduces the problem by one symbol, and repeating builds an optimal tree from the leaves up. For $D$ digits, merge $D$ nodes at each step, adding probability-0 dummy symbols when needed so every internal node is full.',
            )}
          />
        </P>
        <HuffmanTree />
        <P>
          <MathText
            text={t(
              'Deshacer empates de formas distintas puede producir vectores de longitudes diferentes con la misma media mínima. Para las probabilidades 0,4, 0,2, 0,2, 0,1 y 0,1, las longitudes $(1,2,3,4,4)$ y $(2,2,2,3,3)$ promedian ambas $2{,}2$ dígitos. Una forma rápida de calcular $\\bar l$ es sumar las probabilidades de todos los nodos internos agrupados, ya que cada símbolo paga un dígito por cada agrupación sobre él.',
              'Different tie-breaks can give different length vectors with the same minimum average. For probabilities 0.4, 0.2, 0.2, 0.1, and 0.1, the lengths $(1,2,3,4,4)$ and $(2,2,2,3,3)$ both average $2.2$ digits. A quick way to compute $\\bar l$ is to sum the probabilities of all merged internal nodes, because each symbol pays one digit for every merge above it.',
            )}
          />
        </P>
        <P>
          {t(
            'El código de Huffman estándar necesita conocer de antemano las probabilidades de los símbolos. Huffman adaptativo actualiza los recuentos en ambos extremos y reconstruye el árbol tras cada símbolo, evitando transmitir la tabla a cambio de más cálculo.',
            'Standard Huffman coding requires symbol probabilities in advance. Adaptive Huffman updates counts on both sides and rebuilds the tree after each symbol, avoiding a header table at the cost of extra computation.',
          )}
        </P>
      </Section>

      <Section
        id="blocks"
        title={t('Extensiones de bloque', 'Block extensions')}
      >
        <P>
          <MathText
            text={t(
              'Una fuente binaria solo tiene dos símbolos, así que codificar símbolo a símbolo gasta al menos 1 bit por símbolo aunque uno de los dos sea casi seguro. Agrupar $n$ símbolos en un bloque reparte el exceso de redondeo de como mucho 1 bit entre los $n$ símbolos, manteniendo la media por símbolo dentro de la banda dorada $[H, H+1/n)$.',
              'A binary source has only two symbols, so symbol-by-symbol coding spends at least 1 bit per symbol even when one outcome is almost certain. Grouping $n$ symbols into a block spreads the rounding overhead of at most 1 bit across all $n$ symbols, keeping the average per symbol inside the gold band $[H, H+1/n)$.',
            )}
          />
        </P>
        <BlockRate />
        <P>
          <MathText
            text={t(
              'El exceso decrece como $1/n$, mientras que el diccionario crece exponencialmente como $2^n$. En una fuente con memoria, codificar bloques largos acerca la longitud media a la entropía de la fuente, que es menor que la entropía de un símbolo aislado.',
              "The overhead shrinks as $1/n$, while the codebook grows exponentially as $2^n$. For a source with memory, coding long blocks drives the average length toward the source's entropy rate, which is lower than the single-symbol entropy.",
            )}
          />
        </P>
      </Section>

      <Section
        id="arithmetic"
        title={t('Codificación aritmética', 'Arithmetic coding')}
      >
        <P>
          {t(
            'La codificación aritmética representa un mensaje completo como un único punto en [0, 1). La primera columna parte [0, 1) según las probabilidades de A, B y C. Cada símbolo escoge su franja, que vuelve a partirse con las mismas proporciones para el símbolo siguiente. Cualquier número dentro del intervalo final recupera el mensaje en cuanto el receptor sabe cuántos símbolos debe leer.',
            'Arithmetic coding encodes a whole message as a single point in [0, 1). The first column splits [0, 1) in proportion to the probabilities of A, B, and C. Each symbol selects its slice, which splits again in the same proportions for the next symbol. Any number inside the final interval decodes back to the message once the receiver knows how many symbols to read.',
          )}
        </P>
        <ArithmeticZoom />
        <P>
          {t(
            'Como cualquier punto de [0, 1) seguiría generando símbolos indefinidamente, los codificadores reales envían primero la longitud del mensaje o reservan un símbolo de fin de mensaje.',
            'Because any point in [0, 1) keeps yielding symbols indefinitely, real coders transmit the message length first or reserve an end-of-message symbol.',
          )}
        </P>
        <P>
          <MathText
            text={t(
              'La anchura del intervalo final es el producto de las probabilidades de sus símbolos, independientemente de su orden. Señalar un punto dentro de él exige como mucho $\\lceil\\log_2(1/\\text{anchura})\\rceil$ bits, más un bit adicional para que los bits posteriores no puedan sacar el valor del intervalo. Ese bit extra se paga una sola vez por mensaje, permitiendo que mensajes largos se acerquen a $H$ bits por símbolo sin almacenar un diccionario de bloques.',
              'The width of the final interval is the product of the symbol probabilities, regardless of symbol order. Identifying a point inside it takes at most $\\lceil\\log_2(1/\\text{width})\\rceil$ bits, plus one extra bit so subsequent bits cannot push the value outside. That 1-bit overhead is paid once per message, letting long messages approach $H$ bits per symbol without storing a block codebook.',
            )}
          />
        </P>
      </Section>

      <Section id="lempel-ziv" title="Lempel-Ziv">
        <P>
          {t(
            'Los algoritmos de Lempel-Ziv comprimen sin conocer las probabilidades de los símbolos sustituyendo subcadenas repetidas por punteros. En LZ77, el elemento (3,2)A retrocede 3 símbolos, copia 2 y añade A. En LZ78, el par (3,A) toma la entrada 3 del diccionario y añade A. Como cada elemento termina con un símbolo literal, el último carácter de la entrada se escribe siempre como literal.',
            'Lempel-Ziv algorithms compress without knowing symbol probabilities by replacing repeated substrings with pointers. An LZ77 token (3,2)A steps back 3 symbols, copies 2 symbols, and appends A. An LZ78 token (3,A) takes dictionary entry 3 and appends A. Because every token ends with a literal symbol, the last character of the input is always written as a literal.',
          )}
        </P>
        <LzTape />
        <P>
          {t(
            'El receptor reconstruye exactamente el texto o el diccionario solo a partir de los elementos recibidos, sin tabla auxiliar. Prueba AAAAAAAB en LZ77 para ver una copia más larga que su retroceso: al copiar carácter a carácter, el decodificador repite símbolos que acaba de escribir.',
            'The receiver rebuilds the exact text or dictionary from the tokens alone, so no side table is transmitted. Try AAAAAAAB with LZ77 to see a copy longer than its backward offset. Copying one character at a time lets the decoder repeat symbols it just wrote.',
          )}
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
