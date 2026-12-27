import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/** A missing custom property paints SVG fills black and raises no error. */
const css = readFileSync('src/index.css', 'utf8')
const block = (selector: string) => {
  const start = css.indexOf(`${selector} {`)
  return css.slice(start, css.indexOf('}', start))
}
const defined = (selector: string) =>
  new Set([...block(selector).matchAll(/^\s*--([\w-]+):/gm)].map((m) => m[1]))

const source = readdirSync('src', { recursive: true, encoding: 'utf8' })
  .filter((f) => /\.(tsx?|css)$/.test(f) && !f.includes('.test.'))
  .map((f) => readFileSync(`src/${f}`, 'utf8'))
  .join('\n')
const used = new Set(
  [...source.matchAll(/var\(--([\w-]+)\)/g)]
    .map((m) => m[1])
    .filter((v) => v !== undefined && !/^(progress|font-)/.test(v)),
)

describe('theme tokens', () => {
  it.each([':root', "[data-theme='dark']"])('%s defines them all', (theme) => {
    expect([...used].filter((v) => !defined(theme).has(v))).toEqual([])
  })
})
