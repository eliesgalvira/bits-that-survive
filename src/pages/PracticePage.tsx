import { PracticePaper } from '@/components/PracticePaper.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { LessonHeader, P } from '@/components/Section.tsx'

export function PracticePage() {
  return (
    <div className="page-width max-w-[54rem] pt-6 sm:pt-12 xl:max-w-none">
      <div className="max-w-[54rem]">
        <LessonHeader title="Practice paper">
          Sixteen statements to judge and eight problems with four options, for
          10 points in all. Every paper has a number, and its address keeps your
          answers.
        </LessonHeader>
        <P className="mb-8">
          <MathText text="A right answer is worth $0.25$ on the first sixteen and $0.75$ on the last eight. A wrong one costs $0.25$ anywhere, and a blank costs nothing. A blind guess is worth $0$ on average in both parts, since $\tfrac14\cdot 0.75-\tfrac34\cdot 0.25=0$. Rule out one option of a problem and guessing starts to pay. Tap an answer again to leave the question blank." />
        </P>
        <PracticePaper />
      </div>
    </div>
  )
}
