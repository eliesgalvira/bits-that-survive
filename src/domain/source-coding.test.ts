import { describe, expect, it } from 'vitest'
import {
  arithmeticDecode,
  arithmeticEncode,
  shortestBinary,
  toNumber,
} from '@/domain/arithmetic.ts'
import { entropy, sum } from '@/domain/entropy.ts'
import {
  averageLength,
  efficiency,
  extension,
  huffman,
  shannonLengths,
} from '@/domain/huffman.ts'
import {
  formatLz77,
  formatLz78,
  lz77Decode,
  lz77Encode,
  lz78Decode,
  lz78Encode,
} from '@/domain/lempel-ziv.ts'
import { seeded } from '@/domain/random.ts'
import {
  ambiguity,
  canonicalCode,
  classify,
  kraft,
  prefixConflict,
  shortestFree,
  suffixSets,
} from '@/domain/prefix.ts'

describe('prefix codes', () => {
  it('tells the three kinds of code apart', () => {
    expect(classify(['0', '10', '110', '111'])).toBe('instantaneous')
    expect(classify(['0', '01', '011', '0111'])).toBe('unique')
    expect(classify(['0', '11', '001', '101'])).toBe('unique')
    // Kraft holds with equality here and the code is still useless.
    expect(kraft([1, 3, 2, 3], 2).value).toBe(1)
    expect(classify(['0', '011', '10', '100'])).toBe('ambiguous')
  })

  it('gives two real parses of one string', () => {
    for (const code of [
      ['0', '01', '10'],
      ['0', '011', '10', '100'],
      ['1', '011', '01110', '1110', '10011'],
    ]) {
      const found = ambiguity(code)
      if (found === null) throw new Error('expected an ambiguity')
      const [a, b] = found.parses
      expect(a.join('')).toBe(found.text)
      expect(b.join('')).toBe(found.text)
      expect(a).not.toEqual(b)
      expect([...a, ...b].every((w) => code.includes(w))).toBe(true)
    }
  })

  it('builds a code exactly when Kraft allows one', () => {
    for (const [lengths, arity] of [
      [[1, 2, 3, 4, 5, 5], 2],
      [[3, 1, 3, 2], 2],
      [[1, 1, 2, 2, 2], 3],
    ] satisfies [number[], number][]) {
      const code = canonicalCode(lengths, arity)
      expect(code?.map((w) => w.length)).toEqual(lengths)
      expect(prefixConflict(code ?? [])).toBeNull()
    }
    expect(canonicalCode([1, 1, 2], 2)).toBeNull()
  })
})

describe('the prefix tree and the suffix test', () => {
  const nodes = [1, 2, 3, 4].flatMap((l) =>
    Array.from({ length: 2 ** l }, (_, i) => i.toString(2).padStart(l, '0')),
  )
  const rng = seeded(11)
  const codes = Array.from({ length: 400 }, () =>
    rng.shuffle(nodes).slice(0, rng.int(2, 6)),
  )

  it('finds the shortest word that still fits', () => {
    expect(shortestFree(['00', '10'], 2)).toBe('01')
    expect(shortestFree(['0', '10', '110', '111'], 2)).toBeNull()
    expect(shortestFree([], 2)).toBe('0')
    for (const code of codes.filter((c) => prefixConflict(c) === null)) {
      const word = shortestFree(code, 2)
      const lengths = code.map((w) => w.length)
      expect(word === null).toBe(kraft(lengths, 2).value === 1)
      if (word !== null) expect(prefixConflict([...code, word])).toBeNull()
    }
  })

  it('agrees with the search for an ambiguous string', () => {
    for (const code of codes) {
      const hit = suffixSets(code)
        .at(-1)
        ?.some((w) => code.includes(w))
      expect(hit === true).toBe(ambiguity(code) !== null)
    }
  })

  it('stops when a set repeats', () => {
    expect(suffixSets(['0', '01', '11'])).toEqual([['1'], ['1']])
  })
})

