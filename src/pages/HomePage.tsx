import { ArrowRight } from 'lucide-react'
import { EqualRows } from '@/components/figures/EqualRows.tsx'
import { useLocale } from '@/lib/locale-context.ts'
import { LocalizedLink as Link } from '@/lib/locale.tsx'
import { lessonRoutesFor } from '@/lib/routes.ts'

export function HomePage() {
  const { locale, t } = useLocale()
  const routes = lessonRoutesFor(locale)
  return (
    <EqualRows>
      <nav
        className="page-width py-8 sm:pb-14"
        aria-label={t('Temas', 'Lessons')}
      >
        <h2 className="folio mb-3 text-mute">{t('Temas', 'Lessons')}</h2>
        <ol className="border-t border-rule-strong">
          {routes.map((r, i) => (
            <li key={r.path} className="border-b border-rule-strong">
              <Link
                to={r.path}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 py-5 text-ink sm:gap-x-8 sm:py-4 md:grid-cols-[auto_16rem_1fr_auto] lg:grid-cols-[auto_24rem_1fr_auto]"
              >
                <span className="font-mono text-sm text-gold-ink">
                  0{i + 1}
                </span>
                <span className="text-[1.65rem] leading-tight tracking-tight decoration-1 underline-offset-4 group-hover:underline sm:text-[2rem] lg:text-[2.4rem]">
                  {r.label}
                </span>
                <span className="col-start-2 text-base leading-snug text-mute sm:text-lg md:col-auto">
                  {r.summary}
                </span>
                <ArrowRight
                  aria-hidden
                  strokeWidth={1.5}
                  className="col-start-3 row-start-1 size-6 transition-transform group-hover:translate-x-1 sm:size-7 md:col-auto md:row-auto"
                />
              </Link>
            </li>
          ))}
        </ol>
      </nav>
    </EqualRows>
  )
}
