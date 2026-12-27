import { ExamStepper } from '@/components/ExamStepper.tsx'
import { ChannelExplorer } from '@/components/figures/ChannelExplorer.tsx'
import { NoiseCloud } from '@/components/figures/NoiseCloud.tsx'
import { RateMap } from '@/components/figures/RateMap.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Es, LessonHeader, P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { regimeExam } from '@/content/regime-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'capacity', title: 'What crosses the channel' },
  { id: 'matrices', title: 'Reading a channel matrix' },
  { id: 'noise', title: 'Noise in long blocks' },
  { id: 'theorem', title: 'The coding theorem' },
  { id: 'exam', title: 'Exam-style question' },
]

const MATRICES = [
  {
    name: 'Equal rows',
    es: 'capacidad nula',
    tex: '\\begin{pmatrix}0.3&0.7\\\\0.3&0.7\\end{pmatrix}',
    capacity: '0',
    why: 'The output has the same distribution whatever you send.',
  },
  {
    name: 'One entry per row',
    es: 'determinista',
    tex: '\\begin{pmatrix}1&0\\\\1&0\\\\0&1\\end{pmatrix}',
    capacity: '\\log_2 2=1',
    why: 'The input fixes the output, so $H(Y\\mid X)=0$. Count the outputs that some input reaches, here two, and take the logarithm.',
  },
  {
    name: 'One entry per column',
    es: 'sin pérdida',
    tex: '\\begin{pmatrix}\\tfrac12&\\tfrac12&0&0\\\\0&0&\\tfrac14&\\tfrac34\\end{pmatrix}',
    capacity: '\\log_2|\\mathcal X|',
    why: 'The output fixes the input, so $H(X\\mid Y)=0$.',
  },
  {
    name: 'Rows and columns permuted',
    es: 'simétrico',
    tex: '\\begin{pmatrix}0.7&0.2&0.1\\\\0.1&0.7&0.2\\\\0.2&0.1&0.7\\end{pmatrix}',
    capacity: '\\log_2|\\mathcal Y|-H(\\text{row})',
    why: 'Every row has the same entropy, and a uniform input makes the output uniform.',
  },
]

export function ChannelsPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Channel capacity">
        <MathText text="A wire flips one bit in ten and never says which. It would be tempting to say that 90% of the information arrives. The figure below puts the number at 53%. Where does the rest go?" />
      </LessonHeader>

      <Section id="capacity" title="What crosses the channel">
        <P>
          <MathText text="The left side sends bits and the noise crosses some of them over. The curve shows the information $I(X;Y)$ that survives, for every way of mixing the inputs. Its highest point is the capacity $C$, in bits per use of the channel. The dot is the input you have chosen. Move it to the top." />
        </P>
        <ChannelExplorer />
        <P>
          <MathText text="The bar splits what the receiver sees, $H(Y)$. Green came from the input. Gold is $H(Y\mid X)$, surprise that the noise added. The channel fixes the noise and you choose the input, so $C=\max_{p(x)} I(X;Y)$ belongs to the channel alone." />
        </P>
        <P>
          These channels have no memory. Each bit is disturbed on its own,
          whatever happened before. When errors arrive in bursts, write the bits
          into a table by rows and send them by columns. After undoing the swap,
          the errors of a burst are spread out. This is interleaving,{' '}
          <Es>entrelazado</Es>.
        </P>
      </Section>

      <Section id="matrices" title="Reading a channel matrix">
        <P>
          Row x of the matrix lists the chances of each output after sending x.
          Four patterns give the capacity without any maximization.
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
          <MathText text="If the rows are permutations of each other but the columns only add up to the same total, the channel is weakly symmetric, and the same formula holds. In every case $C\le\min(\log_2|\mathcal X|,\log_2|\mathcal Y|)$." />
        </P>
      </Section>

      <Section id="noise" title="Noise in long blocks">
        <P>
          With 10 bits and a flip chance of 0.1, one flip is likely, and three
          are no great surprise. Raise the block to 1000 bits. The fraction of
          flipped bits settles next to 0.1, and the block becomes predictable
          even though no single bit is.
        </P>
        <NoiseCloud />
        <P>
          <MathText text="Around each code word sits a cloud of about $2^{n\,h(p)}$ strings that the noise is likely to produce. All the strings together are $2^n$. Clouds that do not overlap can be told apart, and at most about $2^n/2^{n\,h(p)}=2^{n(1-h(p))}$ of them fit. The exponent is the capacity again. A code with $2^{k}$ words therefore needs a rate $R=k/n$ below $C$." />
        </P>
      </Section>

      <Section id="theorem" title="The coding theorem">
        <P>
          Counting clouds gives an upper limit. Shannon showed that the limit
          can be approached: for any rate below the capacity there are codes
          whose error probability is as small as you like, if the blocks are
          long enough. Above the capacity no code can do it. The green region
          holds everything the theorem promises for this channel.
        </P>
        <RateMap />
        <P>
          <MathText text="Repeating each bit lowers the errors and the rate together, so the gold dots run off to the left. Longer Hamming codes go the other way. Their rate rises towards 1 whatever the channel is, and with weak noise their errors grow with the length. Dots with a rate above $C$ are drawn hollow. Raise $p$ and $C$ sweeps past them, and no code at those rates can be made reliable. At any rate below $C$ the theorem promises as few errors as you ask for. It does not say how to build the code." />
        </P>
        <P>
          <MathText text="Compression and protection can be designed separately. A source with entropy $H$ that emits $v_s$ symbols per second fits through a channel used $v_c$ times per second when $H\,v_s< C\,v_c$. The first coder removes redundancy that does not help. The second adds redundancy that does." />
        </P>
      </Section>

      <Section id="exam" title="Exam-style question">
        <ExamStepper problem={regimeExam} />
      </Section>
    </LessonLayout>
  )
}