describe('Huffman', () => {
  it('fills quaternary trees', () => {
    expect(huffman([0.3, 0.3, 0.2, 0.2], 4).fillers).toBe(0)
    expect(huffman([0.3, 0.2, 0.2, 0.15, 0.15], 4).fillers).toBe(2)
    expect(huffman([0.25, 0.25, 0.2, 0.1, 0.1, 0.1], 4).fillers).toBe(1)
  })

  it('matches course efficiencies', () => {
    const p = [0.5, 0.15, 0.15, 0.1, 0.1]
    expect(efficiency(p, huffman(p).lengths)).toBeCloseTo(0.99, 2)
    const u129 = Array.from({ length: 129 }, () => 1 / 129)
    expect(efficiency(u129, huffman(u129).lengths)).toBeGreaterThan(0.99)
    const ties = [0.4, 0.2, 0.2, 0.1, 0.1]
    expect(averageLength(ties, huffman(ties).lengths)).toBeCloseTo(2.2, 12)
  })

  it('fills ternary trees from the bottom', () => {
    const p = [0.25, 0.25, 0.2, 0.1, 0.1, 0.1]
    const code = huffman(p, 3)
    expect(code.fillers).toBe(1)
    expect(averageLength(p, code.lengths)).toBeCloseTo(1.7, 12)
    expect(prefixConflict(code.words)).toBeNull()
  })

  it('approaches the entropy with blocks', () => {
    const p = [0.8, 0.2]
    const pairs = extension(p, 2)
    expect(averageLength(pairs, huffman(pairs).lengths)).toBeCloseTo(1.56, 12)
    for (let n = 1; n <= 6; n++) {
      const blocks = extension(p, n)
      const rate = averageLength(blocks, huffman(blocks).lengths) / n
      expect(rate).toBeGreaterThanOrEqual(entropy(p) - 1e-12)
      expect(rate).toBeLessThan(entropy(p) + 1 / n)
    }
  })

  it('is never longer than Shannon lengths, and both obey the bound', () => {
    const p = [0.45, 0.3, 0.13, 0.12]
    const h = entropy(p)
    const best = averageLength(p, huffman(p).lengths)
    const shannon = averageLength(p, shannonLengths(p))
    expect(best).toBeCloseTo(1.8, 12)
    expect(h).toBeLessThanOrEqual(best)
    expect(best).toBeLessThanOrEqual(shannon)
    expect(shannon).toBeLessThan(h + 1)
  })
})

describe('arithmetic coding', () => {
  // Weights in tenths: A 0.2, B 0.3, C 0.1, D 0.2, E 0.1, F 0.1.
  const model = [2, 3, 1, 2, 1, 1]
  it('nests the intervals of ACBEF', () => {
    const steps = arithmeticEncode(model, [0, 2, 1, 4, 5])
    const last = steps[5]
    if (last === undefined) throw new Error('missing step')
    expect(toNumber(last.low, last.den)).toBeCloseTo(0.10934, 12)
    expect(toNumber(last.high, last.den)).toBeCloseTo(0.1094, 12)
    expect(arithmeticDecode(model, 10934n, 100000n, 5)).toEqual([0, 2, 1, 4, 5])
  })

  it('names the interval with few bits', () => {
    const message = [0, 2, 1, 4, 5]
    const last = arithmeticEncode(model, message).at(-1)
    if (last === undefined) throw new Error('missing step')
    const bits = shortestBinary(last)
    const width = toNumber(last.high - last.low, last.den)
    expect(bits.length).toBeLessThanOrEqual(Math.ceil(Math.log2(1 / width)) + 1)
    expect(
      arithmeticDecode(
        model,
        BigInt(`0b${bits}`),
        1n << BigInt(bits.length),
        5,
      ),
    ).toEqual(message)
  })
})

describe('Lempel-Ziv', () => {
  it('knows when the last phrase is an old one', () => {
    expect(lz78Encode('ABAB').map((t) => t.fresh)).toEqual([true, true, true])
    expect(lz78Encode('ABCAB').map((t) => t.phrase)).toEqual([
      'A',
      'B',
      'C',
      'AB',
    ])
    expect(lz78Encode('ABA').at(-1)).toMatchObject({
      phrase: 'A',
      fresh: false,
    })
  })

  it('matches course LZ77 answers', () => {
    expect(formatLz77(lz77Encode('AABCABCCB'))).toBe(
      '(0,0)A (1,1)B (0,0)C (3,3)C (0,0)B',
    )
    expect(formatLz77(lz77Encode('AABABACBACBAA'))).toBe(
      '(0,0)A (1,1)B (2,3)C (3,5)A',
    )
    expect(formatLz77(lz77Encode('BAABABBAABC'))).toBe(
      '(0,0)B (0,0)A (1,1)B (2,2)B (6,3)C',
    )
  })

  it('matches course LZ78 answers', () => {
    expect(formatLz78(lz78Encode('AABCABCCA'))).toBe(
      '(0,A) (1,B) (0,C) (2,C) (3,A)',
    )
    expect(formatLz78(lz78Encode('BABABABBAAAC'))).toBe(
      '(0,B) (0,A) (1,A) (3,B) (3,A) (2,C)',
    )
  })

  it('round-trips awkward endings', () => {
    for (const text of [
      'A',
      'AAAA',
      'ABABABAB',
      'ABCABCABCAB',
      'BANANABANANA',
    ]) {
      expect(lz77Decode(lz77Encode(text))).toBe(text)
      expect(lz78Decode(lz78Encode(text))).toBe(text)
    }
  })
})

it('keeps extension probabilities a distribution', () => {
  expect(sum(extension([0.7, 0.2, 0.1], 4))).toBeCloseTo(1, 12)
})
