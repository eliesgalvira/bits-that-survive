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
        <MathText text="A Hamming $(7,4)$ code appends 3 parity bits to 4 message bits so any single-bit flip can be located and repaired. Those 3 checks yield $2^3 - 1 = 7$ nonzero syndromes, one for each position in the block." />
      </LessonHeader>

      <Section id="distance" title="Distance between words">
        <P>
          Each 3-bit string sits at a corner of the cube, and each edge flips
          one bit. Solid dots mark valid code words. Select any corner as the
          received string to see which code words are closest.
        </P>
        <HammingCube />
        <P>
          <MathText text="Hamming distance counts the positions where two strings differ, and the minimum distance $d_{\min}$ between distinct code words sets what the code guarantees. Up to $d_{\min}-1$ errors cannot turn one code word into another and are always detected. Up to $\lfloor(d_{\min}-1)/2\rfloor$ errors leave the sent word strictly closest and are corrected. Up to $d_{\min}-1$ erasures (" />
          <Es>borrones</Es>
          <MathText text=") leave a unique matching code word. Each bound assumes the code performs only that task. Correcting $t$ errors and filling $s$ erasures together requires $2t+s<d_{\min}$." />
        </P>
      </Section>

      <Section id="matrices" title="Generator and parity checks">
        <P>
          <MathText text="There are $2^k$ possible messages of $k$ bits, far too many to list in a table. In a linear code, the sum of two code words is a code word, so $k$ basis rows generate the whole codebook. The four tabs trace one message through encoding, parity checks, syndrome decoding, and erasure recovery." />
        </P>
        <BlockCodeWorkbench />
        <P>
          <MathText text="Because the difference of two code words is another code word, $d_{\min}$ equals the minimum weight of a nonzero code word, and also the fewest columns of $H$ that sum to zero. Distinct nonzero columns guarantee $d_{\min}\ge 3$. A Hamming code uses all $2^r-1$ nonzero columns of $r$ bits, giving block length $n=2^r-1$." />
        </P>
        <P>
          <MathText text="Fixing some message bits to zero and omitting them yields a shortened code (" />
          <Es>código acortado</Es>
          <MathText text="). Both $n$ and $k$ drop by the same amount, $r$ stays fixed, and $d_{\min}$ never decreases. Dropping parity bits instead is puncturing, which raises the rate and can lower $d_{\min}$." />
        </P>
      </Section>

      <Section id="perfect" title="Perfect codes">
        <P>
          <MathText text="To correct every pattern of up to $e$ errors, each pattern needs its own syndrome. The bar holds all $q^{\,n-k}$ syndromes, colored by the error weight each one identifies." />
        </P>
        <SyndromeBudget />
        <P>
          <MathText text="Fitting all correctable error patterns into the available syndromes gives the Hamming bound $\sum_{j\le e}\binom nj(q-1)^j\le q^{\,n-k}$, and a perfect code achieves equality. The only perfect linear codes are the Hamming codes, odd-length binary repetition codes, and the binary and ternary Golay codes. The Singleton bound $d_{\min}\le n-k+1$ caps the distance directly. Satisfying both bounds does not guarantee that a code exists." />
        </P>
      </Section>

      <Section id="rates" title="Failure probabilities">
        <P>
          <MathText text="The same Hamming code can operate as a 1-error corrector, a 2-error detector, or a 2-erasure decoder. The detector and erasure decoder each have two rows. The first counts patterns beyond the guarantee, and the second counts actual failures. For small $p$, the leading term captures nearly the entire probability." />
        </P>
        <ErrorRates />
        <P>
          <MathText text="In correction mode, two bit flips always cause a wrong word because every nonzero syndrome points to some column and flips a third bit. In detection mode, most 3-error patterns still leave a nonzero syndrome and get flagged. An error goes undetected only when the error vector itself is a nonzero code word, and a Hamming code has $A_3=n(n-1)/6$ words of weight 3. Three erasures similarly fail only when they cover a weight-3 code word. Past exam keys use the third row, $\binom{n}{3}p^3$, as the undetected-error probability, so watch for that approximation among exam options." />
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={syndromeExam} />
      </Section>
    </LessonLayout>
  )
}
