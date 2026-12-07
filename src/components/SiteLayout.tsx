import { NavLink, Outlet } from 'react-router-dom'
import { Wordmark } from '@/components/Wordmark.tsx'
import { lessonRoutes } from '@/lib/routes.ts'
import { cn } from '@/lib/cn.ts'

function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-rule bg-paper/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[76rem] items-center justify-between gap-4 px-4 sm:px-6">
        <NavLink
          to="/"
          aria-label="Bits That Survive, home"
          className="shrink-0"
        >
          <Wordmark compact className="w-[150px] sm:w-[190px]" />
        </NavLink>
        <nav aria-label="Pages" className="flex items-center gap-1 sm:gap-2">
          {lessonRoutes.map((r) => (
            <NavLink
              key={r.path}
              to={r.path}
              className={({ isActive }) =>
                cn(
                  'rounded-md px-2.5 py-1.5 text-[0.95rem] text-mute transition-colors hover:text-ink sm:px-3',
                  isActive && 'bg-sheet text-ink ring-1 ring-rule',
                )
              }
            >
              {r.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto max-w-[76rem] px-4 py-8 text-[0.9rem] text-mute sm:px-6">
        <span>
          Made by{' '}
          <a className="prose-link" href="https://elies.site">
            Elies
          </a>
        </span>
      </div>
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
