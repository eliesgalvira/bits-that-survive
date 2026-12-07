import { describe, expect, it } from 'vitest'
import {
  analyzeJoint,
  binaryEntropy,
  entropy,
  hasEqualRows,
  splitColumns,
  surprisal,
  sum,
  zoomRow,
} from '@/domain/entropy.ts'
import { formatExact } from '@/domain/fraction.ts'
import { IE54 } from '@/content/tables.ts'

describe('entropy of one distribution', () => {
  it('gives the 3b1b robot its 1.75 bits', () => {
    expect(entropy([1 / 2, 1 / 4, 1 / 8, 1 / 8])).toBeCloseTo(1.75, 12)
  })

  it('reads surprisal as height: a likelier outcome sits lower', () => {
    expect(surprisal(1 / 8)).toBe(3)
    expect(surprisal(1 / 2)).toBe(1)
    expect(surprisal(1)).toBe(0)
    expect(() => surprisal(0)).toThrow()
  })

  it('is largest for the uniform distribution', () => {
    expect(entropy([0.25, 0.25, 0.25, 0.25])).toBe(2)
    expect(entropy([0.4, 0.3, 0.2, 0.1])).toBeLessThan(2)
    // The rising strip of the proofs without words: 1.846 → 1.926 bits.
    expect(entropy([0.4, 0.3, 0.2, 0.1])).toBeCloseTo(1.846, 3)
    expect(entropy([0.35, 0.3, 0.2, 0.15])).toBeCloseTo(1.926, 3)
  })

  it('adds for independent coins: three coins are 8 outcomes and 3 bits', () => {
    const eight = Array.from({ length: 8 }, () => 1 / 8)
    expect(entropy(eight)).toBe(3 * binaryEntropy(0.5))
  })

  it('rejects a distribution that does not sum to 1', () => {
    expect(() => entropy([0.5, 0.4])).toThrow()
  })
})

describe('IE-54, control 11-05-2022 P11', () => {
  const a = analyzeJoint(IE54.cells)

  it('has the marginals the exam table implies', () => {
    expect(a.px.map((p) => formatExact(p))).toEqual([
      '1/4',
      '1/4',
      '1/4',
      '1/4',
    ])
    expect(a.py.map((p) => formatExact(p))).toEqual([
      '1/2',
      '1/4',
      '1/8',
      '1/8',
    ])
  })

  it('zooms each row before taking its entropy', () => {
    expect(zoomRow(IE54.cells[0] ?? []).map((p) => formatExact(p))).toEqual([
      '1/2',
      '1/4',
      '1/8',
      '1/8',
    ])
    expect(a.rowEntropies.map((h) => formatExact(h))).toEqual([
      '7/4',
      '7/4',
      '2',
      '0',
    ])
  })

  it('answers H(Y|X) = 11/8, and 13/8 is the other conditional', () => {
    expect(formatExact(a.hX)).toBe('2')
    expect(formatExact(a.hY)).toBe('7/4')
    expect(formatExact(a.hXY)).toBe('27/8')
    expect(formatExact(a.hYgX)).toBe('11/8')
    expect(formatExact(a.hXgY)).toBe('13/8')
    expect(formatExact(a.mutualInformation)).toBe('3/8')
  })

  it('satisfies the chain rule both ways', () => {
    expect(a.hX + a.hYgX).toBeCloseTo(a.hXY, 12)
    expect(a.hY + a.hXgY).toBeCloseTo(a.hXY, 12)
  })

  it('splits every column into a bottom H(X) piece and a top H(Y|X) piece', () => {
    const cols = splitColumns(IE54.cells, 'row')
    expect(sum(cols.map((c) => c.width * c.bottom))).toBeCloseTo(a.hX, 12)
    expect(sum(cols.map((c) => c.width * c.top))).toBeCloseTo(a.hYgX, 12)
    const byCol = splitColumns(IE54.cells, 'col')
    expect(sum(byCol.map((c) => c.width * c.bottom))).toBeCloseTo(a.hY, 12)
    expect(sum(byCol.map((c) => c.width * c.top))).toBeCloseTo(a.hXgY, 12)
  })

  it('does not have equal rows', () => {
    expect(hasEqualRows(IE54.cells)).toBe(false)
  })
})

describe('averages never exceed their largest term', () => {
  it('keeps H(Y|X) between the smallest and largest row entropy', () => {
    const a = analyzeJoint(IE54.cells)
    expect(a.hYgX).toBeLessThanOrEqual(Math.max(...a.rowEntropies))
    expect(a.hYgX).toBeGreaterThanOrEqual(Math.min(...a.rowEntropies))
  })
})
