/**
 * Modular arithmetic for the public-key half of the course: Euclid with its
 * Bézout bookkeeping, powers by square and multiply, Euler's phi, Carmichael's
 * lambda, multiplicative order and the Chinese remainder theorem.
 *
 * Inputs stay below 2^26 so every product fits in a double exactly; modPow
 * goes through bigint so exam-sized exponents never overflow.
 */

export function mod(a: number, n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`bad modulus ${n}`)
  return ((a % n) + n) % n
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y !== 0) [x, y] = [y, x % y]
  return x
}

export function lcm(a: number, b: number): number {
  return a === 0 || b === 0 ? 0 : Math.abs(a * b) / gcd(a, b)
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false
  if (n < 4) return true
  if (n % 2 === 0) return false
  for (let d = 3; d * d <= n; d += 2) if (n % d === 0) return false
  return true
}

/** Prime factorization as [prime, exponent] pairs in increasing order. */
export function factorize(n: number): [number, number][] {
  if (!Number.isInteger(n) || n < 1) throw new RangeError(`bad n ${n}`)
  const out: [number, number][] = []
  let m = n
  for (let p = 2; p * p <= m; p++) {
    let e = 0
    while (m % p === 0) {
      m /= p
      e++
    }
    if (e > 0) out.push([p, e])
  }
  if (m > 1) out.push([m, 1])
  return out
}

/** Euler's phi: how many residues mod n have an inverse. */
export function phi(n: number): number {
  return factorize(n).reduce((acc, [p, e]) => acc * (p - 1) * p ** (e - 1), 1)
}

/** Carmichael's lambda: the smallest exponent that sends every unit to 1. */
export function carmichael(n: number): number {
  return factorize(n).reduce((acc, [p, e]) => {
    const l = p === 2 && e >= 3 ? 2 ** (e - 2) : (p - 1) * p ** (e - 1)
    return lcm(acc, l)
  }, 1)
}

export function modPow(base: number, exp: number, m: number): number {
  if (!Number.isInteger(exp) || exp < 0)
    throw new RangeError(`bad exponent ${exp}`)
  if (m === 1) return 0
  let result = 1n
  let b = BigInt(mod(base, m))
  let e = BigInt(exp)
  const big = BigInt(m)
  while (e > 0n) {
    if (e & 1n) result = (result * b) % big
    b = (b * b) % big
    e >>= 1n
  }
  return Number(result)
}

/** One square of the ladder: base^power mod m, and whether exp uses it. */
export type LadderRung = {
  readonly power: number
  readonly value: number
  readonly used: boolean
}

/**
 * Square and multiply laid out the way it is done by hand: base^1, base^2,
 * base^4, … mod m, marking the powers of two that add up to the exponent.
 */
export function powerLadder(
  base: number,
  exp: number,
  m: number,
): LadderRung[] {
  if (!Number.isInteger(exp) || exp < 1)
    throw new RangeError(`bad exponent ${exp}`)
  const rungs: LadderRung[] = []
  const bigM = BigInt(m)
  let value = BigInt(mod(base, m))
  let remaining = BigInt(exp)
  let power = 1
  while (remaining > 0n) {
    rungs.push({
      power,
      value: Number(value),
      used: (remaining & 1n) !== 0n,
    })
    value = (value * value) % bigM
    remaining >>= 1n
    power *= 2
  }
  return rungs
}

/** One division of Euclid's algorithm, a = q·b + r, with r ≡ t·x (mod m). */
export type EuclidRow = {
  readonly a: number
  readonly b: number
  readonly q: number
  readonly r: number
  /** Bézout coefficient: this remainder is congruent to t times x mod m. */
  readonly t: number
}

export type EuclidResult = {
  readonly rows: readonly EuclidRow[]
  readonly gcd: number
  /** x^{-1} mod m in 0 … m − 1, or null when gcd(x, m) > 1. */
  readonly inverse: number | null
}

/**
 * Extended Euclid on (m, x): divide m by x, then each divisor by its
 * remainder, until the remainder is 0. Every remainder is tracked as a
 * multiple of x modulo m, so when a remainder of 1 appears its multiplier is
 * the inverse of x.
 */
export function extendedEuclid(x: number, m: number): EuclidResult {
  if (!Number.isInteger(x) || !Number.isInteger(m) || m < 2 || x < 1) {
    throw new RangeError(`extendedEuclid needs x >= 1 and m >= 2`)
  }
  const rows: EuclidRow[] = []
  let a = m
  let b = mod(x, m)
  let tPrev = 0
  let t = 1
  if (b === 0) return { rows, gcd: m, inverse: null }
  while (b !== 0) {
    const q = Math.floor(a / b)
    const r = a - q * b
    const tNext = tPrev - q * t
    rows.push({ a, b, q, r, t: tNext })
    ;[a, b] = [b, r]
    ;[tPrev, t] = [t, tNext]
  }
  // a is the gcd; tPrev is its multiplier.
  return { rows, gcd: a, inverse: a === 1 ? mod(tPrev, m) : null }
}

export function modInverse(x: number, m: number): number | null {
  return extendedEuclid(x, m).inverse
}

/** Smallest k >= 1 with a^k ≡ 1 (mod n), or null when gcd(a, n) > 1. */
export function multiplicativeOrder(a: number, n: number): number | null {
  if (gcd(a, n) !== 1) return null
  let v = mod(a, n)
  for (let k = 1; k <= n; k++) {
    if (v === 1 % n) return k
    v = (v * mod(a, n)) % n
  }
  return null
}

/** Units of Z_n whose order is phi(n). */
export function primitiveRoots(n: number): number[] {
  const f = phi(n)
  const out: number[] = []
  for (let a = 1; a < n; a++) if (multiplicativeOrder(a, n) === f) out.push(a)
  return out
}

/** The powers g^0, g^1, … g^(ord − 1) mod n, in order. */
export function powerWalk(g: number, n: number): number[] {
  const ord = multiplicativeOrder(g, n)
  if (ord === null) throw new RangeError(`${g} has no order mod ${n}`)
  const out: number[] = []
  let v = 1
  for (let k = 0; k < ord; k++) {
    out.push(v)
    v = (v * g) % n
  }
  return out
}

/** The unique t mod m1·m2 with t ≡ r1 (mod m1) and t ≡ r2 (mod m2). */
export function crt(r1: number, m1: number, r2: number, m2: number): number {
  if (gcd(m1, m2) !== 1) throw new RangeError('moduli must be coprime')
  const inv = modInverse(m1 % m2 || m2, m2)
  if (inv === null) throw new RangeError('moduli must be coprime')
  const k = mod((r2 - r1) * inv, m2)
  return mod(r1 + m1 * k, m1 * m2)
}
