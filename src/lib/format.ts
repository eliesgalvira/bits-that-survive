import type { Locale } from '@/lib/locale-context.ts'

/** Format numeric text with comma decimals in Spanish and dot decimals in English. */
export function num(v: number | string, locale: Locale): string {
  const s = String(v)
  return locale === 'es' ? s.replaceAll('.', ',') : s
}

/** `3.5e-8` (or `3,5e-8` in Spanish), two significant digits, for probabilities on a wide range. */
export function sci(v: number, digits = 1, locale: Locale = 'en'): string {
  return v === 0 ? '0' : num(v.toExponential(digits), locale)
}

/** The same number for KaTeX: `3.5\times10^{-8}`. */
export function sciTex(v: number, digits = 1): string {
  const [mantissa = '', exponent = ''] = v.toExponential(digits).split('e')
  return `${mantissa}\\times10^{${Number(exponent)}}`
}
