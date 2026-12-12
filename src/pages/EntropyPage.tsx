import { ExamStepper } from '@/components/ExamStepper.tsx'
import { JointWorkbench } from '@/components/figures/JointWorkbench.tsx'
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
        A friend drops a pin at random on the first square and tells you its
        strip. In one strip you can name the column immediately. In another you
        still need two yes-or-no questions. How many bits does it take on
        average?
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
