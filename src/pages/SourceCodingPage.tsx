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

const toc: readonly TocEntry[] = [
  { id: 'tree', title: 'Words on a tree' },
  { id: 'length', title: 'The shortest average' },
  { id: 'huffman', title: 'Huffman codes' },
  { id: 'blocks', title: 'Coding in blocks' },
  { id: 'arithmetic', title: 'Arithmetic coding' },
  { id: 'lempel-ziv', title: 'Lempel-Ziv' },
  { id: 'exam', title: 'Exam-style question' },
]

export function SourceCodingPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Source coding">
        A short word for one symbol takes room away from all the others. The
        first figure lets you spend that room yourself. How should you share it
        out?
      </LessonHeader>

      <Section id="tree" title="Words on a tree">
        <P>
          Each row of the figure is one digit longer than the row above. Choose
          a node as a code word and everything below it turns gold, because
          those longer strings begin with your word. A receiver that reaches
          your word can stop there and write the symbol down. Such a code is
          instantaneous, <Es>código instantáneo</Es>.
        </P>
        <CodeTree />
        <P>
          <MathText text="A word of length $l$ covers $D^{-l}$ of the width when the digits have $D$ values. Words that do not overlap cover at most the whole width, so $\sum D^{-l_i} \le 1$. This is Kraft's inequality. It also works backwards. Lengths that satisfy it can always be placed from left to right, shortest first." />
        </P>
        <P>
          The inequality looks only at lengths. Try the ambiguous example. Its
          sum is 1 and the code is still useless, because its words overlap.
          McMillan proved the other half: a uniquely decodable code,{' '}
          <Es>de decodificación única</Es>, also has a sum of at most 1. Giving
          up instant decoding never buys shorter words.
        </P>
        <P>
          <MathText text="When words overlap, the suffix test decides. If one word begins another, $S_1$ collects what is left of the longer one. Each next set compares the last one with the code, in both directions, and collects what is left again. A code word inside any set means two readings. An empty set or a repeated one means there are none. A code where no word ends another always passes, because it can be read backwards." />
        </P>
      </Section>

      <Section id="length" title="The shortest average">
        <P>
          <MathText text="Now give the symbols probabilities. Each column is as wide as its probability $p_i$. The gold rises to the surprisal $\log_2\frac1{p_i}$, so the gold area is the entropy $H$. The outline rises to the word length $l_i$, so its area is the average length $\bar l$. Can you get the outline below the gold everywhere?" />
        </P>
        <LengthBound />
        <P>
          <MathText text="Once the Kraft sum is 1, shortening one word forces another to grow. The first theorem of Shannon puts numbers on it. Every uniquely decodable binary code has $\bar l \ge H$, with equality only when each $p_i$ is $2^{-l_i}$. Rounding every surprisal up adds less than one digit per symbol, so some code always reaches $H \le \bar l < H+1$. With $D$ digits, divide $H$ by $\log_2 D$ first." />
        </P>
      </Section>

      <Section id="huffman" title="Huffman codes">
        <P>
          The two least likely symbols can share the longest word length and
          differ only in the last digit. Join them into one node with the sum of
          their probabilities and the same question comes back with one symbol
          less. The larger dots mark the nodes that join next. With three or
          four digits, that many nodes join each time.
        </P>
        <HuffmanTree />
        <P>
          <MathText text="Several trees can tie. With probabilities 0.4, 0.2, 0.2, 0.1 and 0.1, the lengths 1, 2, 3, 4, 4 and 2, 2, 2, 3, 3 both average 2.2 digits. For a shortcut to $\bar l$, add the probabilities of all the joined nodes. A symbol pays one digit for each join above it." />
        </P>
        <P>
          Huffman needs the probabilities in advance. An adaptive version keeps
          counting symbols on both sides and rebuilds the tree as it goes, so
          nothing extra is sent and the work grows.
        </P>
      </Section>

      <Section id="blocks" title="Coding in blocks">
        <P>
          <MathText text="A binary source has only two symbols, and each needs at least one digit, however rare one of them is. Code $n$ symbols at a time and the rounding loss of at most one digit is shared by the whole block. The average per symbol has to land inside the gold band." />
        </P>
        <BlockRate />
        <P>
          <MathText text="The loss is guaranteed to stay below $1/n$, and the table of words grows like $2^n$. For a source with memory, the limit is the entropy per symbol of long blocks, which is lower than the entropy of one symbol alone." />
        </P>
      </Section>

      <Section id="arithmetic" title="Arithmetic coding">
        <P>
          The first column splits the numbers from 0 to 1 in proportion to the
          probabilities of A, B and C. Each symbol picks its slice, and that
          slice is split again in the same proportions. Any number inside the
          last slice gives the message back to a receiver that knows how many
          symbols to read. Encode a message and switch the direction to see it
          return.
        </P>
        <ArithmeticZoom />
        <P>
          The number alone never says where to stop, and reading further always
          gives more symbols. Real coders send the length first, or keep one
          symbol of the alphabet to mark the end.
        </P>
        <P>
          <MathText text="The width of the last interval is the product of the probabilities, whatever the order of the symbols. A point inside it needs at most $\lceil\log_2(1/\text{width})\rceil$ binary digits. One digit more keeps the point inside whatever bits come next. That overhead is paid once per message, so a long message comes close to $H$ digits per symbol without a table of blocks." />
        </P>
      </Section>

      <Section id="lempel-ziv" title="Lempel-Ziv">
        <P>
          Lempel-Ziv codes need no probabilities. They replace repeated pieces
          with pointers. An LZ77 token (3,2)A means go back 3, copy 2 symbols
          and write A. An LZ78 token (3,A) means take phrase 3 of the dictionary
          and add A. Every token ends with a symbol written out, so the last
          symbol of the text is never part of a copy.
        </P>
        <LzTape />
        <P>
          The receiver rebuilds the same text or the same dictionary from the
          tokens, so neither has to be sent. Try AAAAAAAB with LZ77. The copy is
          longer than the distance it goes back, and it still works, because
          every symbol is written before it is needed.
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={huffmanExam} />
      </Section>
    </LessonLayout>
  )
}
