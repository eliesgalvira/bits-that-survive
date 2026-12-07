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
          <MathText text="Many entropy questions in the exams give you a table of $p(x,y)$ and ask for $H(Y\mid X)$, $H(X,Y)$ or $I(X;Y)$. The figure builds all of them from one table in five steps, and the section after it works the exam question that table comes from." />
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
