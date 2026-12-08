import { ExamStepper } from '@/components/ExamStepper.tsx'
import { CrtGrid } from '@/components/figures/CrtGrid.tsx'
import { EuclidKey } from '@/components/figures/EuclidKey.tsx'
import { OrderClock } from '@/components/figures/OrderClock.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { rsaExam } from '@/content/rsa-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'order', title: 'Powers of 3 modulo 17' },
  { id: 'crt', title: 'Two remainders at once' },
  { id: 'euclid', title: 'Extended Euclid on a key' },
  { id: 'exam', title: 'Control 10-04-2026, Q4' },
]

export function CryptoPage() {
  return (
    <LessonLayout entries={toc}>
      <header className="mb-12">
        <h1 className="text-[2.1rem] leading-[1.15] sm:text-[2.6rem]">
          Modular arithmetic for RSA and Diffie-Hellman
        </h1>
        <P className="mt-4 text-mute">
          Public-key exam problems rely on reducing exponents modulo a cycle
          length, splitting a composite modulus into prime remainders, and
          finding modular inverses with extended Euclid. Each figure below
          isolates one of those steps before the worked RSA decryption combines
          them.
        </P>
      </header>

      <Section id="order" title="Powers of 3 modulo 17">
        <P>
          <MathText text="The 16 nonzero remainders modulo 17 sit around the clock in the order that powers of 3 visit them, starting at $3^0 = 1$ (ringed at the top) and stepping clockwise through $3$, $9$, $10$, $13$. Because multiplying by 3 advances one tick, " />
          <strong className="font-semibold text-ink">
            <MathText text="multiplying by any base $a = 3^k$ jumps $k$ ticks around the circle" />
          </strong>
          .
        </P>
        <P>
          <MathText text="Pick a base $a$ below the clock to trace its powers $1, a, a^2, \dots$ until the polygon closes back at $1$. The number of steps it takes is the multiplicative order $\operatorname{ord}(a) = 16/\gcd(k,16)$, which always divides 16, and " />
          <strong className="font-semibold text-ink">
            the 8 bases whose polygon visits all 16 ticks are the primitive
            roots of 17
          </strong>
          <MathText text=" that Diffie-Hellman uses as generators." />
        </P>
        <OrderClock />
      </Section>

      <Section id="crt" title="Two remainders at once">
        <P>
          <MathText text="Each number $t$ from $0$ to $14$ lands in the grid at row $t \bmod 3$ and column $t \bmod 5$. Adding $1$ steps diagonally down and right, wrapping around the edges, so " />
          <strong className="font-semibold text-ink">
            the 15 numbers fill all 15 cells with no collisions
          </strong>
          <MathText text=", which is the Chinese remainder theorem for $15 = 3 \times 5$." />
        </P>
        <P>
          <MathText text="A number has a modular inverse modulo 15 only when neither remainder is $0$, leaving the $\varphi(15) = 2 \times 4 = 8$ unhatched cells. Switch to powers below the grid to watch $a^k$ repeat its row every $\operatorname{ord}_3(a)$ steps and its column every $\operatorname{ord}_5(a)$ steps, so " />
          <strong className="font-semibold text-ink">
            <MathText text="every base returns to $1$ in at most $\lambda(15) = \operatorname{lcm}(2,4) = 4$ steps" />
          </strong>
          <MathText text=" and none can visit all 8 unhatched cells." />
        </P>
        <CrtGrid />
      </Section>

      <Section id="euclid" title="Extended Euclid on a key">
        <P>
          <MathText text="An RSA key pairs a public exponent $e$ with a private exponent $d$ satisfying $e\,d \equiv 1 \pmod{\varphi(n)}$. Each row of the table below divides the previous divisor by its remainder while writing that remainder as a multiple of $e$ modulo $\varphi(n)$, so " />
          <strong className="font-semibold text-ink">
            <MathText text="the highlighted row with remainder $1$ reads off $d$ directly" />
          </strong>
          <MathText text=". If the divisions stop at a greatest common divisor above $1$, as in the 09-04-2025 preset where $e = 11$ divides $p - 1 = 88$, then $e$ has no inverse and the key is invalid." />
        </P>
        <EuclidKey />
      </Section>

      <Section id="exam" title="Control 10-04-2026, question 4">
        <ExamStepper problem={rsaExam} />
      </Section>
    </LessonLayout>
  )
}
