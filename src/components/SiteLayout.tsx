import { useEffect, useRef } from 'react'
import { ArrowUp, ChevronDown } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { ThemeToggle } from '@/components/ThemeToggle.tsx'
import { Wordmark } from '@/components/Wordmark.tsx'
import { lessonRoutes } from '@/lib/routes.ts'
import { cn } from '@/lib/cn.ts'

/** The lesson list behind one button, for screens too narrow for the row. */
function LessonMenu() {
  const { pathname } = useLocation()
  const ref = useRef<HTMLDetailsElement>(null)
  const close = () => {
    if (ref.current !== null) ref.current.open = false
  }
  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      if (e.target instanceof Node && !ref.current?.contains(e.target)) close()
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [])
  const current = lessonRoutes.find((r) => r.path === pathname)
  return (
    <details
      ref={ref}
      className="group relative xl:hidden"
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        close()
        ref.current?.querySelector('summary')?.focus()
      }}
    >
      <summary className="flex h-9 cursor-pointer list-none whitespace-nowrap items-center gap-1.5 rounded-sm border border-rule-strong bg-sheet px-3 text-[0.95rem] text-ink hover:border-ink [&::-webkit-details-marker]:hidden">
        {current?.short ?? current?.label ?? 'Lessons'}
        <ChevronDown
          aria-hidden
          className="size-4 transition-transform group-open:rotate-180"
        />
      </summary>
      <nav
        aria-label="Lessons"
        className="absolute right-0 top-full mt-2 w-64 rounded-sm border border-rule-strong bg-sheet py-1 shadow-[0_2px_0_var(--rule)]"
      >
        {lessonRoutes.map((r, i) => (
          <NavLink
            key={r.path}
            to={r.path}
            onClick={close}
            className={({ isActive }) =>
              cn(
                'flex items-baseline gap-3 px-4 py-2.5 hover:bg-gold-wash',
                isActive ? 'font-semibold text-ink' : 'text-text',
              )
            }
          >
            <span aria-hidden className="font-mono text-xs text-gold-ink">
              0{i + 1}
            </span>
            {r.label}
          </NavLink>
        ))}
      </nav>
    </details>
  )
}

function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink/15 bg-paper/95 backdrop-blur-sm">
      <div className="page-width flex h-14 items-center justify-between gap-3 sm:h-[4.5rem]">
        <NavLink
          to="/"
          aria-label="Bits That Survive, home"
          className="min-w-0"
        >
          <Wordmark
            compact
            className="w-full max-w-[9.5rem] sm:max-w-[14.5rem]"
          />
        </NavLink>
        <div className="flex h-full items-center gap-2.5 xl:gap-6">
          <nav
            aria-label="Lessons"
            className="hidden h-full items-stretch gap-5 xl:flex"
          >
            {lessonRoutes.map((r) => (
              <NavLink
                key={r.path}
                to={r.path}
                className={({ isActive }) =>
                  cn(
                    'flex items-center self-stretch border-b-2 pt-0.5 text-base transition-colors hover:border-gold',
                    isActive
                      ? 'border-ink text-ink'
                      : 'border-transparent text-text',
                  )
                }
              >
                {r.short ?? r.label}
              </NavLink>
            ))}
          </nav>
          <LessonMenu />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="page-width mt-16 flex items-center justify-between border-t border-rule py-7 text-[0.95rem] text-mute sm:mt-24">
      <span>
        Made by{' '}
        <a className="prose-link" href="https://elies.site">
          Elies
        </a>
      </span>
      <a href="#main" className="inline-flex items-center gap-2 hover:text-ink">
        Back to top <ArrowUp className="size-4" aria-hidden />
      </a>
    </footer>
  )
}

export function SiteLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
