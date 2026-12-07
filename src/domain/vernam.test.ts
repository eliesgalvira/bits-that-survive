import { describe, expect, it } from 'vitest'
import { analyzeJoint, hasEqualRows } from '@/domain/entropy.ts'
import { vernamJoint, vernamRows } from '@/domain/vernam.ts'

const third = 1 / 3

describe('IE-78, control 22/11/2017 P12: F = (F1 + F2) mod 3', () => {
  // F1 = {1, 2, 3} equiprobable plays the key, F2 = {2, 3} the message.
  const key = { values: [1, 2, 3], probs: [third, third, third] }
  const message = { values: [2, 3], probs: [0.5, 0.5] }

  it('gives every row the residues 0, 1, 2 once each', () => {
    for (const row of vernamRows(3, message, key)) {
      expect(row.map((p) => p * 3)).toEqual(
        [1, 1, 1].map((v) => expect.closeTo(v, 12)),
      )
    }
    expect(hasEqualRows(vernamJoint(3, message, key))).toBe(true)
  })

  it('has I(F; F2) = 0, option b) of the exam', () => {
    const a = analyzeJoint(vernamJoint(3, message, key))
    expect(a.mutualInformation).toBeCloseTo(0, 12)
    expect(a.hY).toBeCloseTo(Math.log2(3), 12)
  })

  it('leaks as soon as the key is biased', () => {
    const biased = { values: [0, 1, 2], probs: [0.7, 0.2, 0.1] }
    const a = analyzeJoint(
      vernamJoint(3, { values: [0, 1, 2], probs: [0.5, 1 / 3, 1 / 6] }, biased),
    )
    expect(a.mutualInformation).toBeGreaterThan(0.1)
  })
})
