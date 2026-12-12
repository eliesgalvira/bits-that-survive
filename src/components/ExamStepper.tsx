import { useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { MathText } from '@/components/math/Tex.tsx'
import { useStepParam } from '@/components/useStepParam.ts'
import { cn } from '@/lib/cn.ts'

export type ExamStep = {
  readonly title: string
  /** Prose with $…$ math. */
  readonly body: string
  /** What this step leaves on the table, shown once you move past it. */
  readonly result: string
  readonly visual?: ReactNode
}

export type ExamProblem = {
  readonly id: string
  /** e.g. "Control 10-04-2026, question 4". */
  readonly source: string
  /** The statement as printed, in Spanish, with $…$ math. */
  readonly statement: string
  readonly statementVisual?: ReactNode
  readonly options: readonly string[]
  readonly answer: number
  readonly hint: string
  readonly steps: readonly ExamStep[]
}

export function ExamStepper({ problem }: { readonly problem: ExamProblem }) {
  const [guess, setGuess] = useState<number>()
  const total = problem.steps.length
  const [step, setStep] = useStepParam(problem.id, total)
  const current = problem.steps[step - 1]
  const done = step === total
  return (
    <div
      className="rounded-sm border border-rule bg-sheet shadow-[0_2px_0_var(--rule)]"
      aria-label={problem.source}
      role="group"
    >
      <div className="border-b border-rule p-4 sm:p-6">
        <blockquote
          lang="es"
          className="mt-2 max-w-[42rem] text-[1.05rem] italic leading-relaxed text-text"
        >
          <MathText text={problem.statement} />
        </blockquote>
        {problem.statementVisual}
        <ol
          lang="es"
          className="mt-4 grid gap-1.5 sm:grid-cols-2"
          aria-label="Options"
        >
          {problem.options.map((o, i) => {
            const selected = guess === i
            const right = (done || selected) && i === problem.answer
            return (
              <li key={o}>
                <button
                  type="button"
                  onClick={() => setGuess(i)}
                  aria-pressed={selected}
                  disabled={done}
                  className={cn(
                    'flex h-full w-full items-baseline gap-2 rounded-sm border px-3 py-2 text-left text-[0.98rem] enabled:cursor-pointer enabled:hover:border-ink',
                    right
                      ? 'border-ink bg-ink text-paper'
                      : selected
                        ? 'border-wrong text-wrong'
                        : 'border-rule bg-paper',
                  )}
                >
                  <span
                    className={cn(
                      'font-mono text-[0.85rem]',
                      right ? 'text-paper' : 'text-mute',
                    )}
                  >
                    {String.fromCharCode(97 + i)})
                  </span>
                  <MathText text={o} />
                  {right && (
                    <Check
                      aria-label="Correcta"
                      className="ml-auto size-4 shrink-0 self-center"
                    />
                  )}
                </button>
              </li>
            )
          })}
        </ol>
        <div aria-live="polite">
          {guess !== undefined && !done && (
            <p
              className={cn(
                'mt-3 text-base',
                guess === problem.answer ? 'text-known' : 'text-wrong',
              )}
            >
              {guess === problem.answer ? (
                'Correct. The steps below show why.'
              ) : (
                <MathText text={problem.hint} />
              )}
            </p>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-6">
        {step > 1 && (
          <ol className="mb-5 space-y-1 border-b border-rule pb-4 text-[0.98rem] text-mute">
            {problem.steps.slice(0, step - 1).map((s, i) => (
              <li key={s.title} className="flex gap-3">
                <span className="w-5 shrink-0 font-mono text-[0.85rem] leading-7">
                  {i + 1}
                </span>
                <MathText text={s.result} />
              </li>
            ))}
          </ol>
        )}
        {current !== undefined && (
          <div aria-live="polite">
            <h3 className="flex gap-3 text-[1.2rem]">
              <span className="w-5 shrink-0 font-mono text-[0.95rem] font-normal leading-8 text-mute">
                {step}
              </span>
              {current.title}
            </h3>
            <p className="mt-2 max-w-[42rem] pl-8 text-[1.05rem] leading-relaxed">
              <MathText text={current.body} />
            </p>
            {current.visual !== undefined && (
              <div className="mt-4 pl-0 sm:pl-8">{current.visual}</div>
            )}
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-2 sm:pl-8">
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 text-[0.98rem] text-text enabled:hover:border-ink disabled:opacity-40"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back
          </button>
          <button
            type="button"
            onClick={() => setStep(step + 1)}
            disabled={done}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-sm border border-ink bg-ink px-3.5 text-[0.98rem] text-paper disabled:opacity-40"
          >
            Next step
            <ArrowRight className="size-4" aria-hidden />
          </button>
          <span className="font-mono text-[0.8rem] text-mute sm:ml-2">
            Step {step} of {total}
          </span>
        </div>
      </div>
    </div>
  )
}
