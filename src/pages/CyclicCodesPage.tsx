import { ExamStepper } from '@/components/ExamStepper.tsx'
import { ErrorRemainder } from '@/components/figures/ErrorRemainder.tsx'
import { PolyDivision } from '@/components/figures/PolyDivision.tsx'
import { StateCycles } from '@/components/figures/StateCycles.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { registerExam } from '@/content/register-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'division', title: 'Encoding by division' },
  { id: 'errors', title: 'Errors and remainders' },
  { id: 'registers', title: 'Shift registers' },
  { id: 'exam', title: 'Exam-style question' },
]

export function CyclicCodesPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Cyclic codes">
        <MathText text="Representing 1011 as the polynomial $D^3+D+1$ packs an entire block code into one generator $g(D)$. Valid code words are multiples of $g(D)$, so one modulo-2 division both computes parity bits and checks received frames." />
      </LessonHeader>

      <Section id="division" title="Encoding by division">
        <P>
          <MathText text="Each bit is the coefficient of a power of $D$, highest power on the left. Multiplying the message $X(D)$ by $D^r$ shifts it left by $r=\deg g(D)$ places to reserve parity positions. Step through the modulo-2 division (where addition and subtraction are both XOR) to obtain the remainder." />
        </P>
        <PolyDivision />
        <P>
          <MathText text="The transmitted word is $Y(D)=D^rX(D)+R(D)$, where $R(D)=D^rX(D)\bmod g(D)$. The receiver divides $Z(D)=Y(D)+e(D)$ by $g(D)$. Because $g(D)$ divides $Y(D)$, the remainder is $e(D)\bmod g(D)$, a syndrome that depends only on the error pattern. Standard CRCs work the exact same way." />
        </P>
        <P>
          <MathText text="Whenever $g(D)$ divides $D^n+1$, cyclically rotating any length-$n$ code word produces another code word, making the code cyclic. For $D^3+D+1$ this happens at $n=7$, yielding the Hamming $(7,4)$ code. In general, a primitive polynomial of degree $r$ generates the Hamming code of length $2^r-1$." />
        </P>
      </Section>

      <Section id="errors" title="Errors and remainders">
        <P>
          <MathText text="An error pattern $e(D)$ goes undetected whenever it is a multiple of $g(D)$. Start with two flipped bits 7 places apart, or toggle individual bits to test which patterns divide evenly. Shaded rows highlight every detection rule that applies to the current pattern." />
        </P>
        <ErrorRemainder />
        <P>
          <MathText text="A burst (" />
          <Es>ráfaga</Es>
          <MathText text=") of length $b$ runs from its first flipped bit to its last, with arbitrary bits in between. A standard detector uses $g(D)=(D+1)\,p(D)$ with $p(D)$ primitive of degree $m$. Up to length $2^m-1$, it detects all 1-, 2-, and 3-bit errors, every odd number of errors, and every burst up to length $m+1$." />
        </P>
      </Section>

      <Section id="registers" title="Shift registers">
        <P>
          <MathText text="A feedback shift register performs reduction modulo $c(D)$ in hardware. On each tick, bits shift one cell left (multiplying by $D$), and a 1 leaving the leftmost cell feeds back into every tap of $c(D)$. The rings show the state cycles. Click any state to set it as $S_0(D)$." />
        </P>
        <StateCycles />
        <P>
          <MathText text="This circuit is an LFSR. Because the all-zero state stays at zero, the maximum possible period is $2^r-1$, reached when $c(D)$ is primitive. To jump $N$ ticks ahead, reduce $N$ modulo the period. Summing the outputs of two registers yields a period equal to the least common multiple of their periods whenever their polynomials share no factor." />
        </P>
        <P>
          <MathText text="Every state belongs to a cycle when the constant term of $c(D)$ is 1. Without it, $D$ divides $c(D)$ and some starting states are transient. For $c(D)=D(D^3+D+1)$ with $S_0(D)=1$, states advance $1, D, D^2, D^3, \ldots$ and tick 8 returns to $D$ (tick 1) instead of 1. The period is 7, so reducing $N$ modulo 7 must land at or above tick 1." />
        </P>
        <P>
          <MathText text="Long LFSR cycles look pseudorandom, yet a single register is easy to invert because it is linear. Reading the first $r$ underlined output bits as $O(D)$ (highest power first), multiplying by $c(D)$, and keeping terms from $D^r$ upward shifted down by $r$ recovers $S_0(D)$. For $c(D)=D^3+D^2+1$ and output 111, $(D^2+D+1)\,c(D)=D^5+D+1$, so $S_0(D)=D^2$. If no shorter register produces the same sequence, $2r$ output bits also determine the feedback taps." />
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={registerExam} />
      </Section>
    </LessonLayout>
  )
}
