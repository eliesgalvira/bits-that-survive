import { describe, expect, it } from 'vitest'
import {
  markovEntropy,
  markovMemory,
  rowEntropies,
  stationary,
} from '@/domain/markov.ts'

describe('Markov sources', () => {
  it('solves pi P = pi', () => {
    const pi = stationary([
      [0.9, 0.1],
      [0.5, 0.5],
    ])
    expect(pi[0]).toBeCloseTo(5 / 6, 12)
    expect(pi[1]).toBeCloseTo(1 / 6, 12)
  })

  it('control 10-04-2026 P8: P(A|A) = 0.4 and P(B|B) = 0.6 has no memory', () => {
    // P(B|A) = 0.6 and P(A|B) = 0.4: both rows are (0.4, 0.6).
    expect(
      markovMemory([
        [0.4, 0.6],
        [0.4, 0.6],
      ]),
    ).toBeCloseTo(0, 12)
  })

  it('equal row entropies do not mean equal rows', () => {
    const p = [
      [0.7, 0.2, 0.1],
      [0.1, 0.7, 0.2],
      [0.2, 0.1, 0.7],
    ]
    const h = rowEntropies(p)
    expect(h[0]).toBeCloseTo(h[1] ?? 0, 12)
    expect(markovMemory(p)).toBeGreaterThan(0.3)
  })

  it('weights rows by pi, so H never exceeds the largest row entropy', () => {
    const p = [
      [0.5, 0.5, 0],
      [0, 0.25, 0.75],
      [0.5, 0, 0.5],
    ]
    expect(markovEntropy(p)).toBeLessThanOrEqual(Math.max(...rowEntropies(p)))
  })
})
