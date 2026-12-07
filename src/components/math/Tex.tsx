import { displayTex, inlineTex, splitMath } from '@/components/math/katex.ts'
import { cn } from '@/lib/cn.ts'

/** One inline formula. */
export function Tex({
  children,
  className,
}: {
  readonly children: string
  readonly className?: string
}) {
  return (
    <span
      className={cn('whitespace-nowrap', className)}
      dangerouslySetInnerHTML={{ __html: inlineTex(children) }}
    />
  )
}

/** A centered display formula. */
export function TexBlock({
  children,
  className,
}: {
  readonly children: string
  readonly className?: string
}) {
  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: displayTex(children) }}
    />
  )
}

/** Prose with $…$ formulas inside. Short formulas never break across lines. */
export function MathText({
  text,
  className,
}: {
  readonly text: string
  readonly className?: string
}) {
  return (
    <span className={className}>
      {splitMath(text).map((s, i) =>
        s.kind === 'math' ? (
          <span
            key={i}
            className={s.content.length <= 40 ? 'whitespace-nowrap' : undefined}
            dangerouslySetInnerHTML={{ __html: inlineTex(s.content) }}
          />
        ) : (
          <span key={i}>{s.content}</span>
        ),
      )}
    </span>
  )
}
