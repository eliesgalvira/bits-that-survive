import { describe, expect, it } from 'vitest'
import { binaryEntropy } from '@/domain/entropy.ts'
import { blahutArimoto, channelInformation } from '@/domain/channel.ts'

describe('Blahut-Arimoto', () => {
  it('finds 1 − h(p) for the binary symmetric channel', () => {
    const r = blahutArimoto([
      [0.9, 0.1],
      [0.1, 0.9],
    ])
    expect(r.capacity).toBeCloseTo(1 - binaryEntropy(0.1), 8)
    expect(r.input[0]).toBeCloseTo(0.5, 6)
  })

  it('finds 1 − ε for the erasure channel', () => {
    const r = blahutArimoto([
      [0.75, 0.25, 0],
      [0, 0.25, 0.75],
    ])
    expect(r.capacity).toBeCloseTo(0.75, 8)
  })

  it('finds log2(5/4) for the Z channel with p = 1/2, at a non-uniform input', () => {
    const r = blahutArimoto([
      [1, 0],
      [0.5, 0.5],
    ])
    expect(r.capacity).toBeCloseTo(Math.log2(5 / 4), 7)
    expect(r.input[0]).toBeCloseTo(0.6, 5)
  })

  it('finds log2 3 for a noiseless ternary channel', () => {
    const r = blahutArimoto([
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ])
    expect(r.capacity).toBeCloseTo(Math.log2(3), 8)
  })

  it('gives C = 0 when every row is the same', () => {
    const row = [0.5, 0.3, 0.2]
    const r = blahutArimoto([row, row, row])
    expect(r.capacity).toBeCloseTo(0, 10)
  })

  it('never reports more than any input achieves at the optimum', () => {
    const w = [
      [0.6, 0.3, 0.1],
      [0.2, 0.5, 0.3],
    ]
    const r = blahutArimoto(w)
    for (let p = 0; p <= 1; p += 0.01) {
      expect(channelInformation([p, 1 - p], w)).toBeLessThanOrEqual(
        r.capacity + 1e-9,
      )
    }
  })
})
