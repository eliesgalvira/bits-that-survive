import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AlignLeft, ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { cn } from '@/lib/cn.ts'
import { localizedPath, useLocale } from '@/lib/locale-context.ts'
import { LocalizedLink as Link } from '@/lib/locale.tsx'
import { lessonRoutesFor } from '@/lib/routes.ts'

export type TocEntry = {
  readonly id: string
  readonly title: string
  readonly depth?: 1 | 2
}

/** The section whose heading was last scrolled past. */
function useActiveSection(entries: readonly TocEntry[]): string {
  const [active, setActive] = useState(entries[0]?.id ?? '')
  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const pad = Number.parseFloat(
        window.getComputedStyle(document.documentElement).scrollPaddingTop,
      )
      const offset = Number.isFinite(pad) && pad > 0 ? pad + 8 : 128
      const line = window.scrollY + offset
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
    window.addEventListener('hashchange', schedule)
    return () => {
      if (frame !== 0) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
    }
  }, [entries])
  return active
}

function ProgressCircle({
  value,
  total,
}: {
  readonly value: number
  readonly total: number
}) {
  const size = 18
  const strokeWidth = 1.5
  const radius = size / 2 - strokeWidth
  const circumference = 2 * Math.PI * radius
  const progress = (Math.max(0, value) / Math.max(1, total)) * circumference

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${size} ${size}`}
      className="size-[18px] shrink-0 text-gold-ink"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        className="stroke-current/25"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        strokeWidth={strokeWidth}
        stroke="currentColor"
        strokeDasharray={circumference}
        strokeDashoffset={circumference - progress}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className="transition-all"
      />
    </svg>
  )
}

type RailGeometry = {
  readonly width: number
  readonly height: number
  readonly d: string
  readonly thumbTop: number
  readonly thumbBottom: number
}

const RAIL_X = { 1: 1, 2: 11 } as const

/** Fumadocs Clerk-style stepped rail: tracks item depths with diagonal connectors. */
function TocList({
  entries,
  activeId,
  onNavigate,
}: {
  readonly entries: readonly TocEntry[]
  readonly activeId: string
  readonly onNavigate?: () => void
}) {
  const { locale } = useLocale()
  const location = useLocation()
  const containerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const [rail, setRail] = useState<RailGeometry | null>(null)

  useEffect(() => {
    const container = containerRef.current
    const list = listRef.current
    if (container === null || list === null) return

    let frame = 0

    const measure = () => {
      frame = 0
      const listRect = list.getBoundingClientRect()
      const segments: string[] = []
      let maxX = 2
      let thumbTop = 0
      let thumbBottom = 0
      let activeLink: HTMLAnchorElement | null = null

      for (const entry of entries) {
        const link = list.querySelector<HTMLAnchorElement>(
          `a[data-toc-id="${entry.id}"]`,
        )
        if (link === null) continue
        const rect = link.getBoundingClientRect()
        const styles = window.getComputedStyle(link)
        const padTop = Number.parseFloat(styles.paddingTop) || 0
        const padBottom = Number.parseFloat(styles.paddingBottom) || 0
        const top = rect.top - listRect.top + padTop
        const bottom = rect.bottom - listRect.top - padBottom
        const x = entry.depth === 2 ? RAIL_X[2] : RAIL_X[1]
        if (x + 2 > maxX) maxX = x + 2

        segments.push(
          segments.length === 0 ? `M${x} ${top}` : `L${x} ${top}`,
          `L${x} ${bottom}`,
        )

        if (entry.id === activeId) {
          thumbTop = top
          thumbBottom = bottom
          activeLink = link
        }
      }

      if (segments.length > 0 && listRect.height > 0) {
        setRail({
          width: maxX,
          height: listRect.height,
          d: segments.join(' '),
          thumbTop,
          thumbBottom,
        })
      }

      if (activeLink !== null) {
        const activeRect = activeLink.getBoundingClientRect()
        const containerRect = container.getBoundingClientRect()
        const activeTop =
          activeRect.top - containerRect.top + container.scrollTop
        const activeBottom = activeTop + activeRect.height
        const visibleTop = container.scrollTop
        const visibleBottom = visibleTop + container.clientHeight
        const scrollMargin = 28
        const reduceMotion = window.matchMedia(
          '(prefers-reduced-motion: reduce)',
        ).matches

        if (
          activeTop < visibleTop + scrollMargin ||
          activeBottom > visibleBottom - scrollMargin
        ) {
          container.scrollTo({
            top: Math.max(
              0,
              activeTop -
                container.clientHeight / 2 +
                activeLink.offsetHeight / 2,
            ),
            behavior: reduceMotion ? 'auto' : 'smooth',
          })
        }
      }
    }

    const schedule = () => {
      if (frame !== 0) return
      frame = window.requestAnimationFrame(measure)
    }

    const observer = new ResizeObserver(schedule)
    observer.observe(list)
    schedule()
    window.addEventListener('resize', schedule)

    return () => {
      if (frame !== 0) window.cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('resize', schedule)
    }
  }, [entries, activeId])

  return (
    <div
      ref={containerRef}
      data-toc-container="true"
      className="relative max-h-[50vh] overflow-y-auto py-3 [scrollbar-width:none] xl:max-h-[calc(100svh-9rem)]"
    >
      {rail !== null && (
        <svg
          data-toc-rail="true"
          width={rail.width}
          height={rail.height}
          viewBox={`0 0 ${rail.width} ${rail.height}`}
          className="pointer-events-none absolute left-0 top-3 overflow-visible"
          aria-hidden="true"
        >
          <path
            d={rail.d}
            fill="none"
            stroke="var(--rule)"
            strokeWidth={1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            data-toc-track="true"
            d={rail.d}
            fill="none"
            stroke="var(--gold)"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-[clip-path] duration-200 ease-out"
            style={{
              clipPath: `polygon(-2px ${rail.thumbTop}px, ${rail.width + 2}px ${rail.thumbTop}px, ${rail.width + 2}px ${rail.thumbBottom}px, -2px ${rail.thumbBottom}px)`,
            }}
          />
        </svg>
      )}
      <ol
        ref={listRef}
        className={cn(
          'relative flex flex-col',
          rail === null && 'border-l border-rule',
        )}
      >
        {entries.map((entry) => {
          const active = entry.id === activeId
          const nested = entry.depth === 2
          return (
            <li key={entry.id} className="relative">
              <a
                href={localizedPath(
                  {
                    pathname: location.pathname,
                    search: location.search,
                    hash: `#${entry.id}`,
                  },
                  locale,
                )}
                data-toc-id={entry.id}
                aria-current={active ? 'location' : undefined}
                onClick={onNavigate}
                className={cn(
                  'block py-1.5 pr-2 text-[0.94rem] leading-6 transition-colors',
                  nested ? 'pl-7' : 'pl-4',
                  active ? 'text-gold-ink' : 'text-mute hover:text-ink',
                )}
              >
                {entry.title}
              </a>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** Sticky contents list on desktop, sticky progress bar with drawer on narrow screens. */
