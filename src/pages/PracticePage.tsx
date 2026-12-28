import { PracticePaper } from '@/components/PracticePaper.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { LessonHeader, P } from '@/components/Section.tsx'
import { useLocale } from '@/lib/locale-context.ts'

export function PracticePage() {
  const { t } = useLocale()
  return (
    <div className="page-width max-w-[54rem] pt-6 sm:pt-12 xl:max-w-none">
      <div className="max-w-[54rem]">
        <LessonHeader title={t('Examen de práctica', 'Practice paper')}>
          {t(
            '16 afirmaciones de verdadero o falso y 8 problemas de cuatro opciones (10 puntos en total). La URL guarda el número de modelo y tus respuestas.',
            '16 true/false statements and 8 four-option problems (10 points total). The URL stores the paper number and your answers.',
          )}
        </LessonHeader>
        <P className="mb-8">
          <MathText
            text={t(
              'Cada acierto suma $0{,}25$ en verdadero o falso y $0{,}75$ en los problemas de cuatro opciones. Cada fallo resta $0{,}25$, y las respuestas en blanco puntúan $0$. Contestar al azar tiene valor esperado $0$ en ambas partes ($\\tfrac14\\cdot 0{,}75 - \\tfrac34\\cdot 0{,}25 = 0$). En cuanto descartas una opción incorrecta, responder suma puntos de media.',
              'Correct answers earn $0.25$ on true/false and $0.75$ on four-option problems. Every wrong answer deducts $0.25$, and blanks score $0$. Random guessing has expected value $0$ in both parts ($\\tfrac14\\cdot 0.75 - \\tfrac34\\cdot 0.25 = 0$). Once you rule out one wrong option, guessing earns points on average.',
            )}
          />
        </P>
        <PracticePaper />
      </div>
    </div>
  )
}
