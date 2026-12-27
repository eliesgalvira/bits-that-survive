import { describe, expect, it } from 'vitest'
import {
  codeFromParity,
  codeWords,
  decode,
  hammingParity,
  undetectedProbability,
  weightDistribution,
} from '@/domain/block-code.ts'
import { binaryEntropy, sum } from '@/domain/entropy.ts'
import { bitsOf, weight, xor } from '@/domain/gf2.ts'
import {
  flipDistribution,
  flipQuantile,
  hammingBitError,
  hammingUndetected,
  hammingWeights,
  log2Ball,
  repetitionBitError,
} from '@/domain/long-blocks.ts'

describe('long blocks', () => {
  it('keeps a distribution at n = 1000', () => {
    expect(sum(flipDistribution(1000, 0.11))).toBeCloseTo(1, 9)
    expect(log2Ball(7, 1)).toBeCloseTo(3, 12)
  })

  it('needs about h(p) bits per symbol to list the likely patterns', () => {
    const n = 4000
    const rate = log2Ball(n, flipQuantile(n, 0.1, 0.99)) / n
    expect(rate).toBeGreaterThan(binaryEntropy(0.1))
    expect(rate).toBeLessThan(binaryEntropy(0.1) + 0.05)
  })

  it('counts the words of Hamming codes', () => {
    expect(hammingWeights(7)).toEqual([1, 0, 0, 7, 7, 0, 0, 1])
    expect(hammingWeights(15)).toEqual(
      weightDistribution(codeFromParity(hammingParity(4))),
    )
    const long = hammingWeights(127)
    expect(long).toHaveLength(128)
    expect(long.slice(-4)).toEqual([2667, 0, 0, 1])
    expect(sum(long) / 2 ** 120).toBeCloseTo(1, 12)
  })

  it('counts undetected errors like the full list of words', () => {
    for (const p of [0.3, 0.01]) {
      expect(hammingUndetected(3, p)).toBeCloseTo(
        undetectedProbability(codeFromParity(hammingParity(3)), p),
        12,
      )
    }
  })

  it('matches exhaustive decoding of the (7,4) code', () => {
    const code = codeFromParity(hammingParity(3))
    const p = 0.07
    const direct = sum(
      Array.from({ length: 128 }, (_, e) => {
        const pattern = bitsOf(e, 7)
        const left = xor(pattern, decode(code, pattern).error)
        return (
          (weight(left) / 7) *
          p ** weight(pattern) *
          (1 - p) ** (7 - weight(pattern))
        )
      }),
    )
    expect(codeWords(code)).toHaveLength(16)
    expect(hammingBitError(3, p)).toBeCloseTo(direct, 12)
    expect(repetitionBitError(3, p)).toBeCloseTo(3 * p * p - 2 * p ** 3, 12)
  })
})
