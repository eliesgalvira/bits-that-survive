import { describe, expect, it } from 'vitest'
import {
  ballSize,
  binomial,
  blockErrorProbability,
  codeFromParity,
  codeFromWords,
  codeWords,
  decode,
  encode,
  fillErasures,
  hammingParity,
  isPerfect,
  minimumDistance,
  packingRadius,
  syndrome,
  undetectedProbability,
  weightDistribution,
} from '@/domain/block-code.ts'
import { bec, blahutArimoto, bsc, inSeries } from '@/domain/channel.ts'
import {
  convolutional,
  detours,
  freeDistance,
  isCatastrophic,
  run,
  viterbi,
} from '@/domain/convolutional.ts'
import { binaryEntropy } from '@/domain/entropy.ts'
import {
  bitsOf,
  distance,
  parseBits,
  showBits,
  transpose,
  weight,
  xor,
  type Bit,
} from '@/domain/gf2.ts'
import {
  allCycles,
  degree,
  divide,
  encodeCyclic,
  generatesCyclic,
  isIrreducible,
  isPrimitive,
  mod,
  multiply,
  orderOfD,
  polyTex,
  registerOutput,
  stateAfter,
  stateCycle,
  stateFromOutput,
  powerOfD,
  toBits,
} from '@/domain/poly2.ts'

const hamming74 = codeFromParity(hammingParity(3))

describe('linear block codes', () => {
  it('builds H orthogonal to G', () => {
    for (const w of codeWords(hamming74)) {
      expect(weight(syndrome(hamming74, w))).toBe(0)
    }
    expect(minimumDistance(hamming74)).toBe(3)
    expect(weightDistribution(hamming74)).toEqual([1, 0, 0, 7, 7, 0, 0, 1])
    expect(new Set(transpose(hamming74.H).map(showBits)).size).toBe(7)
  })

  it('corrects every single error of a Hamming code', () => {
    for (const w of codeWords(hamming74)) {
      for (let i = 0; i < 7; i++) {
        const z = w.map((b, j): Bit => (i === j ? (b === 0 ? 1 : 0) : b))
        const out = decode(hamming74, z)
        expect(out.kind).toBe('unique')
        expect(showBits(out.word)).toBe(showBits(w))
      }
    }
  })

  it('turns two errors into three', () => {
    const z = parseBits('0110000')
    const out = decode(hamming74, z)
    expect(weight(out.word)).toBe(3)
  })

  it('works two course finals', () => {
    // Final 09-01-2017 p0012: message 111.
    const six = codeFromWords(['011101', '101110', '001011'].map(parseBits))
    if (six === null) throw new Error('not systematic')
    expect(showBits(decode(six, parseBits('101000')).word).slice(0, 3)).toBe(
      '111',
    )
    // Final 14-06-2023 Q5: message 1010.
    const seven = codeFromWords(
      ['1000110', '1100011', '1110000', '1111111'].map(parseBits),
    )
    if (seven === null) throw new Error('not systematic')
    const z = xor(parseBits('1111111'), parseBits('0100010'))
    expect(showBits(decode(seven, z).word).slice(0, 4)).toBe('1010')
  })

  it('fills two erasures and can fail on three', () => {
    const y = encode(hamming74, parseBits('1011'))
    const erase = (at: number[]) => y.map((b, i) => (at.includes(i) ? null : b))
    expect(fillErasures(hamming74, erase([0, 4]))).toEqual([y])
    const light = codeWords(hamming74).find((w) => weight(w) === 3) ?? []
    const support = light.flatMap((b, i) => (b === 1 ? [i] : []))
    expect(fillErasures(hamming74, erase(support))).toHaveLength(2)
  })

  it('knows the perfect codes', () => {
    expect(isPerfect(7, 4, 1)).toBe(true)
    expect(isPerfect(23, 12, 3)).toBe(true)
    expect(isPerfect(11, 6, 2, 3)).toBe(true)
    expect(isPerfect(5, 1, 2)).toBe(true)
    expect(isPerfect(13, 10, 1, 3)).toBe(true)
    expect(isPerfect(6, 3, 1)).toBe(false)
    expect(packingRadius(14, 10)).toBe(1)
    expect(ballSize(23, 3)).toBe(2048)
  })

  it('matches course error probabilities', () => {
    expect(blockErrorProbability(7, 1, 5e-4) * 32).toBeCloseTo(1.68e-4, 5)
    // Printed keys count every pattern of weight 3; only A_3 are code words.
    expect(binomial(7, 3) * 1e-9).toBeCloseTo(3.5e-8, 12)
    expect(undetectedProbability(hamming74, 1e-3)).toBeCloseTo(7e-9, 10)
    expect((3 / 31) * binomial(31, 2) * 1e-8).toBeCloseTo(4.5e-7, 12)
  })
})

