import { describe, expect, it } from 'vitest'

/** A missing custom property paints SVG fills black and raises no error. */
const files = import.meta.glob<string>('./**/*.{ts,tsx,css}', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const css = files['./index.css'] ?? ''
const block = (selector: string) => {
  const start = css.indexOf(`${selector} {`)
  return css.slice(start, css.indexOf('}', start))
}
const defined = (selector: string) =>
  new Set([...block(selector).matchAll(/^\s*--([\w-]+):/gm)].map((m) => m[1]))

const source = Object.entries(files)
  .filter(([path]) => !path.includes('.test.'))
  .map(([, text]) => text)
  .join('\n')
const used = new Set(
  [...source.matchAll(/var\(--([\w-]+)\)/g)]
    .map((m) => m[1])
    .filter((v) => v !== undefined && !/^(progress|font-)/.test(v)),
)

describe('theme tokens', () => {
  it('reads the stylesheet', () => {
    expect(used.size).toBeGreaterThan(20)
    expect(defined(':root').size).toBeGreaterThan(20)
  })

  it.each([':root', "[data-theme='dark']"])('%s defines them all', (theme) => {
    expect([...used].filter((v) => !defined(theme).has(v))).toEqual([])
  })
})
