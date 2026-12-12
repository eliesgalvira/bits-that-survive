import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App.tsx'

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

  it('renders a 404 page for unknown paths', () => {
    expect(visibleText(render('/nowhere'))).toContain('No page here')
  })
})
