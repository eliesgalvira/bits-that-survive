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
import { lessonRoutes } from '@/lib/routes.ts'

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

const PAGES = [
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
  it('works IE-54 to 11/8', () => {
    expect(visibleText(render('/entropy?ie54=5'))).toMatch(/11\s*\/\s*8|11 8/)
  })

  it('works the RSA control to Mp = 51 and Mq = 5', () => {
    const text = visibleText(render('/cryptography?rsa=5'))
    expect(text).toContain('51')
    expect(text).toContain('is option a)')
  })

  it.each([
    ['/source-coding?huffman=5', /Option [a-d]\)/],
    ['/channels?regime=3', /option c\)/],
    ['/block-codes?syndrome=4', /column 2 of/],
    ['/cyclic-codes?register=4', /nothing cancels/],
    ['/convolutional-codes?viterbi=4', /110100/],
  ])('works the question on %s', (url, answer) => {
    expect(visibleText(render(url))).toMatch(answer)
  })

  it('has a page behind every lesson in the menu', () => {
    for (const r of lessonRoutes) {
      const html = render(r.path)
      expect(html).toContain('<h1')
      expect(html).not.toContain('No page here')
    }
  })

  it('marks a paper', () => {
    const text = visibleText(render('/practice?paper=1&answers=0&done=1'))
    expect(text).toMatch(/scored [−-]?0\.25 out of 10/)
  })

  it('renders a 404 page for unknown paths', () => {
    expect(visibleText(render('/nowhere'))).toContain('No page here')
  })

  it('has balanced math delimiters in every worked exam problem', () => {
    const exams = [
      ie54Exam,
      rsaExam,
      huffmanExam,
      regimeExam,
      syndromeExam,
      registerExam,
      viterbiExam,
    ]
    for (const exam of exams) {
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
  })
})
