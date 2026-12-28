import { ExamStepper } from '@/components/ExamStepper.tsx'
import { ChannelExplorer } from '@/components/figures/ChannelExplorer.tsx'
import { NoiseCloud } from '@/components/figures/NoiseCloud.tsx'
import { RateMap } from '@/components/figures/RateMap.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { regimeExam } from '@/content/regime-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'capacity', title: 'Mutual information and capacity' },
  { id: 'matrices', title: 'Reading a channel matrix' },
  { id: 'noise', title: 'Noise in long blocks' },
  { id: 'theorem', title: "Shannon's coding theorem" },
  { id: 'exam', title: 'Exam-style question' },
]

const MATRICES = [
  {
    name: 'Equal rows',
    es: 'capacidad nula',
    tex: '\\begin{pmatrix}0.3&0.7\\\\0.3&0.7\\end{pmatrix}',
    capacity: '0',
    why: 'Every input produces the same output distribution, so $Y$ is independent of $X$.',
  },
  {
    name: 'One entry per row',
    es: 'determinista',
    tex: '\\begin{pmatrix}1&0\\\\1&0\\\\0&1\\end{pmatrix}',
    capacity: '\\log_2 2=1',
    why: 'The input determines the output, so $H(Y\\mid X)=0$. Count the reachable outputs (here 2) and take $\\log_2$.',
  },
  {
    name: 'One entry per column',
    es: 'sin pérdida',
    tex: '\\begin{pmatrix}\\tfrac12&\\tfrac12&0&0\\\\0&0&\\tfrac14&\\tfrac34\\end{pmatrix}',
    capacity: '\\log_2|\\mathcal X|',
    why: 'Each output comes from a unique input, so $H(X\\mid Y)=0$.',
  },
  {
    name: 'Permuted rows and columns',
    es: 'simétrico',
    tex: '\\begin{pmatrix}0.7&0.2&0.1\\\\0.1&0.7&0.2\\\\0.2&0.1&0.7\\end{pmatrix}',
    capacity: '\\log_2|\\mathcal Y|-H(\\text{row})',
    why: 'Every row has the same entropy, and a uniform input yields a uniform output.',
  },
]

export function ChannelsPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Channel capacity">
        <MathText text="A binary symmetric channel flips 10% of bits at random. Because the receiver cannot tell which bits flipped, each channel use carries at most 0.531 bits of information, well below 0.9." />
      </LessonHeader>

      <Section id="capacity" title="Mutual information and capacity">
        <P>
          <MathText text="The left diagram shows transition probabilities from input $X$ to output $Y$, and the curve plots the surviving mutual information $I(X;Y)$ across input distributions. Its peak is the channel capacity $C$, in bits per channel use." />
        </P>
        <ChannelExplorer />
        <P>
          <MathText text="The bar splits the output entropy $H(Y)$ into two parts. Green is the mutual information $I(X;Y)$ carrying the input, and gold is the noise entropy $H(Y\mid X)$ added by the channel. Maximizing over all input distributions makes $C=\max_{p(x)} I(X;Y)$ a property of the channel alone." />
        </P>
        <P>
          These models are memoryless, so each bit is corrupted independently of
          previous bits. When real channels suffer bursts of consecutive errors,
          interleaving (<Es>entrelazado</Es>) writes bits into a table by rows
          and sends them by columns. A burst no longer than the number of rows
          then affects at most one bit in each row.
        </P>
      </Section>

      <Section id="matrices" title="Reading a channel matrix">
        <P>
          <MathText text="Row $x$ of the transition matrix lists $p(y\mid x)$ for each output $y$. Four matrix patterns give the capacity by inspection." />
        </P>
        <ul className="border-t border-rule-strong">
          {MATRICES.map((m) => (
            <li
              key={m.name}
              className="grid items-center gap-x-8 gap-y-2 border-b border-rule py-4 sm:grid-cols-[13rem_1fr]"
            >
              <MathText text={`$${m.tex}$`} className="text-ink" />
              <div>
                <p className="text-[1.1rem] font-semibold text-ink">
                  {m.name}{' '}
                  <span className="font-normal text-mute">
                    (<Es>{m.es}</Es>)
                  </span>
                </p>
                <p className="mt-0.5">
                  <MathText text={`$C=${m.capacity}$. ${m.why}`} />
                </p>
              </div>
            </li>
          ))}
        </ul>
        <P>
          <MathText text="If the rows are permutations of each other and every column sums to the same total, the channel is weakly symmetric and $\log_2|\mathcal Y|-H(\text{row})$ still holds. For any discrete channel, $C\le\min(\log_2|\mathcal X|,\log_2|\mathcal Y|)$." />
        </P>
      </Section>

      <Section id="noise" title="Noise in long blocks">
        <P>
          With 10 bits and flip probability 0.1, one flip is the most likely
          outcome. At 1000 bits, the fraction of flipped bits clusters tightly
          around 0.1 even though each individual flip remains random.
        </P>
        <NoiseCloud />
        <P>
          <MathText text="Each code word lands inside a noise cloud of roughly $2^{n\,h(p)}$ likely output strings out of $2^n$ total strings. Keeping those clouds disjoint allows at most $2^n/2^{n\,h(p)}=2^{n(1-h(p))}$ code words. The exponent is $nC$, where $C=1-h(p)$, which caps the reliable rate $R=k/n$ below $C$." />
        </P>
      </Section>

      <Section id="theorem" title="Shannon's coding theorem">
        <P>
          Packing noise clouds gives an upper bound, and Shannon's channel
          coding theorem proves that bound is achievable. For any rate below
          capacity, sufficiently long codes make the error probability
          arbitrarily small. Above capacity, reliable transmission is
          impossible. The shaded green region covers every rate below C.
        </P>
        <RateMap />
        <P>
          <MathText text="Repetition codes (gold) lower error probability while pushing the rate toward zero. Longer Hamming codes (rose) raise the rate toward 1, yet under mild noise their error rate climbs with block length because they still correct only one flip per block. As $p$ increases, the capacity line moves left and each point becomes hollow once its rate exceeds $C$. Below $C$, Shannon's theorem guarantees reliable codes exist without giving a construction." />
        </P>
        <P>
          <MathText text="Source coding and channel coding separate cleanly. A source of entropy $H$ emitting $v_s$ symbols per second fits through a channel used $v_c$ times per second whenever $H\,v_s < C\,v_c$. Source coding strips unstructured redundancy down to $H$, and channel coding adds structured redundancy so the receiver can undo errors." />
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={regimeExam} />
      </Section>
    </LessonLayout>
  )
}
