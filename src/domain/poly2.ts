/**
 * Polynomials over GF(2) as bigints: bit i is the coefficient of D^i, so
 * D^3 + D + 1 is 0b1011n. Written as bits, the highest power comes first.
 */
import type { Bit, Bits } from '@/domain/gf2.ts'

export type Poly = bigint

export const degree = (a: Poly): number =>
  a === 0n ? -1 : a.toString(2).length - 1

export const coefficient = (a: Poly, i: number): Bit =>
  ((a >> BigInt(i)) & 1n) === 1n ? 1 : 0

export const terms = (a: Poly): number =>
  [...a.toString(2)].filter((c) => c === '1').length

export const fromBits = (bits: Bits): Poly => BigInt(`0b0${bits.join('')}`)

export const toBits = (a: Poly, length: number): Bit[] =>
  Array.from({ length }, (_, i) => coefficient(a, length - 1 - i))

export function multiply(a: Poly, b: Poly): Poly {
  let out = 0n
  for (let i = 0; i <= degree(b); i++) {
    if (coefficient(b, i) === 1) out ^= a << BigInt(i)
  }
  return out
}

export type DivisionStep = {
  /** Power of D this step cancels. */
  readonly at: number
  /** The shifted divisor, or 0 when the leading bit was already 0. */
  readonly subtract: Poly
  readonly before: Poly
  readonly after: Poly
}

/** Long division, one step per coefficient of the quotient. */
export function divide(
  a: Poly,
  g: Poly,
): {
  readonly quotient: Poly
  readonly remainder: Poly
  readonly steps: readonly DivisionStep[]
} {
  const dg = degree(g)
  if (dg < 0) throw new RangeError('division by the zero polynomial')
  let rest = a
  let quotient = 0n
  const steps: DivisionStep[] = []
  for (let at = degree(a); at >= dg; at--) {
    const hit = coefficient(rest, at) === 1
    const subtract = hit ? g << BigInt(at - dg) : 0n
    const after = rest ^ subtract
    if (hit) quotient |= 1n << BigInt(at - dg)
    steps.push({ at, subtract, before: rest, after })
    rest = after
  }
  return { quotient, remainder: rest, steps }
}

export const mod = (a: Poly, g: Poly): Poly => divide(a, g).remainder

export function polyGcd(a: Poly, b: Poly): Poly {
  let x = a
  let y = b
  while (y !== 0n) {
    const r = mod(x, y)
    x = y
    y = r
  }
  return x
}

/** D^e mod g for any whole e >= 0, by repeated squaring. */
export function powerOfD(e: number, g: Poly): Poly {
  let out = mod(1n, g)
  for (const b of e.toString(2)) {
    out = mod(multiply(out, out), g)
    if (b === '1') out = mod(out << 1n, g)
  }
  return out
}

/** Systematic encoding: D^r X(D) + (D^r X(D) mod g). */
export function encodeCyclic(
  x: Bits,
  g: Poly,
): {
  readonly shifted: Poly
  readonly remainder: Poly
  readonly word: Poly
} {
  const shifted = fromBits(x) << BigInt(degree(g))
  const remainder = mod(shifted, g)
  return { shifted, remainder, word: shifted ^ remainder }
}

/**
 * The different states a register goes through as it multiplies by D modulo
 * c, up to the first repetition. When c ends in 1 they form a cycle.
 */
export function stateCycle(start: Poly, c: Poly): Poly[] {
  const seen = new Set<Poly>()
  let s = mod(start, c)
  while (!seen.has(s)) {
    seen.add(s)
    s = mod(s << 1n, c)
  }
  return [...seen]
}

/** The state after n ticks, for any c and any whole n >= 0. */
export const stateAfter = (n: number, start: Poly, c: Poly): Poly =>
  mod(multiply(start, powerOfD(n, c)), c)

/** The bits that leave the top cell on ticks 0..n-1. */
export function registerOutput(start: Poly, c: Poly, n: number): Bit[] {
  const out: Bit[] = []
  let s = mod(start, c)
  for (let i = 0; i < n; i++) {
    out.push(coefficient(s, degree(c) - 1))
    s = mod(s << 1n, c)
  }
  return out
}

/**
 * The state that produced these output bits, read from the first r of them.
 * The output is the series S(D) / c(D), so S is the part of c(D) times the
 * first r bits that lies at D^r and above.
 */
export const stateFromOutput = (bits: Bits, c: Poly): Poly =>
  multiply(c, fromBits(bits.slice(0, degree(c)))) >> BigInt(degree(c))

/** All state cycles of a register whose polynomial ends in 1. */
export function allCycles(c: Poly): Poly[][] {
  const seen = new Set<Poly>()
  const out: Poly[][] = []
  for (let s = 1n; s < 1n << BigInt(degree(c)); s++) {
    if (seen.has(s)) continue
    const cycle = stateCycle(s, c)
    cycle.forEach((v) => seen.add(v))
    out.push(cycle)
  }
  return out
}

/** The smallest L > 0 with D^L = 1 modulo c, for c ending in 1. */
export function orderOfD(c: Poly): number {
  if (coefficient(c, 0) === 0) throw new RangeError('D has no order modulo c')
  if (degree(c) === 0) return 1
  return stateCycle(1n, c).length
}

export function isIrreducible(c: Poly): boolean {
  const n = degree(c)
  if (n < 1) return false
  for (let f = 2n; degree(f) <= n / 2; f++) if (mod(c, f) === 0n) return false
  return true
}

/** Irreducible, and D runs through every nonzero remainder. */
export const isPrimitive = (c: Poly): boolean =>
  coefficient(c, 0) === 1 &&
  isIrreducible(c) &&
  orderOfD(c) === 2 ** degree(c) - 1

/** g divides D^n + 1, the condition for the length-n code to be cyclic. */
export const generatesCyclic = (g: Poly, n: number): boolean =>
  mod((1n << BigInt(n)) ^ 1n, g) === 0n

/** `D^{3}+D+1`, or 0. */
export function polyTex(a: Poly, variable = 'D'): string {
  if (a === 0n) return '0'
  const out: string[] = []
  for (let i = degree(a); i >= 0; i--) {
    if (coefficient(a, i) === 1) {
      out.push(i === 0 ? '1' : i === 1 ? variable : `${variable}^{${i}}`)
    }
  }
  return out.join('+')
}
