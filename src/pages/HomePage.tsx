import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EqualRows } from '@/components/figures/EqualRows.tsx'
import { Wordmark } from '@/components/Wordmark.tsx'
import { lessonRoutes } from '@/lib/routes.ts'

export function HomePage() {
  return (
    <div className="mx-auto max-w-[76rem] px-4 pt-10 sm:px-6 sm:pt-16">
      <h1 className="sr-only">Bits That Survive</h1>
      <Wordmark className="w-full max-w-[880px]" />
      <p className="mt-5 text-[1.35rem] italic text-ink sm:text-[1.6rem]">
        Keep what surprises. Hide what speaks.
      </p>

      <div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,40rem)_minmax(0,1fr)]">
        <p className="text-[1.12rem] leading-[1.65]">
          Interactive figures for a course in data transmission, built on
          questions from past exams. Information theory asks how many bits a
          message needs once everything predictable has been taken out of it.
          Cryptography asks how to send those bits so that whoever intercepts
          them learns nothing, and leans on modular arithmetic to do it.
        </p>
        <nav aria-label="Pages">
          <ol className="border-t border-rule">
            {lessonRoutes.map((r) => (
              <li key={r.path} className="border-b border-rule">
                <Link
                  to={r.path}
                  className="group flex items-baseline gap-4 py-4"
                >
                  <span className="min-w-0">
                    <span className="block text-[1.2rem] font-semibold text-ink group-hover:underline">
                      {r.label}
                    </span>
                    <span className="mt-1 block text-[0.98rem] leading-snug text-mute">
                      {r.summary}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="ml-auto size-4 shrink-0 self-center text-mute group-hover:text-ink"
                  />
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <section className="mt-16" aria-label="Vernam's cipher and equal rows">
        <EqualRows />
      </section>
    </div>
  )
}
