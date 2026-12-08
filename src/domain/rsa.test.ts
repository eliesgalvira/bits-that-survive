import { describe, expect, it } from 'vitest'
import { modPow } from '@/domain/modular.ts'
import { checkRsaKey, rsaCrtDecrypt } from '@/domain/rsa.ts'

describe('control 10-04-2026 P4: p = 101, q = 103, d = 511, C = 108', () => {
  const s = rsaCrtDecrypt({ p: 101, q: 103, d: 511, c: 108 })

  it('reduces base and exponent on each prime', () => {
    const [lp, lq] = s.lanes
    expect([lp.base, lp.exponent]).toEqual([7, 11])
    expect([lq.base, lq.exponent]).toEqual([5, 1])
  })

  it('answers Mp = 51 and Mq = 5, the first option', () => {
    expect(s.lanes[0].result).toBe(51)
    expect(s.lanes[1].result).toBe(5)
  })

  it('glues to the same M as the direct power', () => {
    expect(s.message).toBe(s.direct)
    expect(s.message % 101).toBe(51)
    expect(s.message % 103).toBe(5)
  })
})

describe('RSA CRT edge cases', () => {
  it('returns 0 mod p when p divides c even if d is a multiple of p - 1', () => {
    const s = rsaCrtDecrypt({ p: 7, q: 11, d: 6, c: 14 })
    expect(s.lanes[0].base).toBe(0)
    expect(s.lanes[0].result).toBe(0)
    expect(s.message).toBe(s.direct)
    expect(s.message).toBe(14)

    const zeroExp = rsaCrtDecrypt({ p: 7, q: 11, d: 0, c: 14 })
    expect(zeroExp.lanes[0].result).toBe(1)
    expect(zeroExp.message).toBe(zeroExp.direct)
  })
})

describe('checking RSA keys', () => {
  it('control 09-04-2025 P9: e = 11 cannot go with n = 89 · 97', () => {
    const k = checkRsaKey(89, 97, 11)
    expect(k.kind).toBe('shared-factor')
    if (k.kind === 'shared-factor') expect(k.gcd).toBe(11)
  })

  it('control 10-04-2026 P18: both users have valid keys', () => {
    for (const [p, q, e] of [
      [23, 47, 13],
      [41, 61, 2087],
    ] as const) {
      const k = checkRsaKey(p, q, e)
      expect(k.kind).toBe('valid')
      if (k.kind === 'valid') expect((e * k.inverse) % k.phi).toBe(1)
    }
  })

  it('round-trips a message through a valid key', () => {
    const k = checkRsaKey(23, 47, 13)
    if (k.kind !== 'valid') throw new Error('expected a valid key')
    const m = 254
    expect(modPow(modPow(m, 13, k.n), k.inverse, k.n)).toBe(m)
  })

  it('rejects composite p', () => {
    expect(checkRsaKey(91, 97, 5).kind).toBe('not-prime')
  })
})
