import { PracticePaper } from '@/components/PracticePaper.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { LessonHeader, P } from '@/components/Section.tsx'

export function PracticePage() {
  return (
    <div className="page-width max-w-[54rem] pt-6 sm:pt-12 xl:max-w-none">
      <div className="max-w-[54rem]">
        <LessonHeader title="Practice paper">
          16 true/false statements and 8 four-option problems (10 points total).
          The URL stores the paper number and your answers.
        </LessonHeader>
        <P className="mb-8">
          <MathText text="Correct answers earn $0.25$ on true/false and $0.75$ on four-option problems. Every wrong answer deducts $0.25$, and blanks score $0$. Random guessing has expected value $0$ in both parts ($\tfrac14\cdot 0.75 - \tfrac34\cdot 0.25 = 0$). Once you rule out one wrong option, guessing earns points on average." />
        </P>
        <PracticePaper />
      </div>
    </div>
  )
}
