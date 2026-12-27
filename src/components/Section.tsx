import type { ReactNode } from 'react'
import { cn } from '@/lib/cn.ts'

export function LessonHeader({
  title,
  children,
}: {
  readonly title: string
  readonly children: ReactNode
}) {
  return (
    <header className="mb-9 border-b border-rule-strong pb-7 sm:mb-12 sm:pb-10">
      <h1 className="text-[2.4rem] font-normal leading-[1.06] tracking-[-0.045em] sm:text-[3.6rem]">
        {title}
      </h1>
      <P className="mt-4 max-w-[43rem] text-lg leading-relaxed text-mute sm:mt-5 sm:text-[1.3rem]">
        {children}
      </P>
    </header>
  )
}

export function Section({
  id,
  title,
  children,
}: {
  readonly id: string
  readonly title: string
  readonly children: ReactNode
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      className="mt-14 first-of-type:mt-0 sm:mt-20"
    >
      <h2
        id={`${id}-h`}
        className="text-[1.8rem] leading-tight tracking-tight sm:text-[2.25rem]"
      >
        {title}
      </h2>
      <div className="mt-4 space-y-5">{children}</div>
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
    <p className={cn('max-w-[44rem] text-[1.125rem] leading-[1.6]', className)}>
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
        'rounded-sm border border-rule bg-sheet p-4 shadow-[0_2px_0_var(--rule)] sm:p-7',
        className,
      )}
    >
      {children}
    </figure>
  )
}

/** The Spanish name of a term, as the exam prints it. */
export function Es({ children }: { readonly children: string }) {
  return (
    <i lang="es" className="text-ink">
      {children}
    </i>
  )
}
