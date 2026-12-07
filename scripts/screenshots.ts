// Full-page screenshots of the running dev server at the widths the design
// is checked at. Usage: node scripts/screenshots.ts <base-url> [path ...]
// Writes PNGs to shots/ (git-ignored).
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'

const base = process.argv[2] ?? 'http://localhost:5199'
const paths = process.argv.slice(3)
const targets = paths.length > 0 ? paths : ['/', '/entropy', '/cryptography']
const widths = (process.env.WIDTHS ?? '1440,1100,390').split(',').map(Number)

mkdirSync('shots', { recursive: true })
const browser = await chromium.launch()
for (const width of widths) {
  const page = await browser.newPage({
    viewport: { width, height: 900 },
    deviceScaleFactor: width < 600 ? 2 : 1,
  })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  for (const path of targets) {
    await page.goto(base + path, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    )
    const name = `${path.replace(/[/?=&]+/g, '_').replace(/^_|_$/g, '') || 'home'}-${width}`
    const only = process.env.SELECTOR
    if (only === undefined) {
      await page.screenshot({ path: `shots/${name}.png`, fullPage: true })
    } else {
      await page
        .locator(only)
        .first()
        .screenshot({ path: `shots/${name}.png` })
    }
    console.log(
      `${name}.png${overflow > 0 ? `  horizontal overflow ${overflow}px` : ''}`,
    )
  }
  for (const e of errors) console.log(`  error: ${e}`)
  await page.close()
}
await browser.close()
