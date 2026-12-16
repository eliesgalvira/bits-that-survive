import { ArrowUp } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { ThemeToggle } from '@/components/ThemeToggle.tsx'
import { Wordmark } from '@/components/Wordmark.tsx'
import { lessonRoutes } from '@/lib/routes.ts'
import { cn } from '@/lib/cn.ts'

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
        <div className="flex h-full items-center gap-2.5 sm:gap-6">
          <nav
            aria-label="Pages"
            className="flex h-full items-stretch gap-3 sm:gap-10"
          >
            {lessonRoutes.map((r, i) => (
              <NavLink
                key={r.path}
                to={r.path}
                className={({ isActive }) =>
                  cn(
                    'flex items-baseline gap-2 self-stretch border-b-2 pt-4 text-[0.91rem] transition-colors hover:border-gold sm:pt-5.5 sm:text-lg',
                    isActive
                      ? 'border-ink text-ink'
                      : 'border-transparent text-text',
                  )
                }
              >
                <span
                  aria-hidden
                  className="hidden font-mono text-xs text-gold-ink sm:inline"
                >
                  0{i + 1}
                </span>
                {r.label}
              </NavLink>
            ))}
          </nav>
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
