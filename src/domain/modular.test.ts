import { describe, expect, it } from 'vitest'
import {
  carmichael,
  crt,
  extendedEuclid,
  gcd,
  modInverse,
  modPow,
  multiplicativeOrder,
  phi,
  powerLadder,
  powerWalk,
  primitiveRoots,
} from '@/domain/modular.ts'

describe('Euclid', () => {
  it('leaves 7 as the last nonzero remainder of 84 and 49', () => {
    expect(gcd(84, 49)).toBe(7)
    expect(extendedEuclid(49, 84).gcd).toBe(7)
  })

  it('finds an inverse exactly when the gcd is 1', () => {
    expect(modInverse(5, 12)).toBe(5)
    expect(modInverse(8, 12)).toBeNull()
    expect(extendedEuclid(8, 12).gcd).toBe(4)
    expect(modInverse(3, 7)).toBe(5)
  })

  it('tracks each remainder as a multiple of x', () => {
    const x = 13
    const m = 1012
    for (const row of extendedEuclid(x, m).rows) {
      expect((((row.t * x - row.r) % m) + m) % m).toBe(0)
    }
  })

  it('inverts every unit of Z_100', () => {
    for (let a = 1; a < 100; a++) {
      const inv = modInverse(a, 100)
      if (gcd(a, 100) === 1) expect(((inv ?? 0) * a) % 100).toBe(1)
      else expect(inv).toBeNull()
    }
  })
})

describe('Fermat, Euler and Carmichael', () => {
  it('permutes 1…6 when multiplying by 5 mod 7', () => {
    expect([1, 2, 3, 4, 5, 6].map((v) => (v * 5) % 7)).toEqual([
      5, 3, 1, 6, 4, 2,
    ])
    expect(modPow(5, 6, 7)).toBe(1)
  })

  it('counts units and the shortest common exponent of Z_15', () => {
    expect(phi(15)).toBe(8)
    expect(carmichael(15)).toBe(4)
    for (const a of [1, 2, 4, 7, 8, 11, 13, 14])
      expect(modPow(a, 4, 15)).toBe(1)
  })

  it('knows the power-of-two exception for lambda', () => {
    expect(carmichael(8)).toBe(2)
    expect(carmichael(16)).toBe(4)
    expect(phi(16)).toBe(8)
  })
})

describe('the order clock of Z_17*', () => {
  it('has 3 as a primitive root and 8 = phi(16) of them', () => {
    expect(multiplicativeOrder(3, 17)).toBe(16)
    expect(primitiveRoots(17)).toHaveLength(phi(16))
  })

  it('closes 4 = 3^12 after 16 / gcd(12, 16) = 4 steps', () => {
    expect(modPow(3, 12, 17)).toBe(4)
    expect(multiplicativeOrder(4, 17)).toBe(4)
  })

  it('only allows orders that divide 16', () => {
    for (let a = 1; a < 17; a++) {
      expect(16 % (multiplicativeOrder(a, 17) ?? 0)).toBe(0)
    }
    expect(powerWalk(3, 17)).toHaveLength(16)
  })
})

describe('square and multiply', () => {
  it('builds 7^11 mod 101 from 7^1, 7^2 and 7^8', () => {
    const ladder = powerLadder(7, 11, 101)
    expect(ladder.map((r) => r.power)).toEqual([1, 2, 4, 8])
    expect(ladder.filter((r) => r.used).map((r) => r.power)).toEqual([1, 2, 8])
    expect(ladder.map((r) => r.value)).toEqual([7, 49, 78, 24])
    expect(modPow(7, 11, 101)).toBe(51)
  })

  it('keeps high bits intact for exponents above 2^31', () => {
    const exp = 2 ** 32 + 2 ** 31 + 5
    const modulus = 101
    const ladder = powerLadder(7, exp, modulus)
    expect(ladder.filter((r) => r.used).map((r) => r.power)).toEqual([
      1,
      4,
      2 ** 31,
      2 ** 32,
    ])
    const product = ladder
      .filter((r) => r.used)
      .reduce((acc, r) => (acc * r.value) % modulus, 1)
    expect(product).toBe(modPow(7, exp, modulus))
  })
})

describe('Chinese remainder theorem', () => {
  it('gives each pair of remainders mod 3 and mod 5 one t below 15', () => {
    const seen = new Set<number>()
    for (let r1 = 0; r1 < 3; r1++) {
      for (let r2 = 0; r2 < 5; r2++) {
        const t = crt(r1, 3, r2, 5)
        expect(t % 3).toBe(r1)
        expect(t % 5).toBe(r2)
        seen.add(t)
      }
    }
    expect(seen.size).toBe(15)
  })
})
