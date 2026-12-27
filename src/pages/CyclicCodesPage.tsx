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
        <MathText text="Write 1011 as $D^3+D+1$ and a whole code fits in one polynomial. Its words are the multiples. A single division builds them, and the same division checks them. Which errors can hide from it?" />
      </LessonHeader>

      <Section id="division" title="Encoding by division">
        <P>
          <MathText text="Each bit is the coefficient of a power of $D$, with the highest power on the left. The message moves up $r$ places to leave room for the parity bits, where $r$ is the degree of the generator $g(D)$. Follow the division to see what goes there. Adding and subtracting are the same operation modulo 2." />
        </P>
        <PolyDivision />
        <P>
          <MathText text="The word is $Y(D)=D^rX(D)+R(D)$, where $R(D)$ is the remainder of $D^rX(D)$. The receiver divides what arrives, $Z(D)=Y(D)+e(D)$. Because $g(D)$ divides $Y(D)$, the remainder is $e(D)\bmod g(D)$, a syndrome that depends only on the error. This is also how a CRC works." />
        </P>
        <P>
          <MathText text="When $g(D)$ divides $D^n+1$, rotating a word of length $n$ gives another word, and the code is cyclic. With $D^3+D+1$ that happens at $n=7$, and the code is the Hamming (7,4). In general, a primitive polynomial of degree $r$ generates the Hamming code of length $2^r-1$." />
        </P>
      </Section>

      <Section id="errors" title="Errors and remainders">
        <P>
          <MathText text="An error goes unnoticed when $e(D)$ is a multiple of $g(D)$. The first example flips two bits that are 7 places apart. Try the other patterns, or build one that the generator misses. The shaded rows of the table are the ones that apply to your pattern." />
        </P>
        <ErrorRemainder />
        <P>
          <MathText text="A burst (" />
          <Es>ráfaga</Es>
          <MathText text=") of length $b$ starts and ends with an error, and anything can happen in between. The usual detector is $g(D)=(D+1)\,p(D)$ with $p(D)$ primitive of degree $m$. Up to length $2^m-1$ it detects one, two and three errors, every odd number of errors, and every burst of up to $m+1$ bits." />
        </P>
      </Section>

      <Section id="registers" title="Shift registers">
        <P>
          <MathText text="A row of memory cells with feedback does the division in hardware. On each tick the bits move one cell to the left, which multiplies by $D$. A 1 that falls off the end comes back wherever $c(D)$ has a term, and that is the reduction modulo $c(D)$. The rings show where the state goes next. Tap one to start from it." />
        </P>
        <StateCycles />
        <P>
          <MathText text="Such a register is an LFSR. The state zero never leaves zero, so the longest possible cycle has $2^r-1$ states, and a primitive $c(D)$ reaches it. To jump ahead, divide $N$ by the period and keep the remainder. If the outputs of two registers are added, the period of the sum is at most the least common multiple of theirs, and it reaches it when the two polynomials share no factor." />
        </P>
        <P>
          <MathText text="The rings need a $c(D)$ that ends in $+1$. Without that term $D$ is a factor of $c(D)$, and the register forgets part of its state. With $c(D)=D(D^3+D+1)$ and $S_0(D)=1$ the states are $1,D,D^2,D^3,\ldots$, and tick 8 returns to $D$, the state of tick 1. The period is 7, but 1 never comes back. When you reduce $N$ modulo the period, stay at or above the first tick that repeats." />
        </P>
        <P>
          <MathText text="Long cycles look random, and stream ciphers use them for that reason. One register alone is a poor cipher, because it is linear. The $r$ underlined output bits give the state away. Read them as a polynomial $O(D)$, highest power first, multiply by $c(D)$, and keep the powers from $D^r$ up, lowered by $r$. For $c(D)=D^3+D^2+1$ and output 111, $(D^2+D+1)\,c(D)=D^5+D+1$, so the state was $D^2$. If no shorter register gives the same output, $2r$ bits are enough to solve for the connections too." />
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={registerExam} />
      </Section>
    </LessonLayout>
  )
}
