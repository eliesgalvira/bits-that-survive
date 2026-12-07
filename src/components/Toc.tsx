import { useEffect, useState } from 'react'
import { cn } from '@/lib/cn.ts'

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
  const index = Math.max(
    0,
    entries.findIndex((e) => e.id === active),
  )
  return (
    <>
      <nav
        aria-label="On this page"
        className="sticky top-24 hidden self-start xl:block"
      >
        <p className="mb-3 text-[0.9rem] text-mute">On this page</p>
        <ol className="relative border-l border-rule">
          <span
            aria-hidden
            className="absolute -left-px w-0.5 bg-ink transition-transform duration-300 ease-out"
            style={{
              height: '2.25rem',
              transform: `translateY(${index * 2.25}rem)`,
            }}
          />
          {entries.map((e) => (
            <li key={e.id} className="flex h-9 items-center">
              <a
                href={`#${e.id}`}
                aria-current={e.id === active ? 'location' : undefined}
                className={cn(
                  'truncate pl-4 text-[0.95rem] transition-colors hover:text-ink',
                  e.id === active ? 'text-ink' : 'text-mute',
                )}
              >
                {e.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <details className="mb-10 rounded-md border border-rule bg-sheet xl:hidden">
        <summary className="cursor-pointer px-4 py-2.5 text-[0.95rem] text-mute">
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

/** Article column plus the sticky contents list. */
export function LessonLayout({
  entries,
  children,
}: {
  readonly entries: readonly TocEntry[]
  readonly children: React.ReactNode
}) {
  return (
    <div className="mx-auto grid max-w-[76rem] gap-x-12 px-4 pt-10 sm:px-6 sm:pt-14 xl:grid-cols-[minmax(0,1fr)_13rem]">
      <article className="min-w-0 max-w-[54rem]">{children}</article>
      <div className="order-first xl:order-none">
        <Toc entries={entries} />
      </div>
    </div>
  )
}
