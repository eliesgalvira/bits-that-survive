import { ExamStepper } from '@/components/ExamStepper.tsx'
import { CrtGrid } from '@/components/figures/CrtGrid.tsx'
import { EuclidKey } from '@/components/figures/EuclidKey.tsx'
import { OrderClock } from '@/components/figures/OrderClock.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { rsaExam } from '@/content/rsa-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'order', title: 'The power clock' },
  { id: 'crt', title: 'Two remainders' },
  { id: 'euclid', title: 'An inverse for RSA' },
  { id: 'exam', title: 'Control 10-04-2026, Q4' },
]

export function CryptoPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Modular arithmetic for RSA">
        <MathText text="To decrypt 108, you need the remainder of $108^{511}$ after division by 10,403. How much of that exponent can you throw away? Start with a clock small enough to draw." />
      </LessonHeader>

      <Section id="order" title="The power clock">
        <P>
          Start at 1. Each tick clockwise multiplies by 3 and keeps the
          remainder modulo 17. Try multiplying by 5, then by 4. Which jump
          brings you back to 1 sooner?
        </P>
        <OrderClock />
        <P>
          <MathText text="A base that visits all 16 nonzero remainders is a primitive root. Its jump is coprime to 16. There are $\varphi(16)=8$ such jumps. In Diffie-Hellman, a generator lets the powers reach every element of the chosen group." />
        </P>
      </Section>

      <Section id="crt" title="Two remainders at once">
        <P>
          The RSA modulus has two prime factors. Try a smaller pair, 3 and 5.
          Count up to 14. Each step moves down one row and right one column,
          wrapping at the edges. Can two numbers land in the same cell?
        </P>
        <CrtGrid />
        <P>
          <MathText text="Two numbers in the same cell differ by a multiple of both 3 and 5. The smallest positive difference is 15. So each pair of remainders identifies exactly one number from 0 to 14. This is the Chinese remainder theorem for $15 = 3 \times 5$." />
        </P>
      </Section>

      <Section id="euclid" title="An inverse for RSA">
        <P>
          <MathText text="Encryption raises a message to the power $e$. Decryption raises the result to $d$, so the exponents multiply. To get back to the message, we want one step plus whole cycles. For primes $p$ and $q$, the periods divide $p-1$ and $q-1$. Their product $\varphi(n)=(p-1)(q-1)$ covers whole cycles on both clocks. Can you make $ed$ leave remainder 1 modulo that product?" />
        </P>
        <P>
          <MathText text="Try $e=11$ with the first key. Each division in Euclid's algorithm subtracts a multiple of the divisor. Repeat that subtraction on the coefficients of $e$ in the right column. If you reach remainder 1, its coefficient gives the inverse $d$." />
        </P>
        <EuclidKey />
      </Section>
      <Section id="exam" title="Control 10-04-2026, question 4">
        <ExamStepper problem={rsaExam} />
      </Section>
    </LessonLayout>
  )
}
