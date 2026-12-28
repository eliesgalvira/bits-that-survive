import { useMemo } from 'react'
import { ExamStepper } from '@/components/ExamStepper.tsx'
import { JointWorkbench } from '@/components/figures/JointWorkbench.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { LessonHeader, Section } from '@/components/Section.tsx'
import { LessonLayout, type TocEntry } from '@/components/Toc.tsx'
import { ie54Exam } from '@/content/ie54-exam.tsx'
import { useLocale } from '@/lib/locale-context.ts'

export function EntropyPage() {
  const { locale, t } = useLocale()
  const toc = useMemo(
    (): readonly TocEntry[] => [
      {
        id: 'workbench',
        title:
          locale === 'es'
            ? 'El cuadrado de probabilidad'
            : 'The probability square',
      },
      {
        id: 'exam',
        title:
          locale === 'es'
            ? 'Control 11-05-2022, P11'
            : 'Control 11-05-2022, Q11',
      },
    ],
    [locale],
  )
  const problem = useMemo(() => ie54Exam(locale), [locale])

  return (
    <LessonLayout entries={toc}>
      <LessonHeader title={t('Entropía condicionada', 'Conditional entropy')}>
        <MathText
          text={t(
            'Cuando ya conoces la fila $X$ de una tabla de probabilidades conjuntas, ¿cuántos bits de incertidumbre quedan en la columna $Y$? Estos cinco pasos construyen $H(Y\\mid X)$ directamente sobre una tabla de un control anterior.',
            'Once you know the row $X$ of a joint probability table, how many bits of uncertainty remain in the column $Y$? These five steps build $H(Y\\mid X)$ directly from a past exam table.',
          )}
        />
      </LessonHeader>
      <Section
        id="workbench"
        title={t('El cuadrado de probabilidad', 'The probability square')}
      >
        <JointWorkbench />
      </Section>
      <Section
        id="exam"
        title={t(
          'Control 11-05-2022, pregunta 11',
          'Control 11-05-2022, question 11',
        )}
      >
        <ExamStepper problem={problem} />
      </Section>
    </LessonLayout>
  )
}
