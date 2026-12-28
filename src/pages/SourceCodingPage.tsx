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
  { id: 'tree', title: 'Prefix trees' },
  { id: 'length', title: 'Average length and entropy' },
  { id: 'huffman', title: 'Huffman codes' },
  { id: 'blocks', title: 'Block extensions' },
  { id: 'arithmetic', title: 'Arithmetic coding' },
  { id: 'lempel-ziv', title: 'Lempel-Ziv' },
  { id: 'exam', title: 'Exam-style question' },
]

export function SourceCodingPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Source coding">
        Assigning a short code word to one symbol blocks every longer string
        that starts with it. Frequent symbols get shorter words, while rarer
        symbols can afford longer ones.
      </LessonHeader>

      <Section id="tree" title="Prefix trees">
        <P>
          Each row adds one digit. Choosing a node as a code word shades every
          descendant in gold because those longer strings begin with your word.
          When no code word is a prefix of another, the receiver can output each
          symbol as soon as its word finishes. Such a code is instantaneous,{' '}
          <Es>código instantáneo</Es>.
        </P>
        <CodeTree />
        <P>
          <MathText text="With $D$ digits, a code word of length $l$ occupies a fraction $D^{-l}$ of the tree's width. Non-overlapping words fit inside a total width of 1, giving Kraft's inequality $\sum D^{-l_i} \le 1$. The converse holds too. Any lengths satisfying $\sum D^{-l_i} \le 1$ can be assigned to prefix-free words from left to right, shortest first." />
        </P>
        <P>
          Kraft's inequality checks only word lengths, so a colliding code like
          the ambiguous example can still sum to 1. McMillan proved that every
          uniquely decodable code, <Es>de decodificación única</Es>, also
          satisfies that same bound. Dropping the prefix-free condition never
          allows shorter average lengths.
        </P>
        <P>
          <MathText text="When one code word begins another, the Sardinas-Patterson suffix test checks for ambiguity. The first set $S_1$ collects every dangling suffix left after stripping a shorter code word from a longer one. Each next set $S_{k+1}$ repeats that comparison between $S_k$ and the code in both directions. If any $S_k$ contains a code word, some string decodes two ways. If $S_k$ becomes empty or repeats an earlier set, the code is uniquely decodable. A suffix-free code always passes because it is instantaneous when read backwards." />
        </P>
      </Section>

      <Section id="length" title="Average length and entropy">
        <P>
          <MathText text="Each symbol occupies a column as wide as its probability $p_i$. Gold rises to the surprisal $\log_2(1/p_i)$, so the total gold area is the entropy $H$. The outline rises to the word length $l_i$, so its area is the average length $\bar l$." />
        </P>
        <LengthBound />
        <P>
          <MathText text="Once the Kraft sum reaches 1, shortening one word forces another to grow. Every uniquely decodable binary code satisfies $\bar l \ge H$, with equality only when every $p_i = 2^{-l_i}$. Choosing $l_i = \lceil\log_2(1/p_i)\rceil$ adds less than one digit per symbol, guaranteeing a code with $H \le \bar l < H+1$. For a $D$-ary alphabet, replace $H$ with $H/\log_2 D$." />
        </P>
      </Section>

      <Section id="huffman" title="Huffman codes">
        <P>
          <MathText text="In an optimal prefix tree, the two least probable symbols can share the deepest level and differ only in their last digit. Merging them into one node with their combined probability reduces the problem by one symbol, and repeating builds an optimal tree from the leaves up. For $D$ digits, merge $D$ nodes at each step, adding probability-0 dummy symbols when needed so every internal node is full." />
        </P>
        <HuffmanTree />
        <P>
          <MathText text="Different tie-breaks can give different length vectors with the same minimum average. For probabilities 0.4, 0.2, 0.2, 0.1, and 0.1, the lengths $(1,2,3,4,4)$ and $(2,2,2,3,3)$ both average $2.2$ digits. A quick way to compute $\bar l$ is to sum the probabilities of all merged internal nodes, because each symbol pays one digit for every merge above it." />
        </P>
        <P>
          Standard Huffman coding requires symbol probabilities in advance.
          Adaptive Huffman updates counts on both sides and rebuilds the tree
          after each symbol, avoiding a header table at the cost of extra
          computation.
        </P>
      </Section>

      <Section id="blocks" title="Block extensions">
        <P>
          <MathText text="A binary source has only two symbols, so symbol-by-symbol coding spends at least 1 bit per symbol even when one outcome is almost certain. Grouping $n$ symbols into a block spreads the rounding overhead of at most 1 bit across all $n$ symbols, keeping the average per symbol inside the gold band $[H, H+1/n)$." />
        </P>
        <BlockRate />
        <P>
          <MathText text="The overhead shrinks as $1/n$, while the codebook grows exponentially as $2^n$. For a source with memory, coding long blocks drives the average length toward the source's entropy rate, which is lower than the single-symbol entropy." />
        </P>
      </Section>

      <Section id="arithmetic" title="Arithmetic coding">
        <P>
          Arithmetic coding encodes a whole message as a single point in [0, 1).
          The first column splits [0, 1) in proportion to the probabilities of
          A, B, and C. Each symbol selects its slice, which splits again in the
          same proportions for the next symbol. Any number inside the final
          interval decodes back to the message once the receiver knows how many
          symbols to read.
        </P>
        <ArithmeticZoom />
        <P>
          Because any point in [0, 1) keeps yielding symbols indefinitely, real
          coders transmit the message length first or reserve an end-of-message
          symbol.
        </P>
        <P>
          <MathText text="The width of the final interval is the product of the symbol probabilities, regardless of symbol order. Identifying a point inside it takes at most $\lceil\log_2(1/\text{width})\rceil$ bits, plus one extra bit so subsequent bits cannot push the value outside. That 1-bit overhead is paid once per message, letting long messages approach $H$ bits per symbol without storing a block codebook." />
        </P>
      </Section>

      <Section id="lempel-ziv" title="Lempel-Ziv">
        <P>
          Lempel-Ziv algorithms compress without knowing symbol probabilities by
          replacing repeated substrings with pointers. An LZ77 token (3,2)A
          steps back 3 symbols, copies 2 symbols, and appends A. An LZ78 token
          (3,A) takes dictionary entry 3 and appends A. Because every token ends
          with a literal symbol, the last character of the input is always
          written as a literal.
        </P>
        <LzTape />
        <P>
          The receiver rebuilds the exact text or dictionary from the tokens
          alone, so no side table is transmitted. Try AAAAAAAB with LZ77 to see
          a copy longer than its backward offset. Copying one character at a
          time lets the decoder repeat symbols it just wrote.
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={huffmanExam} />
      </Section>
    </LessonLayout>
  )
}
