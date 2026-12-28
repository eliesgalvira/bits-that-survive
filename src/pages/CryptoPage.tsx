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
        <MathText text="Decrypting an RSA ciphertext means computing a large modular power such as $108^{511} \bmod 10403$. Because modular powers repeat in short cycles, you can shrink the exponent before multiplying." />
      </LessonHeader>

      <Section id="order" title="The power clock">
        <P>
          <MathText text="Place the 16 nonzero remainders modulo 17 around a clock in order of powers of 3, so each clockwise tick multiplies by 3. Choosing any base $a = 3^k \bmod 17$ advances by $k$ ticks per power and traces a closed polygon back to 1." />
        </P>
        <OrderClock />
        <P>
          <MathText text="A base that visits all 16 positions is a primitive root, which happens whenever its step $k$ is coprime to 16. Modulo 17 there are $\varphi(16)=8$ primitive roots. In Diffie-Hellman, using a generator ensures its powers span the entire group." />
        </P>
      </Section>

      <Section id="crt" title="Two remainders at once">
        <P>
          <MathText text="An RSA modulus $n=pq$ is the product of two primes. To see how two moduli combine, place the integers $0$ through $14$ on a $3\times 5$ grid by their remainders modulo 3 (row) and modulo 5 (column). Each increment steps one row down and one column right, wrapping at the edges." />
        </P>
        <CrtGrid />
        <P>
          <MathText text="Two integers land in the same cell only when their difference is divisible by both 3 and 5, so at least 15. Each pair of remainders therefore uniquely identifies one number from 0 to 14. This bijection is the Chinese remainder theorem for $15 = 3 \times 5$." />
        </P>
      </Section>

      <Section id="euclid" title="An inverse for RSA">
        <P>
          <MathText text="RSA encrypts a message as $m^e \bmod n$ and decrypts by raising to $d$, producing $m^{ed} \bmod n$. Because powers modulo $p$ and $q$ repeat every $p-1$ and $q-1$ steps, every invertible base returns to 1 after $\varphi(n)=(p-1)(q-1)$ steps. Decryption recovers $m$ whenever $ed \equiv 1 \pmod{\varphi(n)}$." />
        </P>
        <P>
          <MathText text="The extended Euclidean algorithm finds $d$ by tracking each remainder as a multiple of $e$ modulo $\varphi(n)$. If the last nonzero remainder is 1, its coefficient is the private exponent $d$. Try $e=11$ on the first preset to see why $e$ must be coprime to $\varphi(n)$." />
        </P>
        <EuclidKey />
      </Section>
      <Section id="exam" title="Control 10-04-2026, question 4">
        <ExamStepper problem={rsaExam} />
      </Section>
    </LessonLayout>
  )
}
