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
          <MathText text="Most public-key questions in the exams come down to a few computations: shrinking an exponent with Fermat or Euler, splitting a modulus into two primes with the Chinese remainder theorem, and finding an inverse with extended Euclid. Each one has a figure here, and the last section uses them together on a control question." />
        </P>
      </header>

      <Section id="order" title="Powers of 3 modulo 17">
        <P>
          <MathText text="The 16 residues that have an inverse modulo 17 sit around the clock in the order the powers of 3 visit them, starting from $3^0 = 1$ at the top and going clockwise through $3$, $9$, $10$, $13$ and so on. Multiplying by 3 moves one place, so multiplying by $a = 3^k$ moves $k$ places." />
        </P>
        <P>
          <MathText text="Pick a base $a$ and the figure joins its powers $1, a, a^2, \dots$ in order. The walk closes when it gets back to 1, after $16/\gcd(k,16)$ steps, which is the order of $a$ and always divides 16. The 8 bases whose walk passes through all 16 places are the primitive roots of 17, the generators Diffie-Hellman needs." />
        </P>
        <OrderClock />
      </Section>

      <Section id="crt" title="Two remainders at once">
        <P>
          <MathText text="Place each $t$ from 0 to 14 in the grid by its two remainders, $t \bmod 3$ for the row and $t \bmod 5$ for the column. Adding 1 moves one cell down and one to the right, wrapping around at the edges, and the 15 numbers land in 15 different cells. Knowing both remainders is the same as knowing $t$, which is the Chinese remainder theorem for $15 = 3 \times 5$." />
        </P>
        <P>
          <MathText text="A number has an inverse modulo 15 when it has one modulo 3 and modulo 5, so the hatched row 0 and column 0 are out and $\varphi(15) = 2 \times 4 = 8$ cells are left. Switch to powers to see why no base reaches all eight. The powers of $a$ come back to their row every $\operatorname{ord}_3(a)$ steps and to their column every $\operatorname{ord}_5(a)$ steps, so they come back to 1 after the least common multiple, which is at most $\lambda(15) = \operatorname{lcm}(2,4) = 4$." />
        </P>
        <CrtGrid />
      </Section>

      <Section id="euclid" title="Extended Euclid on a key">
        <P>
          <MathText text="An RSA key pairs a public exponent $e$ with a private $d$ such that $e\,d \equiv 1 \pmod{\varphi(n)}$. Extended Euclid divides $\varphi(n)$ by $e$, then each divisor by its remainder, and keeps every remainder written as a multiple of $e$. When a remainder of 1 appears, its multiple is $d$. When the remainders stop at a gcd larger than 1, $e$ shares a factor with $\varphi(n)$ and there is no $d$. Control 09-04-2025, question 9, is that case, since $e = 11$ divides $p - 1 = 88$." />
        </P>
        <EuclidKey />
      </Section>

      <Section id="exam" title="Control 10-04-2026, question 4">
        <ExamStepper problem={rsaExam} />
      </Section>
    </LessonLayout>
  )
}
