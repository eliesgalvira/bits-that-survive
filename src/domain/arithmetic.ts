/**
 * Arithmetic coding with exact integers. Symbol i has weight w_i out of a
 * total T, so after n symbols every endpoint is a multiple of 1/T^n.
 */

export type Interval = {
  /** Endpoints and width as numerators over `den`. */
  readonly low: bigint
  readonly high: bigint
  readonly den: bigint
}

export type ArithmeticModel = readonly number[]

export const UNIT: Interval = { low: 0n, high: 1n, den: 1n }

const total = (model: ArithmeticModel) => model.reduce((s, w) => s + w, 0)

/** Splits an interval among the symbols, in the order of the model. */
export function subdivide(model: ArithmeticModel, at: Interval): Interval[] {
  const t = BigInt(total(model))
  const width = at.high - at.low
  const out: Interval[] = []
  let before = 0n
  for (const w of model) {
    const after = before + BigInt(w)
    out.push({
      low: at.low * t + width * before,
      high: at.low * t + width * after,
      den: at.den * t,
    })
    before = after
  }
  return out
}

/** The interval after each symbol, starting with [0, 1). */
export function arithmeticEncode(
  model: ArithmeticModel,
  message: readonly number[],
): Interval[] {
  const steps = [UNIT]
  let at = UNIT
  for (const s of message) {
    const next = subdivide(model, at)[s]
    if (next === undefined) throw new RangeError(`no symbol ${s}`)
    at = next
    steps.push(at)
  }
  return steps
}

/** The first n symbols pointed at by num/den in [0, 1). */
export function arithmeticDecode(
  model: ArithmeticModel,
  num: bigint,
  den: bigint,
  n: number,
): number[] {
  const out: number[] = []
  let at = UNIT
  for (let i = 0; i < n; i++) {
    const parts = subdivide(model, at)
    const s = parts.findIndex(
      (p) => num * p.den >= p.low * den && num * p.den < p.high * den,
    )
    const next = parts[s]
    if (next === undefined) throw new RangeError('point outside [0, 1)')
    out.push(s)
    at = next
  }
  return out
}

/**
 * The shortest string of bits b1...bk whose point 0.b1...bk lies inside the
 * interval, taking the smallest point when several fit.
 */
export function shortestBinary({ low, high, den }: Interval): string {
  for (let k = 0; ; k++) {
    const scale = 1n << BigInt(k)
    const m = (low * scale + den - 1n) / den
    if (m * den < high * scale)
      return k === 0 ? '' : m.toString(2).padStart(k, '0')
  }
}

export function toNumber(num: bigint, den: bigint): number {
  // Endpoints stay below 1, so 18 decimal digits are enough to display them.
  const scale = 10n ** 18n
  return Number((num * scale) / den) / 1e18
}
