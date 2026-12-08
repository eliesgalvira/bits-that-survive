import { ExamStepper } from '@/components/ExamStepper.tsx'
import { JointWorkbench } from '@/components/figures/JointWorkbench.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { P, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { ie54Exam } from '@/content/ie54-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'workbench', title: 'Five steps on one table' },
  { id: 'exam', title: 'Control 11-05-2022, Q11' },
]

export function EntropyPage() {
  return (
    <LessonLayout entries={toc}>
      <header className="mb-12">
        <h1 className="text-[2.1rem] leading-[1.15] sm:text-[2.6rem]">
          Conditional entropy from a joint table
        </h1>
        <P className="mt-4 text-mute">
          <MathText text="Given a joint table $p(x,y)$, how many bits are still left in $Y$ once you know $X$? The five steps below turn the table into an area picture for $H(Y\mid X)$ and the chain rule, followed by the full solution to the exam question it comes from." />
        </P>
      </header>

      <Section id="workbench" title="Five steps on one table">
        <JointWorkbench />
      </Section>

      <Section id="exam" title="Control 11-05-2022, question 11">
        <ExamStepper problem={ie54Exam} />
      </Section>
    </LessonLayout>
  )
}
