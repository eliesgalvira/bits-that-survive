/**
 * RSA decryption by the Chinese remainder theorem, step by step, the way the
 * exam asks for it: reduce the base on each prime, reduce the exponent with
 * Fermat, raise, and glue the two remainders.
 */
import {
  crt,
  extendedEuclid,
  gcd,
  isPrime,
  lcm,
  mod,
  modInverse,
  modPow,
  powerLadder,
  type LadderRung,
} from '@/domain/modular.ts'

export type RsaCrtInput = {
  readonly p: number
  readonly q: number
  readonly d: number
  readonly c: number
}

export type PrimeLane = {
  readonly prime: number
  /** c mod prime. */
  readonly base: number
  /** d mod (prime − 1), by Fermat. */
  readonly exponent: number
  readonly ladder: readonly LadderRung[]
  /** base^exponent mod prime: M mod prime. */
  readonly result: number
}

export type RsaCrtSteps = {
  readonly n: number
  readonly phi: number
  readonly lanes: readonly [PrimeLane, PrimeLane]
  /** The message mod n, glued back together. */
  readonly message: number
  /** c^d mod n computed directly, to check the glued value. */
  readonly direct: number
}

function lane(prime: number, c: number, d: number): PrimeLane {
  const base = mod(c, prime)
  if (base === 0) {
    return {
      prime,
      base: 0,
      exponent: d,
      ladder: [],
      result: d > 0 ? 0 : 1,
    }
  }
  const exponent = d % (prime - 1)
  return {
    prime,
    base,
    exponent,
    ladder: exponent > 0 ? powerLadder(base, exponent, prime) : [],
    result: modPow(base, exponent, prime),
  }
}

export function rsaCrtDecrypt({ p, q, d, c }: RsaCrtInput): RsaCrtSteps {
  if (!isPrime(p) || !isPrime(q) || p === q) {
    throw new RangeError('p and q must be two different primes')
  }
  const n = p * q
  const lp = lane(p, c, d)
  const lq = lane(q, c, d)
  return {
    n,
    phi: (p - 1) * (q - 1),
    lanes: [lp, lq],
    message: crt(lp.result, p, lq.result, q),
    direct: modPow(c, d, n),
  }
}

export type KeyCheck =
  | {
      readonly kind: 'valid'
      readonly n: number
      readonly phi: number
      readonly lambda: number
      readonly inverse: number
      readonly euclid: ReturnType<typeof extendedEuclid>
    }
  | {
      readonly kind: 'shared-factor'
      readonly n: number
      readonly phi: number
      readonly lambda: number
      readonly gcd: number
      readonly euclid: ReturnType<typeof extendedEuclid>
    }
  | { readonly kind: 'not-prime'; readonly which: 'p' | 'q' | 'equal' }

/** Is `exponent` a usable RSA exponent for p, q, and what is its partner? */
export function checkRsaKey(p: number, q: number, exponent: number): KeyCheck {
  if (!isPrime(p)) return { kind: 'not-prime', which: 'p' }
  if (!isPrime(q)) return { kind: 'not-prime', which: 'q' }
  if (p === q) return { kind: 'not-prime', which: 'equal' }
  const n = p * q
  const phiN = (p - 1) * (q - 1)
  const lambda = lcm(p - 1, q - 1)
  const euclid = extendedEuclid(exponent, phiN)
  const inverse = modInverse(exponent, phiN)
  if (inverse === null) {
    return {
      kind: 'shared-factor',
      n,
      phi: phiN,
      lambda,
      gcd: gcd(exponent, phiN),
      euclid,
    }
  }
  return { kind: 'valid', n, phi: phiN, lambda, inverse, euclid }
}
