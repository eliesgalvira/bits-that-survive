import { ExamStepper } from '@/components/ExamStepper.tsx'
import { ConvolutionalEncoder } from '@/components/figures/ConvolutionalEncoder.tsx'
import { FreeDistance } from '@/components/figures/FreeDistance.tsx'
import { ViterbiWalk } from '@/components/figures/ViterbiWalk.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { viterbiExam } from '@/content/viterbi-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'encoder', title: 'An encoder with memory' },
  { id: 'viterbi', title: 'Viterbi decoding' },
  { id: 'free', title: 'Free distance' },
  { id: 'exam', title: 'Exam-style question' },
]

export function ConvolutionalCodesPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Convolutional codes">
        A message can also be protected as it flows, without cutting it into
        blocks. Every bit that goes out depends on the last few that came in.
        How does the receiver undo that when some of them arrive wrong?
      </LessonHeader>

      <Section id="encoder" title="An encoder with memory">
        <P>
          <MathText text="The circled bit is the input $U$, and the green cells remember the inputs before it, the newest first. Each adder sums the cells it is wired to, modulo 2, and sends one bit. Then everything moves one cell to the right. The diagram beside the circuit shows the same tick as an arrow between two states. Its label reads input/output, and dashed arrows are inputs of 0." />
        </P>
        <ConvolutionalEncoder />
        <P>
          <MathText text="Two bits leave for each one that enters, so the rate is $1/2$. The zeros at the end bring the register back to 00 and cost a little rate. The code is linear. The outputs are also polynomial products, $V_j(D)=U(D)\,g_j(D)$, where $g_j$ lists the taps of adder $j$." />
        </P>
      </Section>

      <Section id="viterbi" title="Viterbi decoding">
        <P>
          Draw the states once per tick and the state diagram unrolls into a
          trellis, <Es>diagrama de enrejado</Es>. Every message is a path from
          left to right, and the labels along the path are the bits it sends.
          The receiver looks for the path closest to what arrived. The number in
          each node is the distance of the best path that reaches it. Tap the
          received bits to add or remove errors.
        </P>
        <ViterbiWalk />
        <P>
          <MathText text="Whatever comes next costs the same for every path that has reached a given state, so the worse of two paths that meet there can never win. One path per state is enough. With $m$ cells and $L$ ticks the work grows like $2^m L$, while the number of messages grows like $2^L$." />
        </P>
        <P>
          <MathText text="Counting differing bits is the right measure for a binary symmetric channel with $p<\tfrac12$, where fewer flips are always more likely. This is hard decision decoding (" />
          <Es>decisión firme</Es>
          <MathText text="). A soft decoder skips the rounding to 0 or 1. Under Gaussian noise it adds up the squared distances between the received voltages and the ideal ones, on the same trellis." />
        </P>
      </Section>

      <Section id="free" title="Free distance">
        <P>
          The decoder makes a mistake when the errors make a wrong path look
          closer. Because the code is linear, it is enough to compare with the
          path of all zeros, the dark line along the top. The red paths leave it
          and come back. The one with the fewest ones is the easiest to confuse
          with it.
        </P>
        <FreeDistance />
        <P>
          <MathText text="That smallest weight is the free distance $d_{\text{free}}$, and it plays the part of $d_{\min}$. Up to $\lfloor(d_{\text{free}}-1)/2\rfloor$ errors are always corrected. A long message survives many more, as long as they are far enough apart for the decoder to get back on the right path between them." />
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={viterbiExam} />
      </Section>
    </LessonLayout>
  )
}
