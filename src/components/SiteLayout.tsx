import { useEffect, useRef } from 'react'
import { ArrowUp, ChevronDown } from 'lucide-react'
import { Link as LanguageLink, Outlet, useLocation } from 'react-router-dom'
import { ThemeToggle } from '@/components/ThemeToggle.tsx'
import { Wordmark } from '@/components/Wordmark.tsx'
import { cn } from '@/lib/cn.ts'
import { localizedPath, useLocale, type Locale } from '@/lib/locale-context.ts'
import { LocalizedNavLink as NavLink } from '@/lib/locale.tsx'
import { lessonRoutesFor } from '@/lib/routes.ts'

/** The lesson list behind one button, for screens too narrow for the row. */
function LessonMenu() {
  const { locale, t } = useLocale()
  const { pathname } = useLocation()
  const routes = lessonRoutesFor(locale)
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
  const current = routes.find((r) => r.path === pathname)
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
      <summary className="flex h-9 cursor-pointer list-none items-center gap-1 whitespace-nowrap rounded-sm border border-rule-strong bg-sheet px-2.5 text-[0.88rem] text-ink hover:border-ink sm:gap-1.5 sm:px-3 sm:text-[0.95rem] [&::-webkit-details-marker]:hidden">
        <span className="min-[440px]:hidden">{t('Temas', 'Lessons')}</span>
        <span className="hidden min-[440px]:inline">
          {current?.short ?? current?.label ?? t('Temas', 'Lessons')}
        </span>
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <nav
        aria-label={t('Temas', 'Lessons')}
        className="absolute right-0 top-full mt-2 w-64 rounded-sm border border-rule-strong bg-sheet py-1 shadow-[0_2px_0_var(--rule)]"
      >
        {routes.map((r, i) => (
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

function LanguageToggle() {
  const { locale, t } = useLocale()
  const location = useLocation()
  return (
    <div
      className="flex h-9 shrink-0 overflow-hidden rounded-sm border border-rule-strong bg-sheet font-mono text-xs"
      role="group"
      aria-label={t('Idioma', 'Language')}
    >
      {(['es', 'en'] satisfies readonly Locale[]).map((language) => (
        <LanguageLink
          key={language}
          to={localizedPath(location, language)}
          lang={language}
          aria-current={language === locale ? 'true' : undefined}
          className={cn(
            'inline-flex items-center px-1.5 transition-colors sm:px-2',
            language === locale
              ? 'bg-ink font-semibold text-paper'
              : 'text-text hover:bg-paper',
          )}
        >
          {language.toUpperCase()}
        </LanguageLink>
      ))}
    </div>
  )
}

function SiteHeader() {
  const { locale, t } = useLocale()
  const routes = lessonRoutesFor(locale)
  return (
    <header className="sticky top-0 z-30 border-b border-ink/15 bg-paper/95 backdrop-blur-sm">
      <div className="page-width flex h-14 items-center justify-between gap-2 sm:h-[4.5rem] sm:gap-3">
        <NavLink
          to="/"
          aria-label={t('Bits That Survive, inicio', 'Bits That Survive, home')}
          className="min-w-0 shrink-0"
        >
          <Wordmark
            compact
            className="w-full max-w-[7.25rem] min-[420px]:max-w-[9rem] sm:max-w-[13rem]"
          />
        </NavLink>
        <div className="flex h-full items-center gap-1.5 sm:gap-2.5 xl:gap-4">
          <nav
            aria-label={t('Temas', 'Lessons')}
            className="hidden h-full items-stretch gap-3.5 xl:flex 2xl:gap-4"
          >
            {routes.map((r) => (
              <NavLink
                key={r.path}
                to={r.path}
                className={({ isActive }) =>
                  cn(
                    'flex items-center self-stretch whitespace-nowrap border-b-2 pt-0.5 text-[0.95rem] transition-colors hover:border-gold',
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
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

function SiteFooter() {
  const { t } = useLocale()
  return (
    <footer className="page-width mt-16 flex items-center justify-between border-t border-rule py-7 text-[0.95rem] text-mute sm:mt-24">
      <span>
        {t('Hecho por ', 'Made by ')}
        <a className="prose-link" href="https://elies.site">
          Elies
        </a>
      </span>
      <a href="#main" className="inline-flex items-center gap-2 hover:text-ink">
        {t('Volver arriba', 'Back to top')}{' '}
        <ArrowUp className="size-4" aria-hidden />
      </a>
    </footer>
  )
}

export function SiteLayout() {
  const { t } = useLocale()
  return (
    <div className="flex min-h-svh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-rule focus:bg-sheet focus:px-4 focus:py-2"
      >
        {t('Ir al contenido', 'Skip to content')}
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
