import { useState, type KeyboardEvent } from 'react'
import { Check, X } from 'lucide-react'
import { Choice, ControlRow, Readouts } from '@/components/controls.tsx'
import { MathText } from '@/components/math/Tex.tsx'
import { Scrollable } from '@/components/Scrollable.tsx'
import { useLessonParams } from '@/components/useStepParam.ts'
import { NONE, TOPICS } from '@/content/practice/kit.ts'
import {
  grade,
  paper,
  PENALTY,
  worth,
  type PaperQuestion,
} from '@/content/practice/paper.ts'
import { cn } from '@/lib/cn.ts'
import { num } from '@/lib/format.ts'
import { useLocale, type Locale } from '@/lib/locale-context.ts'
import { LocalizedLink as Link } from '@/lib/locale.tsx'

const BLANK = '-'
/** Two decimals with a true minus sign. */
const total = (v: number, locale: Locale) =>
  num(`${v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)}`, locale)
const points = (v: number, locale: Locale) =>
  v > 0 ? `+${total(v, locale)}` : total(v, locale)

/**
 * Arrow keys move between the options and leave the choice to Space, because
 * choosing can mark the question on the spot.
 */
function moveFocus(e: KeyboardEvent<HTMLButtonElement>) {
  const delta =
    e.key === 'ArrowRight' || e.key === 'ArrowDown'
      ? 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
        ? -1
        : 0
  const group = e.currentTarget.parentElement
  if (delta === 0 || group === null) return
  e.preventDefault()
  const all = [...group.children]
  const next = all.indexOf(e.currentTarget) + delta + all.length
  const target = all[next % all.length]
  if (target instanceof HTMLButtonElement) target.focus()
}

