import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn.ts'

/**
 * Horizontal scroll container that fades an edge only while content overflows
 * in that direction.
 */
export function Scrollable({
  children,
  className,
  contentClassName,
  focusX,
}: {
  readonly children: ReactNode
  readonly className?: string | undefined
  readonly contentClassName?: string | undefined
  /** Pixel position inside the content to keep in view as it changes. */
  readonly focusX?: number | undefined
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [fade, setFade] = useState({ left: false, right: false })

  const update = useCallback(() => {
    const el = scrollerRef.current
    if (el === null) return
    const left = el.scrollLeft > 1
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
    setFade((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right },
    )
  }, [])

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const content = contentRef.current
    if (scroller === null || content === null) return
    const observer = new ResizeObserver(update)
    observer.observe(scroller)
    observer.observe(content)
    return () => observer.disconnect()
  }, [update])

  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (el === null || focusX === undefined) return
    el.scrollLeft = focusX - el.clientWidth / 2
  }, [focusX])

  return (
    <div className={cn('relative min-w-0', className)}>
      <div
        ref={scrollerRef}
        onScroll={update}
        tabIndex={fade.left || fade.right ? 0 : undefined}
        className="overflow-x-auto"
      >
        <div
          ref={contentRef}
          className={cn('w-fit min-w-full', contentClassName)}
        >
          {children}
        </div>
      </div>
      {fade.left && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-sheet to-transparent"
        />
      )}
      {fade.right && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-sheet to-transparent"
        />
      )}
    </div>
  )
}
