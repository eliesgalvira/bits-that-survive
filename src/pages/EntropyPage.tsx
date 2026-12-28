import { ExamStepper } from '@/components/ExamStepper.tsx'
import { JointWorkbench } from '@/components/figures/JointWorkbench.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { LessonHeader, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { ie54Exam } from '@/content/ie54-exam.tsx'

const toc: readonly TocEntry[] = [
  { id: 'workbench', title: 'The probability square' },
  { id: 'exam', title: 'Control 11-05-2022, Q11' },
]

export function EntropyPage() {
  return (
    <LessonLayout entries={toc}>
      <LessonHeader title="Conditional entropy">
        <MathText text="Once you know the row $X$ of a joint probability table, how many bits of uncertainty remain in the column $Y$? These five steps build $H(Y\mid X)$ directly from a past exam table." />
      </LessonHeader>
      <Section id="workbench" title="The probability square">
        <JointWorkbench />
      </Section>
      <Section id="exam" title="Control 11-05-2022, question 11">
        <ExamStepper problem={ie54Exam} />
      </Section>
    </LessonLayout>
  )
}
