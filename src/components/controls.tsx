import type { ReactNode } from 'react'
import { MathText } from '@/components/math/Tex.tsx'
import { cn } from '@/lib/cn.ts'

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
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              'min-h-9 rounded-md border px-3 py-1 text-[0.95rem] transition-colors',
              tone === 'paper'
                ? on
                  ? 'border-ink bg-ink text-paper'
                  : 'border-rule-strong bg-sheet text-text hover:border-ink'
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
  readonly display: ReactNode
  readonly min: number
  readonly max: number
  readonly step: number
  readonly onChange: (v: number) => void
  readonly tone?: 'paper' | 'plate'
  readonly id: string
}) {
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
              'font-mono text-[1.15rem] leading-tight',
              tone === 'plate' ? 'text-plate-fg' : 'text-ink',
              it.emphasis === true &&
                (tone === 'plate' ? 'text-gold' : 'font-semibold'),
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
