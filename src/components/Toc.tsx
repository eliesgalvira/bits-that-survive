import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/cn.ts'
import { lessonRoutes } from '@/lib/routes.ts'

export type TocEntry = { readonly id: string; readonly title: string }

/** The section whose heading was last scrolled past. */
function useActiveSection(entries: readonly TocEntry[]): string {
  const [active, setActive] = useState(entries[0]?.id ?? '')
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const line = window.scrollY + 120
      let next = entries[0]?.id ?? ''
      for (const e of entries) {
        const el = document.getElementById(e.id)
        if (el === null) continue
        if (el.getBoundingClientRect().top + window.scrollY <= line) next = e.id
        else break
      }
      // At the bottom of the page the last section is the one being read.
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      ) {
        next = entries[entries.length - 1]?.id ?? next
      }
      setActive((cur) => (cur === next ? cur : next))
    }
    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(read)
    }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [entries])
  return active
}

/** Sticky contents list on wide screens, a collapsed list above the page on narrow ones. */
export function Toc({ entries }: { readonly entries: readonly TocEntry[] }) {
  const active = useActiveSection(entries)
  return (
    <>
      <nav
        aria-label="On this page"
        className="sticky top-28 hidden self-start xl:block"
      >
        <p className="folio mb-4 text-mute">On this page</p>
        <ol className="border-t border-rule-strong">
          {entries.map((e) => (
            <li key={e.id} className="border-b border-rule">
              <a
                href={`#${e.id}`}
                aria-current={e.id === active ? 'location' : undefined}
                className={cn(
                  'block py-3 text-base leading-snug transition-colors hover:text-ink hover:underline',
                  e.id === active
                    ? 'font-semibold text-ink before:mr-2 before:text-gold-ink before:content-["→"]'
                    : 'text-mute',
                )}
              >
                {e.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <details className="mb-6 border-y border-rule xl:hidden">
        <summary className="cursor-pointer py-2.5 text-[0.95rem] text-mute">
          On this page
        </summary>
        <ol className="border-t border-rule px-4 py-2">
          {entries.map((e) => (
            <li key={e.id}>
              <a
                href={`#${e.id}`}
                className="block py-1.5 text-text hover:text-ink"
              >
                {e.title}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </>
  )
}

/** The lessons before and after this one. */
function Neighbours() {
  const { pathname } = useLocation()
  const at = lessonRoutes.findIndex((r) => r.path === pathname)
  if (at === -1) return null
  const before = lessonRoutes[at - 1]
  const after = lessonRoutes[at + 1]
  const look =
    'inline-flex items-center gap-2 text-[1.15rem] text-ink decoration-1 underline-offset-4 hover:underline'
  return (
    <nav
      aria-label="Previous and next lesson"
      className="mt-14 flex flex-wrap justify-between gap-x-8 gap-y-3 border-t border-rule-strong pt-5 sm:mt-20"
    >
      {before !== undefined && (
        <Link to={before.path} className={look}>
          <ArrowLeft className="size-4" aria-hidden />
          {before.label}
        </Link>
      )}
      {after !== undefined && (
        <Link to={after.path} className={cn(look, 'ml-auto')}>
          {after.label}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </nav>
  )
}

/** Article column plus the sticky contents list. */
export function LessonLayout({
  entries,
  children,
}: {
  readonly entries: readonly TocEntry[]
  readonly children: React.ReactNode
}) {
  return (
    <div className="page-width grid max-w-[54rem] gap-x-16 pt-6 sm:pt-12 xl:max-w-none xl:grid-cols-[minmax(0,1fr)_15rem]">
      <article className="min-w-0 max-w-[54rem]">
        {children}
        <Neighbours />
      </article>
      <div className="order-first xl:order-none">
        <Toc entries={entries} />
      </div>
    </div>
  )
}