function QuestionCard({
  question,
  number,
  given,
  marked,
  onAnswer,
}: {
  readonly question: PaperQuestion
  readonly number: number
  readonly given: number | null
  /** The verdict and the explanation are showing. */
  readonly marked: boolean
  readonly onAnswer: (option: number | null) => void
}) {
  const { locale, t } = useLocale()
  const right = given === question.answer
  const topic = TOPICS[question.topic]
  const tall = question.options.some((o) => o !== NONE && o.length > 30)
  return (
    <li
      id={`q${number}`}
      className="scroll-mt-32 border-b border-rule py-6 sm:py-7"
    >
      <div className="flex items-baseline gap-4">
        <span className="w-9 shrink-0 font-mono text-[0.95rem] text-gold-ink">
          {String(number).padStart(2, '0')}
          <span className="block text-[0.8rem] text-mute">
            {num(worth(question), locale)}
            <span className="sr-only"> {t('puntos', 'points')}</span>
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <Scrollable>
            <p
              lang="es"
              className="w-full max-w-[44rem] text-[1.1rem] leading-relaxed"
            >
              <MathText text={question.statement} />
            </p>
          </Scrollable>
          <div
            role="radiogroup"
            aria-label={t(
              `Respuestas a la pregunta ${number}`,
              `Answers to question ${number}`,
            )}
            lang="es"
            className={cn(
              'mt-3.5 grid gap-1.5',
              question.kind === 'truth'
                ? 'max-w-80 grid-cols-2'
                : tall
                  ? 'max-w-[44rem]'
                  : 'max-w-[44rem] sm:grid-cols-2',
            )}
          >
            {question.options.map((o, i) => {
              const picked = given === i
              const correct = marked && i === question.answer
              return (
                <button
                  key={o}
                  type="button"
                  role="radio"
                  aria-checked={picked}
                  tabIndex={picked || (given === null && i === 0) ? 0 : -1}
                  disabled={marked}
                  onKeyDown={moveFocus}
                  onClick={() => onAnswer(picked ? null : i)}
                  className={cn(
                    'flex min-h-11 items-center gap-2.5 rounded-sm border px-3 py-1.5 text-left enabled:cursor-pointer enabled:hover:border-ink',
                    correct
                      ? 'border-known bg-known-wash text-ink'
                      : picked
                        ? marked
                          ? 'border-wrong text-wrong'
                          : 'border-ink bg-ink text-paper'
                        : 'border-rule-strong bg-sheet',
                  )}
                >
                  {question.kind === 'choice' && (
                    <span className="font-mono text-[0.85rem] opacity-75">
                      {String.fromCharCode(97 + i)})
                    </span>
                  )}
                  <MathText text={o} />
                  {marked && (correct || picked) && (
                    <span className="ml-auto">
                      {correct ? (
                        <Check
                          aria-label={t('Correcta', 'Right')}
                          className="size-4"
                        />
                      ) : (
                        <X
                          aria-label={t('Incorrecta', 'Wrong')}
                          className="size-4"
                        />
                      )}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          {marked && (
            <div className="mt-4 max-w-[44rem]">
              <p>
                <strong
                  className={cn(
                    'font-mono text-[0.95rem]',
                    given === null
                      ? 'text-mute'
                      : right
                        ? 'text-known'
                        : 'text-wrong',
                  )}
                >
                  {given === null
                    ? t('En blanco.', 'Blank.')
                    : points(right ? worth(question) : -PENALTY, locale)}
                </strong>{' '}
                <MathText text={question.why} />{' '}
                <Link
                  to={question.path ?? topic.path}
                  className="prose-link whitespace-nowrap"
                >
                  {t('Ver la lección', 'See the lesson')}
                </Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}

export function PracticePaper() {
  const { locale, t } = useLocale()
  const [params, setParams] = useLessonParams({
    paper: '1',
    scope: 'all',
    marking: 'end',
    answers: '',
    done: '',
  })
  /** The change that is waiting for a yes, because it discards answers. */
  const [leaving, setLeaving] = useState<Partial<typeof params> | null>(null)
  const raw = Number(params.paper)
  const seed = Number.isInteger(raw) && raw > 0 && raw < 1e6 ? raw : 1
  const scope = params.scope === 'coding' ? 'coding' : 'all'
  const atOnce = params.marking === 'now'
  const done = params.done === '1'
  const questions = paper(seed, scope, locale)
  const answers = questions.map((q, i) => {
    const c = params.answers[i] ?? BLANK
    const n = /^[0-3]$/.test(c) ? Number(c) : null
    return n !== null && n < q.options.length ? n : null
  })
  const answered = answers.filter((a) => a !== null).length
  const score = grade(questions, answers)

  const answer = (index: number, option: number | null) =>
    setParams({
      answers: answers
        .map((a, i) => (i === index ? option : a))
        .map((a) => (a === null ? BLANK : String(a)))
        .join('')
        .replace(/-+$/, ''),
    })
  const open = (next: Partial<typeof params>) => {
    setLeaving(null)
    setParams({ answers: '', done: '', ...next })
    window.scrollTo({ top: 0 })
  }
  /** Opens another paper, and asks first when this one is half done. */
  const restart = (next: Partial<typeof params>) => {
    if (answered > 0 && !done) setLeaving(next)
    else open(next)
  }
  const handIn = () => {
    setLeaving(null)
    setParams({ done: '1' })
    window.scrollTo({ top: 0 })
  }

  return (
    <div>
      <div className="space-y-4 border-b border-rule-strong pb-6">
        <ControlRow label={t('Temario', 'Topics')}>
          <Choice
            label={t('Temario', 'Topics')}
            value={scope}
            onChange={(v) => restart({ scope: v })}
            options={[
              { value: 'all', label: t('Curso completo', 'Whole course') },
              {
                value: 'coding',
                label: t(
                  'Codificación de fuente y de canal',
                  'Source and channel coding',
                ),
              },
            ]}
          />
        </ControlRow>
        <ControlRow label={t('Corrección', 'Marking')}>
          <Choice
            label={t('Corrección', 'Marking')}
            value={atOnce ? 'now' : 'end'}
            onChange={(v) => setParams({ marking: v })}
            options={[
              { value: 'end', label: t('Al final', 'At the end') },
              {
                value: 'now',
                label: t('Tras cada respuesta', 'After each answer'),
              },
            ]}
          />
        </ControlRow>
        {!done && !atOnce && (
          <p className="text-[0.98rem] text-mute">
            {t(
              'Pulsa de nuevo una opción seleccionada para dejarla en blanco.',
              'Click a selected answer again to clear it.',
            )}
          </p>
        )}
      </div>

      <div className="sticky top-14 z-10 -mx-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-rule bg-paper px-4 py-2.5 sm:top-[4.5rem]">
        <p aria-live="polite">
          <span className="font-semibold text-ink">
            {t(`Modelo ${seed}`, `Paper ${seed}`)}
          </span>{' '}
          <span className="text-mute">
            {done
              ? t(
                  `nota ${total(score.points, 'es')} sobre 10`,
                  `scored ${total(score.points, 'en')} out of 10`,
                )
              : atOnce
                ? t(
                    `${answered} de 24 respondidas, ${points(score.points, 'es')} por ahora`,
                    `${answered} of 24 answered, ${points(score.points, 'en')} so far`,
                  )
                : t(
                    `${answered} de 24 respondidas`,
                    `${answered} of 24 answered`,
                  )}
          </span>
        </p>
        <span className="flex gap-2">
          {!done && (
            <button
              type="button"
              onClick={handIn}
              disabled={answered === 0}
              className="min-h-10 cursor-pointer rounded-sm border border-ink bg-ink px-3.5 text-[0.98rem] text-paper disabled:cursor-default disabled:opacity-40"
            >
              {t('Entregar', 'Hand in')}
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              restart({ paper: String(1 + Math.floor(Math.random() * 9999)) })
            }
            className={cn(
              done || 'hidden sm:block',
              'min-h-10 cursor-pointer rounded-sm border border-rule-strong bg-sheet px-3.5 text-[0.98rem] hover:border-ink',
            )}
          >
            {t('Nuevo modelo', 'New paper')}
          </button>
        </span>
        {leaving !== null && (
          <div
            role="alert"
            className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 border-t border-rule pt-2.5"
          >
            <p>
              {t(
                answered === 1
                  ? 'Se perderá tu respuesta.'
                  : `Se perderán tus ${answered} respuestas.`,
                `This discards your ${answered} ${answered === 1 ? 'answer' : 'answers'}.`,
              )}
            </p>
            <span className="flex gap-2">
              <button
                type="button"
                onClick={() => open(leaving)}
                className="min-h-10 cursor-pointer rounded-sm border border-wrong bg-sheet px-3.5 text-[0.98rem] text-wrong hover:border-ink"
              >
                {t('Descartar', 'Discard')}
              </button>
              <button
                type="button"
                onClick={() => setLeaving(null)}
                className="min-h-10 cursor-pointer rounded-sm border border-rule-strong bg-sheet px-3.5 text-[0.98rem] hover:border-ink"
              >
                {t('Seguir con este', 'Keep this paper')}
              </button>
            </span>
          </div>
        )}
      </div>

      {done && (
        <div className="border-b border-rule-strong py-6">
          <Readouts
            items={[
              {
                tex: t('\\text{nota}', '\\text{score}'),
                value: total(score.points, locale),
                unit: t('de 10', 'of 10'),
                emphasis: true,
              },
              {
                tex: t('\\text{aciertos}', '\\text{right}'),
                value: score.right,
              },
              {
                tex: t('\\text{fallos}', '\\text{wrong}'),
                value: score.wrong,
              },
              {
                tex: t('\\text{en blanco}', '\\text{blank}'),
                value: score.blank,
              },
              {
                tex: t('\\text{penalización}', '\\text{penalty}'),
                value: num((score.wrong * PENALTY).toFixed(2), locale),
              },
            ]}
          />
          <ol
            className="mt-5 flex flex-wrap gap-1"
            aria-label={t('Resultados por pregunta', 'Results by question')}
          >
            {questions.map((q, i) => {
              const a = answers[i] ?? null
              return (
                <li key={q.id}>
                  <a
                    href={`#q${i + 1}`}
                    onClick={(e) => {
                      e.preventDefault()
                      document
                        .getElementById(`q${i + 1}`)
                        ?.scrollIntoView({ block: 'start' })
                    }}
                    aria-label={t(
                      `Pregunta ${i + 1}, ${a === null ? 'en blanco' : a === q.answer ? 'correcta' : 'incorrecta'}`,
                      `Question ${i + 1}, ${a === null ? 'blank' : a === q.answer ? 'right' : 'wrong'}`,
                    )}
                    className={cn(
                      'flex size-9 items-center justify-center rounded-sm border font-mono text-[0.9rem] hover:border-ink',
                      a === null
                        ? 'border-rule-strong text-mute'
                        : a === q.answer
                          ? 'border-known bg-known-wash text-ink'
                          : 'border-wrong font-semibold text-wrong',
                    )}
                  >
                    {i + 1}
                  </a>
                </li>
              )
            })}
          </ol>
        </div>
      )}

      <ol>
        {questions.map((q, i) => (
          <QuestionCard
            key={q.id}
            question={q}
            number={i + 1}
            given={answers[i] ?? null}
            marked={done || (atOnce && (answers[i] ?? null) !== null)}
            onAnswer={(option) => answer(i, option)}
          />
        ))}
      </ol>

      {!done && (
        <button
          type="button"
          onClick={handIn}
          disabled={answered === 0}
          className="mt-8 min-h-11 cursor-pointer rounded-sm border border-ink bg-ink px-5 text-paper disabled:cursor-default disabled:opacity-40"
        >
          {t('Entregar', 'Hand in')}
        </button>
      )}
    </div>
  )
}
