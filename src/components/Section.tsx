import type { ReactNode } from 'react'
import { cn } from '@/lib/cn.ts'

/** A lesson section: heading, then whatever it holds. */
export function Section({
  id,
  title,
  children,
  className,
}: {
  readonly id: string
  readonly title: string
  readonly children: ReactNode
  readonly className?: string
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      className={cn('mt-20 first:mt-0', className)}
    >
      <h2
        id={`${id}-h`}
        className="text-[1.6rem] leading-tight sm:text-[1.85rem]"
      >
        {title}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  )
}

/** A paragraph of lesson prose at reading width. */
export function P({
  children,
  className,
}: {
  readonly children: ReactNode
  readonly className?: string
}) {
  return (
    <p className={cn('max-w-[42rem] text-[1.08rem] leading-[1.65]', className)}>
      {children}
    </p>
  )
}

/** The frame around an interactive figure. */
export function Figure({
  children,
  className,
  label,
}: {
  readonly children: ReactNode
  readonly className?: string
  readonly label: string
}) {
  return (
    <figure
      aria-label={label}
      className={cn(
        'rounded-lg border border-rule bg-sheet p-4 sm:p-6',
        className,
      )}
    >
      {children}
    </figure>
  )
}
