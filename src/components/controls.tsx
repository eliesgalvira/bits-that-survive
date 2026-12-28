import type { CSSProperties, ReactNode } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { MathText } from '@/components/math/Tex.tsx'
import { cn } from '@/lib/cn.ts'
import { useLocale } from '@/lib/locale-context.ts'

type Option<T extends string | number> = {
  readonly value: T
  readonly label: string
}

/** A row of mutually exclusive choices. Labels may hold $…$ math. */
export function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  tone = 'paper',
  className,
}: {
  readonly label: string
  readonly options: readonly Option<T>[]
  readonly value: T
  readonly onChange: (v: T) => void
  readonly tone?: 'paper' | 'plate'
  readonly className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('flex flex-wrap gap-1.5', className)}
    >
      {options.map((o, i) => {
        const on = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={
              on ||
              (i === 0 && !options.some((option) => option.value === value))
                ? 0
                : -1
            }
            onKeyDown={(e) => {
              const delta =
                e.key === 'ArrowRight' || e.key === 'ArrowDown'
                  ? 1
                  : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
                    ? -1
                    : 0
              if (delta === 0) return
              e.preventDefault()
              const next = (i + delta + options.length) % options.length
              const control = e.currentTarget.parentElement?.children[next]
              if (control instanceof HTMLButtonElement) {
                control.focus()
                control.click()
              }
            }}
            onClick={() => {
              if (!on) onChange(o.value)
            }}
            className={cn(
              'min-h-10 cursor-pointer rounded-sm border px-3 py-1 text-[0.95rem] transition-colors',
              tone === 'paper'
                ? on
                  ? 'border-ink bg-ink text-paper'
                  : 'border-rule-strong bg-sheet text-text hover:border-ink hover:bg-paper'
                : on
                  ? 'border-gold bg-gold text-plate'
                  : 'border-plate-rule bg-transparent text-plate-fg hover:border-plate-mute',
            )}
          >
            <MathText text={o.label} />
          </button>
        )
      })}
    </div>
  )
}

/** A labelled slider with its live value beside the label. */
export function Slider({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
  tone = 'paper',
  id,
}: {
  readonly label: string
  readonly value: number
  readonly display: string | number
  readonly min: number
  readonly max: number
  readonly step: number
  readonly onChange: (v: number) => void
  readonly tone?: 'paper' | 'plate'
  readonly id: string
}) {
  const progress: CSSProperties & { '--progress': string } = {
    '--progress': `${((value - min) / (max - min)) * 100}%`,
  }
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={id}
          className={tone === 'plate' ? 'text-plate-fg' : 'text-text'}
        >
          <MathText text={label} />
        </label>
        <span
          className={cn(
            'font-mono text-[0.9rem]',
            tone === 'plate' ? 'text-plate-fg' : 'text-ink',
          )}
        >
          {display}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className={cn('range', tone === 'plate' && 'range-plate')}
        style={progress}
        aria-valuetext={String(display)}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export type ReadoutItem = {
  /** KaTeX for the quantity, e.g. `H(Y\mid X)`. */
  readonly tex: string
  readonly value: ReactNode
  readonly unit?: string
  readonly emphasis?: boolean
}

/** Live numbers under a figure, each named by its formula. */
export function Readouts({
  items,
  tone = 'paper',
  className,
}: {
  readonly items: readonly ReadoutItem[]
  readonly tone?: 'paper' | 'plate'
  readonly className?: string
}) {
  return (
    <dl className={cn('flex flex-wrap gap-x-8 gap-y-3', className)}>
      {items.map((it) => (
        <div key={it.tex} className="min-w-0">
          <dt
            className={cn(
              'text-[0.95rem]',
              tone === 'plate' ? 'text-plate-mute' : 'text-mute',
            )}
          >
            <MathText text={`$${it.tex}$`} />
          </dt>
          <dd
            className={cn(
              'font-mono text-[1.25rem] leading-tight',
              tone === 'plate' ? 'text-plate-fg' : 'text-ink',
              it.emphasis === true &&
                (tone === 'plate' ? 'text-gold' : 'font-semibold text-known'),
            )}
          >
            {it.value}
            {it.unit !== undefined && (
              <span
                className={cn(
                  'ml-1.5 text-[0.85rem]',
                  tone === 'plate' ? 'text-plate-mute' : 'text-mute',
                )}
              >
                {it.unit}
              </span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Tabs across the top edge of a figure that is built up in steps. */
export function StepTabs({
  titles,
  step,
  onStep,
}: {
  readonly titles: readonly string[]
  readonly step: number
  readonly onStep: (n: number) => void
}) {
  const { t } = useLocale()
  return (
    <>
      <ol
        className="-mx-4 -mt-4 mb-5 grid auto-cols-fr grid-flow-col border-b border-rule sm:-mx-7 sm:-mt-7 sm:mb-6"
        aria-label={t('Pasos', 'Steps')}
      >
        {titles.map((title, i) => {
          const n = i + 1
          const on = n === step
          return (
            <li key={title}>
              <button
                type="button"
                aria-label={t(`Paso ${n}, ${title}`, `Step ${n}, ${title}`)}
                aria-current={on ? 'step' : undefined}
                onClick={() => onStep(n)}
                className={cn(
                  'flex h-full w-full cursor-pointer items-center justify-center gap-2 py-3 transition-colors',
                  on ? 'bg-ink text-paper' : 'hover:bg-gold-wash',
                )}
              >
                <span
                  className={cn(
                    'font-mono text-sm',
                    on ? 'text-gold-on-ink' : 'text-gold-ink',
                  )}
                >
                  0{n}
                </span>
                <span className="hidden text-base sm:block">{title}</span>
              </button>
            </li>
          )
        })}
      </ol>
      <h3 className="mb-2 text-xl sm:hidden">{titles[step - 1]}</h3>
    </>
  )
}

/** Back and Next through a worked procedure, with the count between them. */
export function StepButtons({
  step,
  total,
  onStep,
  next,
  className,
}: {
  readonly step: number
  readonly total: number
  readonly onStep: (n: number) => void
  readonly next?: string
  readonly className?: string
}) {
  const { t } = useLocale()
  const nextLabel = next ?? t('Paso siguiente', 'Next step')
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <button
        type="button"
        onClick={() => onStep(step - 1)}
        disabled={step === 1}
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm border border-rule-strong bg-paper px-3.5 text-[0.98rem] text-text enabled:hover:border-ink disabled:cursor-default disabled:opacity-40"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {t('Anterior', 'Back')}
      </button>
      <button
        type="button"
        onClick={() => onStep(step + 1)}
        disabled={step === total}
        className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-sm border border-ink bg-ink px-3.5 text-[0.98rem] text-paper disabled:cursor-default disabled:opacity-40"
      >
        {nextLabel}
        <ArrowRight className="size-4" aria-hidden />
      </button>
      <span className="font-mono text-[0.8rem] text-mute sm:ml-2">
        {t(`Paso ${step} de ${total}`, `Step ${step} of ${total}`)}
      </span>
    </div>
  )
}

/** A named control, label on the left where there is room. */
export function ControlRow({
  label,
  children,
}: {
  readonly label: string
  readonly children: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="text-[0.95rem] text-mute">
        <MathText text={label} />
      </span>
      {children}
    </div>
  )
}