describe('cyclic codes', () => {
  const g = 0b1011n
  it('encodes and matches a course final', () => {
    // Final 13-07-2018 p0007: 0110 becomes 0110001.
    expect(showBits(toBits(encodeCyclic(parseBits('0110'), g).word, 7))).toBe(
      '0110001',
    )
    for (let m = 0; m < 16; m++) {
      const { word } = encodeCyclic(bitsOf(m, 4), g)
      expect(mod(word, g)).toBe(0n)
      const rotated = ((word << 1n) & 0b1111111n) | (word >> 6n)
      expect(mod(rotated, g)).toBe(0n)
    }
  })

  it('divides back to the dividend', () => {
    const { quotient, remainder } = divide(0b110100111n, 0b10011n)
    expect(multiply(quotient, 0b10011n) ^ remainder).toBe(0b110100111n)
    expect(polyTex(0b110101n)).toBe('D^{5}+D^{4}+D^{2}+1')
  })

  it('classifies register polynomials', () => {
    expect(isPrimitive(0b10011n)).toBe(true)
    expect(isIrreducible(0b11111n)).toBe(true)
    expect(isPrimitive(0b11111n)).toBe(false)
    expect(allCycles(0b11111n).map((c) => c.length)).toEqual([5, 5, 5])
    // Final 11-07-2019 p0020: D^4 + D^3 + D^2 + 1 = (D + 1)(D^3 + D + 1).
    expect(isIrreducible(0b11101n)).toBe(false)
    expect(orderOfD(0b11101n)).toBe(7)
    expect(powerOfD(26, 0b10011n)).toBe(0b1110n)
    expect(powerOfD(10245, (1n << 11n) | 0b101n)).toBe(
      powerOfD(10245 % 2047, (1n << 11n) | 0b101n),
    )
  })

  it('reads the state back from the output', () => {
    for (const c of [0b1011n, 0b1101n, 0b10011n, 0b10101n, 0b100101n]) {
      for (let s = 1n; s < 1n << BigInt(degree(c)); s++) {
        expect(stateFromOutput(registerOutput(s, c, 12), c)).toBe(s)
      }
    }
    // A past control: 20 output bits, then the state 15 ticks later.
    const c = 0b1101n
    const bits = parseBits('11101001110100111010')
    const start = stateFromOutput(bits, c)
    expect(registerOutput(start, c, 20)).toEqual(bits)
    expect(stateAfter(35, start, c)).toBe(0b100n)
  })

  it('never returns to 1 when D divides the polynomial', () => {
    const c = 0b10110n
    const states = Array.from({ length: 40 }, (_, n) => stateAfter(n, 1n, c))
    expect(states.lastIndexOf(1n)).toBe(0)
    expect(states[8]).toBe(states[1])
    expect(stateCycle(1n, c)).toEqual(states.slice(0, 8))
    expect(new Set(states.slice(1, 8)).size).toBe(7)
  })

  it('checks when a generator is cyclic', () => {
    expect(generatesCyclic(0b1011n, 7)).toBe(true)
    expect(generatesCyclic(0b1011n, 6)).toBe(false)
    expect(generatesCyclic(0b101n, 6)).toBe(true)
  })

  it('misses the 15 nonzero code words of a (7,4) code and nothing else', () => {
    const missed = Array.from({ length: 127 }, (_, i) => BigInt(i + 1)).filter(
      (e) => mod(e, g) === 0n,
    )
    expect(missed).toHaveLength(15)
  })
})

describe('convolutional codes', () => {
  const k3 = convolutional('111', '101')
  it('encodes 1011 with the (7,5) code', () => {
    const out = run(k3, parseBits('1011')).map((t) => showBits(t.output))
    expect(out).toEqual(['11', '10', '00', '01', '01', '11'])
  })

  it('has the known free distances', () => {
    expect(freeDistance(k3)).toBe(5)
    expect(freeDistance(convolutional('1111', '1101'))).toBe(6)
    expect(freeDistance(convolutional('100', '101', '111'))).toBe(6)
    expect(detours(k3, 4).map((d) => d.weight)).toEqual([5, 6, 6, 7])
    expect(isCatastrophic(k3)).toBe(false)
    expect(isCatastrophic(convolutional('110', '101'))).toBe(true)
  })

  it('finds the nearest code sequence', () => {
    const sent = run(k3, parseBits('10110')).map((t) => t.output)
    const flat = sent.flat()
    // Any two errors are corrected: d_free = 5.
    for (let i = 0; i < flat.length; i++) {
      for (let j = i; j < flat.length; j++) {
        const noisy = flat.map(
          (b, at): Bit => (at === i || at === j ? (b === 0 ? 1 : 0) : b),
        )
        const blocks = sent.map((_, t) => noisy.slice(2 * t, 2 * t + 2))
        const out = viterbi(k3, blocks)
        expect(showBits(out.input)).toBe('1011000')
      }
    }
  })

  it('agrees with exhaustive search on random input', () => {
    let seed = 7
    const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (let trial = 0; trial < 40; trial++) {
      const received = Array.from({ length: 7 }, () => [
        rand() < 0.5 ? 0 : 1,
        rand() < 0.5 ? 0 : 1,
      ]) satisfies Bit[][]
      const all = Array.from({ length: 32 }, (_, m) =>
        run(k3, bitsOf(m, 5)).reduce(
          (s, t, i) => s + distance(t.output, received[i] ?? []),
          0,
        ),
      )
      expect(viterbi(k3, received).metric).toBe(Math.min(...all))
    }
  })
})

describe('capacity', () => {
  it('has closed forms for the binary channels', () => {
    expect(blahutArimoto(bsc(0.11)).capacity).toBeCloseTo(
      1 - binaryEntropy(0.11),
      9,
    )
    expect(blahutArimoto(bec(0.3)).capacity).toBeCloseTo(0.7, 9)
    const p = 0.1 * 0.8 + 0.9 * 0.2
    expect(inSeries(bsc(0.1), bsc(0.2))[0]?.[1]).toBeCloseTo(p, 12)
  })
})