export function Toc({
  entries,
  activeId,
  variant,
}: {
  readonly entries: readonly TocEntry[]
  readonly activeId: string
  readonly variant: 'desktop' | 'mobile'
}) {
  const { t } = useLocale()
  const [open, setOpen] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (variant !== 'mobile' || !open) return
    const onPointerDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !drawerRef.current?.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [variant, open])

  const activeIndex = Math.max(
    0,
    entries.findIndex((e) => e.id === activeId),
  )
  const onThisPage = t('En esta página', 'On this page')
  const activeTitle = entries[activeIndex]?.title ?? onThisPage

  if (variant === 'mobile') {
    return (
      <div
        ref={drawerRef}
        className="sticky top-14 z-20 border-b border-rule bg-paper/95 backdrop-blur sm:top-[4.5rem] xl:hidden"
        onKeyDown={(e) => {
          if (e.key !== 'Escape' || !open) return
          setOpen(false)
          toggleRef.current?.focus()
        }}
        onBlur={(e) => {
          if (
            open &&
            e.relatedTarget instanceof Node &&
            !drawerRef.current?.contains(e.relatedTarget)
          ) {
            setOpen(false)
          }
        }}
      >
        <button
          ref={toggleRef}
          type="button"
          className="page-width flex h-11 items-center gap-3 text-left text-[0.94rem] text-mute"
          aria-expanded={open}
          aria-controls="lesson-toc-popover"
          aria-label={t(
            `En esta página, sección ${activeIndex + 1} de ${entries.length}, ${activeTitle}`,
            `On this page, section ${activeIndex + 1} of ${entries.length}, ${activeTitle}`,
          )}
          onClick={() => setOpen((cur) => !cur)}
        >
          <ProgressCircle value={activeIndex + 1} total={entries.length} />
          <span
            aria-hidden="true"
            className="shrink-0 font-mono text-xs tabular-nums"
          >
            {activeIndex + 1}/{entries.length}
          </span>
          <span aria-hidden="true" className="grid min-w-0 flex-1">
            <span className="truncate">{open ? onThisPage : activeTitle}</span>
          </span>
          <ChevronDown
            className={cn(
              'size-4 shrink-0 transition-transform',
              open && 'rotate-180 text-gold-ink',
            )}
            aria-hidden="true"
          />
        </button>
        {open && (
          <div
            id="lesson-toc-popover"
            className="absolute inset-x-0 top-full border-b border-rule bg-paper shadow-[0_8px_20px_rgb(0_0_0/0.14)]"
          >
            <div className="page-width">
              <TocList
                entries={entries}
                activeId={activeId}
                onNavigate={() => setOpen(false)}
              />
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <nav
      aria-label={onThisPage}
      className="sticky top-24 hidden h-[calc(100svh-7rem)] flex-col py-4 xl:flex"
    >
      <div className="mb-3 flex items-center gap-2.5 text-mute">
        <AlignLeft className="size-4" aria-hidden="true" />
        <p className="text-[0.94rem]">{onThisPage}</p>
      </div>
      <TocList entries={entries} activeId={activeId} />
    </nav>
  )
}

/** The lessons before and after this one. */
function Neighbours() {
  const { locale, t } = useLocale()
  const { pathname } = useLocation()
  const routes = lessonRoutesFor(locale)
  const at = routes.findIndex((r) => r.path === pathname)
  if (at === -1) return null
  const before = routes[at - 1]
  const after = routes[at + 1]
  const look =
    'inline-flex items-center gap-2 text-[1.15rem] text-ink decoration-1 underline-offset-4 hover:underline'
  return (
    <nav
      aria-label={t('Tema anterior y siguiente', 'Previous and next lesson')}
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
  readonly children: ReactNode
}) {
  const activeId = useActiveSection(entries)
  return (
    <>
      <Toc entries={entries} activeId={activeId} variant="mobile" />
      <div className="page-width grid max-w-[54rem] gap-x-16 pt-6 sm:pt-12 xl:max-w-none xl:grid-cols-[minmax(0,1fr)_16rem]">
        <article className="min-w-0 max-w-[54rem]">
          {children}
          <Neighbours />
        </article>
        <aside className="hidden xl:block">
          <Toc entries={entries} activeId={activeId} variant="desktop" />
        </aside>
      </div>
    </>
  )
}
