import { ExamStepper } from '@/components/ExamStepper.tsx'
import { BlockCodeWorkbench } from '@/components/figures/BlockCodeWorkbench.tsx'
import { ErrorRates } from '@/components/figures/ErrorRates.tsx'
import { HammingCube } from '@/components/figures/HammingCube.tsx'
import { SyndromeBudget } from '@/components/figures/SyndromeBudget.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { syndromeExam } from '@/content/syndrome-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'distance', title: 'Distance between words' },
  { id: 'matrices', title: 'Generator and parity checks' },
  { id: 'perfect', title: 'Perfect codes' },
  { id: 'rates', title: 'Failure probabilities' },
  { id: 'exam', title: 'Exam-style question' },
]

export function BlockCodesPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Block codes">
        Four message bits travel with three extra ones. If any one of the seven
        arrives flipped, the receiver can tell which. How do three bits manage
        to point at seven places?
      </LessonHeader>

      <Section id="distance" title="Distance between words">
        <P>
          Every string of three bits is a corner of the cube, and each edge is
          one flipped bit. The large dots are the code words. Choose a corner as
          the received string and see which words are closest.
        </P>
        <HammingCube />
        <P>
          <MathText text="The Hamming distance counts the positions where two strings differ. The smallest distance between two code words, $d_{\min}$, decides what the code guarantees. Up to $d_{\min}-1$ errors cannot turn one word into another, so they are detected. Up to $\lfloor (d_{\min}-1)/2\rfloor$ leave the sent word as the only nearest one, so they are corrected. Up to $d_{\min}-1$ erasures (" />
          <Es>borrones</Es>
          <MathText text=") leave one word that fits. Each of these numbers assumes that the code does only that job. To correct $t$ errors and fill $s$ erasures at once it needs $2t+s<d_{\min}$." />
        </P>
      </Section>

      <Section id="matrices" title="Generator and parity checks">
        <P>
          Listing the words stops being practical very soon. In a linear code
          the sum of two words is a word, so a few rows generate all of them.
          The four tabs follow one message through the encoder, the parity
          checks, a noisy channel and a channel that loses bits.
        </P>
        <BlockCodeWorkbench />
        <P>
          <MathText text="Two code words differ by another code word, so $d_{\min}$ is the smallest weight of a nonzero word. It is also the smallest number of columns of $H$ that add up to zero. Different nonzero columns give $d_{\min}\ge 3$. A Hamming code uses all the $2^r-1$ nonzero columns of $r$ bits, which is why its length is $n=2^r-1$." />
        </P>
        <P>
          <MathText text="Fix some message bits at zero, leave them out of the word, and what remains is a shortened code (" />
          <Es>código acortado</Es>
          <MathText text="). The number of parity bits stays the same, $n$ and $k$ drop by the same amount, and $d_{\min}$ never gets smaller. Dropping parity bits is a different operation, called puncturing. It raises the rate and can lower $d_{\min}$." />
        </P>
      </Section>

      <Section id="perfect" title="Perfect codes">
        <P>
          <MathText text="To correct every pattern of up to $e$ errors, each pattern needs a syndrome of its own. The bar holds all the $q^{\,n-k}$ syndromes, and the colors show how many each number of errors uses." />
        </P>
        <SyndromeBudget />
        <P>
          <MathText text="The patterns must fit, so $\sum_{j\le e}\binom nj(q-1)^j\le q^{\,n-k}$. This is the Hamming bound, and a perfect code reaches it. Besides the Hamming codes, the perfect linear codes are the binary repetition codes of odd length and the two Golay codes. The Singleton bound, $d_{\min}\le n-k+1$, limits the distance itself. Satisfying both bounds does not prove that a code exists." />
        </P>
      </Section>

      <Section id="rates" title="Failure probabilities">
        <P>
          <MathText text="The same Hamming code can correct one error, detect two, or fill in two erasures. The guarantee ends there, and the rows tell passing that point from failing. The large figures keep only the first term. With a small $p$ it is almost the whole probability." />
        </P>
        <ErrorRates />
        <P>
          <MathText text="The corrector fails as soon as two bits are wrong, because every syndrome points at some column. The detector is luckier. Most patterns of three errors leave a nonzero syndrome, and it does notice them. An undetected error has to be a code word itself, and a Hamming code has $A_3=n(n-1)/6$ words of weight 3. Three erasures are likewise lost only when they cover a code word. Past exam keys give the third row as the probability of an undetected error, so look for that order of magnitude among the options." />
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={syndromeExam} />
      </Section>
    </LessonLayout>
  )
}
