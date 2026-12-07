/** A fraction with a positive denominator, reduced to lowest terms. */
export type Fraction = { readonly num: number; readonly den: number }

function gcd(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) {
    ;[x, y] = [y, x % y]
  }
  return x
}

/**
 * The simplest fraction equal to `value` with a denominator up to `maxDen`,
 * or null when there is none. Course tables use small denominators (1/8,
 * 3/18), and entropies of dyadic tables come out as eighths (27/8), so this
 * recovers the exact form the exam prints.
 */
export function toFraction(value: number, maxDen = 64): Fraction | null {
  if (!Number.isFinite(value)) return null
  for (let den = 1; den <= maxDen; den++) {
    const num = Math.round(value * den)
    if (Math.abs(num / den - value) < 1e-9) {
      const g = gcd(num, den) || 1
      return { num: num / g, den: den / g }
    }
  }
  return null
}
/**
 * The k with log2 k = value, for k up to 64 that is not a power of two, or
 * null. Uniform rows over 3 or 6 values give entropies like log2 3.
 */
export function asLog2(value: number): number | null {
  for (let k = 3; k <= 64; k++) {
    if ((k & (k - 1)) !== 0 && Math.abs(Math.log2(k) - value) < 1e-9) return k
  }
  return null
}

/** `1/8`, `27/8`, `2`, `log₂3`, or a decimal. */
export function formatExact(value: number, digits = 3, maxDen = 64): string {
  const f = toFraction(value, maxDen)
  if (f !== null) return f.den === 1 ? String(f.num) : `${f.num}/${f.den}`
  const k = asLog2(value)
  return k === null ? value.toFixed(digits) : `log₂${k}`
}

/**
 * KaTeX for the same value: `\tfrac{27}{8}`, `\log_2 3` or a decimal.
 * `display` uses full-size \frac, for formulas set on their own line.
 */
export function texExact(
  value: number,
  digits = 3,
  maxDen = 64,
  display = false,
): string {
  const f = toFraction(value, maxDen)
  if (f === null) {
    const k = asLog2(value)
    return k === null ? value.toFixed(digits) : `\\log_2 ${k}`
  }
  if (f.den === 1) return String(f.num)
  const sign = f.num < 0 ? '-' : ''
  return `${sign}\\${display ? 'frac' : 'tfrac'}{${Math.abs(f.num)}}{${f.den}}`
}
