import { ExamStepper } from '@/components/ExamStepper.tsx'
import { ConvolutionalEncoder } from '@/components/figures/ConvolutionalEncoder.tsx'
import { FreeDistance } from '@/components/figures/FreeDistance.tsx'
import { ViterbiWalk } from '@/components/figures/ViterbiWalk.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { viterbiExam } from '@/content/viterbi-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'encoder', title: 'Encoder and state diagram' },
  { id: 'viterbi', title: 'Viterbi decoding' },
  { id: 'free', title: 'Free distance' },
  { id: 'exam', title: 'Exam-style question' },
]

export function ConvolutionalCodesPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Convolutional codes">
        A convolutional encoder protects a continuous stream without cutting it
        into independent blocks. Each output pair depends on the current input
        and the last few bits in memory, and the Viterbi algorithm recovers the
        closest valid path through the trellis.
      </LessonHeader>

      <Section id="encoder" title="Encoder and state diagram">
        <P>
          <MathText text="The circled bit is the current input $U$, and the green cells hold previous inputs, newest first. Each adder XORs its tapped cells to emit one output bit before the register shifts right. Beside the circuit, the state diagram shows the same tick as an edge labeled input/output, with dashed arrows for input 0." />
        </P>
        <ConvolutionalEncoder />
        <P>
          <MathText text="Two bits leave for each bit entering, giving rate $1/2$. Appending one zero per memory cell returns the register to its all-zero state at a small rate cost. Because the code is linear, each output stream is the polynomial product $V_j(D)=U(D)\,g_j(D)$, where $g_j(D)$ lists the taps of adder $j$." />
        </P>
      </Section>

      <Section id="viterbi" title="Viterbi decoding">
        <P>
          Drawing the states once per tick unrolls the state diagram into a
          trellis, <Es>diagrama de enrejado</Es>. Every message traces a path
          from left to right labeled by its transmitted bits. The number inside
          each node is the smallest Hamming distance to reach that state. Click
          received bits along the top to toggle errors.
        </P>
        <ViterbiWalk />
        <P>
          <MathText text="Once two paths reach the same state, every future transition costs them equally. The path with the larger accumulated distance can never catch up, so keeping only the winning survivor per state loses nothing. For $L$ ticks and $m$ memory cells, Viterbi processes at most $2^m$ states per tick, whereas with $m$ trailing zeros there are $2^{L-m}$ possible messages." />
        </P>
        <P>
          <MathText text="Minimizing Hamming distance is maximum-likelihood decoding on a binary symmetric channel with $p<\tfrac12$, where fewer flips are always more likely. This is hard-decision decoding (" />
          <Es>decisión firme</Es>
          <MathText text="). Under additive white Gaussian noise, a soft-decision decoder skips rounding to 0 or 1 and sums squared distances between received voltages and ideal levels on the same trellis." />
        </P>
      </Section>

      <Section id="free" title="Free distance">
        <P>
          A decoding error happens when channel noise pushes the received
          sequence closer to a wrong path. Because the code is linear, comparing
          against the all-zero path along the top is enough. Highlighted detours
          leave the zero state and return to it, and the lowest-weight detour is
          the easiest to confuse with all zeros.
        </P>
        <FreeDistance />
        <P>
          <MathText text="That smallest nonzero detour weight is the free distance $d_{\text{free}}$, playing the same role as $d_{\min}$ in block codes. Up to $\lfloor(d_{\text{free}}-1)/2\rfloor$ errors are always corrected, and a long stream survives many more provided error clusters stay far enough apart for the decoder to return to the true path." />
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={viterbiExam} />
      </Section>
    </LessonLayout>
  )
}
