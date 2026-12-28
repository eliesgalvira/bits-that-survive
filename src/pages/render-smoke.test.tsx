import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App.tsx'
import { huffmanExam } from '@/content/huffman-exam.tsx'
import { ie54Exam } from '@/content/ie54-exam.tsx'
import { regimeExam } from '@/content/regime-exam.tsx'
import { registerExam } from '@/content/register-exam.tsx'
import { rsaExam } from '@/content/rsa-exam.tsx'
import { syndromeExam } from '@/content/syndrome-exam.tsx'
import { viterbiExam } from '@/content/viterbi-exam.tsx'
import type { Locale } from '@/lib/locale-context.ts'
import { lessonRoutesFor } from '@/lib/routes.ts'

function render(url: string): string {
  return renderToString(
    <MemoryRouter initialEntries={[url]}>
      <AppRoutes />
    </MemoryRouter>,
  )
}

/** Visible text only: KaTeX's MathML annotations and tags stripped. */
function visibleText(html: string): string {
  return html
    .replace(/<annotation[^>]*>[\s\S]*?<\/annotation>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
}

function withLang(url: string, locale: Locale): string {
  if (locale === 'es') return url
  return `${url}${url.includes('?') ? '&' : '?'}lang=en`
}

const BASE_PAGES = [
  '/',
  '/entropy',
  '/cryptography',
  '/entropy?table=ie78',
  ...[2, 3, 4, 5].flatMap((step) => [
    `/entropy?step=${step}`,
    `/entropy?table=ie78&step=${step}`,
    `/entropy?ie54=${step}`,
    `/cryptography?rsa=${step}`,
    `/source-coding?huffman=${step}&merge=${step}&token=${step}`,
    `/source-coding?source=six&base=3&lz=78&merge=${step}&token=${step}`,
    `/channels?regime=${step}`,
    `/block-codes?syndrome=${step}&step=${step}`,
    `/cyclic-codes?register=${step}&div=${step}`,
    `/cyclic-codes?gen=11-7&div=${step + 3}`,
    `/convolutional-codes?viterbi=${step}&stage=${step}&tick=${step}`,
    `/convolutional-codes?cells=one&stage=${step + 4}&tick=${step}`,
  ]),
  '/source-coding',
  '/channels',
  '/block-codes',
  '/cyclic-codes',
  '/convolutional-codes',
  '/practice',
  ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => [
    `/practice?paper=${n}&answers=0101010101010101-1230123&done=1`,
    `/practice?paper=${n}&scope=coding&done=1`,
  ]),
]

const PAGES = [...BASE_PAGES, ...BASE_PAGES.map((u) => withLang(u, 'en'))]

describe.each(PAGES)('%s', (url) => {
  const html = render(url)
  const text = visibleText(html)

  it('renders without leftover math delimiters or broken numbers', () => {
    expect(text).not.toMatch(/\$/)
    expect(text).not.toMatch(/NaN|undefined|Infinity/)
    expect(html).not.toContain('katex-error')
  })

  it('keeps the copy rules', () => {
    expect(text).not.toContain('—')
    expect(text).not.toContain('·')
    expect(text).not.toContain('“')
    expect(text).not.toContain('”')
  })
})

describe('the pages show what they compute', () => {
  it('works IE-54 to 11/8 in both locales', () => {
    expect(visibleText(render('/entropy?ie54=5'))).toMatch(/11\s*\/\s*8|11 8/)
    expect(visibleText(render('/entropy?ie54=5&lang=en'))).toMatch(
      /11\s*\/\s*8|11 8/,
    )
  })

  it('works the RSA control to Mp = 51 and Mq = 5 in both locales', () => {
    const esText = visibleText(render('/cryptography?rsa=5'))
    expect(esText).toContain('51')
    expect(esText).toContain('opción a)')
    const enText = visibleText(render('/cryptography?rsa=5&lang=en'))
    expect(enText).toContain('51')
    expect(enText).toContain('is option a)')
  })

  it.each([
    ['/source-coding?huffman=5', /opción [a-d]\)/],
    ['/source-coding?huffman=5&lang=en', /Option [a-d]\)/],
    ['/channels?regime=3', /opción c\)/],
    ['/channels?regime=3&lang=en', /option c\)/],
    ['/block-codes?syndrome=4', /columna 2 de/],
    ['/block-codes?syndrome=4&lang=en', /column 2 of/],
    ['/cyclic-codes?register=4', /ningún término/],
    ['/cyclic-codes?register=4&lang=en', /nothing cancels/],
    ['/convolutional-codes?viterbi=4', /110100/],
    ['/convolutional-codes?viterbi=4&lang=en', /110100/],
  ])('works the question on %s', (url, answer) => {
    expect(visibleText(render(url))).toMatch(answer)
  })

  it('has a page behind every lesson in the menu in both locales', () => {
    for (const locale of ['es', 'en'] satisfies readonly Locale[]) {
      for (const r of lessonRoutesFor(locale)) {
        const html = render(withLang(r.path, locale))
        expect(html).toContain('<h1')
        expect(html).not.toContain('No page here')
        expect(html).not.toContain('Aquí no hay ninguna página')
      }
    }
  })

  it('preserves ?lang=en on internal links and TOC anchors', () => {
    const html = render('/entropy?lang=en')
    expect(html).toContain('href="/cryptography?lang=en"')
    expect(html).toContain('href="/entropy?lang=en#workbench"')
    expect(html).toContain('aria-current="true"')
  })

  it('marks a paper in both locales', () => {
    const esText = visibleText(render('/practice?paper=1&answers=0&done=1'))
    expect(esText).toMatch(/nota [−-]?0,25 sobre 10/)
    const enText = visibleText(
      render('/practice?paper=1&answers=0&done=1&lang=en'),
    )
    expect(enText).toMatch(/scored [−-]?0\.25 out of 10/)
  })

  it('renders a 404 page for unknown paths in both locales', () => {
    expect(visibleText(render('/nowhere'))).toContain(
      'Aquí no hay ninguna página',
    )
    expect(visibleText(render('/nowhere?lang=en'))).toContain('No page here')
  })

  it('has balanced math delimiters in every worked exam problem in both locales', () => {
    const factories = [
      ie54Exam,
      rsaExam,
      huffmanExam,
      regimeExam,
      syndromeExam,
      registerExam,
      viterbiExam,
    ]
    for (const locale of ['es', 'en'] satisfies readonly Locale[]) {
      for (const make of factories) {
        const exam = make(locale)
        const strings = [
          exam.statement,
          exam.hint,
          ...exam.options,
          ...exam.steps.flatMap((s) => [s.title, s.body, s.result]),
        ]
        for (const s of strings) {
          const unescaped = s.replace(/\\\$/g, '')
          expect((unescaped.match(/\$/g) ?? []).length % 2).toBe(0)
        }
      }
    }
  })
})
