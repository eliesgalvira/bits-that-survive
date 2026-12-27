/**
 * Systematic linear block codes: the message comes first, then r = n - k
 * parity bits. A code is given by its k x r matrix P, with G = (I | P) and
 * H = (P^T | I).
 */
import {
  bitsOf,
  distance,
  dot,
  identity,
  rowReduce,
  rowTimes,
  showBits,
  transpose,
  weight,
  xor,
  zeros,
  type Bit,
  type BitMatrix,
  type Bits,
} from '@/domain/gf2.ts'

export type BlockCode = {
  readonly n: number
  readonly k: number
  readonly r: number
  readonly P: BitMatrix
  readonly G: BitMatrix
  readonly H: BitMatrix
}

export function codeFromParity(P: BitMatrix): BlockCode {
  const k = P.length
  const r = P[0]?.length ?? 0
  const Ik = identity(k)
  const Ir = identity(r)
  return {
    n: k + r,
    k,
    r,
    P,
    G: P.map((row, i) => [...(Ik[i] ?? []), ...row]),
    H: transpose(P).map((row, i) => [...row, ...(Ir[i] ?? [])]),
  }
}

/**
 * The systematic code spanned by some code words, or null when their first k
 * columns are dependent and no systematic generator exists.
 */
export function codeFromWords(words: BitMatrix): BlockCode | null {
  const { rows, pivots } = rowReduce(words)
  if (pivots.some((c, i) => c !== i)) return null
  return codeFromParity(rows.map((r) => r.slice(rows.length)))
}

export const encode = (code: BlockCode, x: Bits): Bit[] => rowTimes(x, code.G)

/** z H^T: one parity check per row of H. */
export const syndrome = (code: BlockCode, z: Bits): Bit[] =>
  code.H.map((h) => dot(h, z))

export const codeWords = (code: BlockCode): Bit[][] =>
  Array.from({ length: 2 ** code.k }, (_, m) => encode(code, bitsOf(m, code.k)))

/** How many code words have each weight 0..n. */
export function weightDistribution(code: BlockCode): number[] {
  const counts = Array.from({ length: code.n + 1 }, () => 0)
  for (const w of codeWords(code)) {
    const i = weight(w)
    counts[i] = (counts[i] ?? 0) + 1
  }
  return counts
}

export function minimumDistance(code: BlockCode): number {
  const d = weightDistribution(code).findIndex((c, w) => w > 0 && c > 0)
  return d === -1 ? 0 : d
}

export const guarantees = (d: number) => ({
  detects: d - 1,
  corrects: Math.floor((d - 1) / 2),
  erasures: d - 1,
})

export type Decoded = {
  readonly syndrome: Bits
  /** `none`: zero syndrome. `unique`: one lightest pattern. `tie`: several. */
  readonly kind: 'none' | 'unique' | 'tie'
  /** The lightest error patterns with this syndrome. */
  readonly candidates: BitMatrix
  /** The pattern the decoder removes, the first candidate. */
  readonly error: Bits
  readonly word: Bits
}

/** Nearest-code-word decoding through the coset of the syndrome. */
export function decode(code: BlockCode, z: Bits): Decoded {
  const s = syndrome(code, z)
  // Every pattern with this syndrome is z plus a code word.
  const patterns = codeWords(code).map((c) => xor(z, c))
  const least = Math.min(...patterns.map(weight))
  const candidates = patterns
    .filter((e) => weight(e) === least)
    .sort((a, b) => (showBits(a) < showBits(b) ? 1 : -1))
  const error = candidates[0] ?? zeros(code.n)
  return {
    syndrome: s,
    kind: least === 0 ? 'none' : candidates.length === 1 ? 'unique' : 'tie',
    candidates,
    error,
    word: xor(z, error),
  }
}

/** Code words that agree with z wherever z is not erased (null). */
export function fillErasures(
  code: BlockCode,
  z: readonly (Bit | null)[],
): Bit[][] {
  return codeWords(code).filter((c) =>
    z.every((b, i) => b === null || b === c[i]),
  )
}

/** Nearest words among a plain list, for codes shown as points of a cube. */
export function nearest(words: BitMatrix, z: Bits): Bits[] {
  const least = Math.min(...words.map((w) => distance(w, z)))
  return words.filter((w) => distance(w, z) === least)
}

export function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0
  let out = 1
  for (let i = 1; i <= Math.min(k, n - k); i++) out = (out * (n - i + 1)) / i
  return Math.round(out)
}

/** Error patterns of weight j on n symbols from an alphabet of q. */
export const patternsOfWeight = (n: number, j: number, q = 2): number =>
  binomial(n, j) * (q - 1) ** j

/** Patterns of weight at most e: the size of a ball of radius e. */
export function ballSize(n: number, e: number, q = 2): number {
  let total = 0
  for (let j = 0; j <= e; j++) total += patternsOfWeight(n, j, q)
  return total
}

/** The largest radius whose balls fit in q^(n-k) syndromes. */
export function packingRadius(n: number, k: number, q = 2): number {
  let e = 0
  while (e < n && ballSize(n, e + 1, q) <= q ** (n - k)) e++
  return e
}

/** The ball of radius e uses every syndrome. */
export const isPerfect = (n: number, k: number, e: number, q = 2): boolean =>
  ballSize(n, e, q) === q ** (n - k)

/** The probability of exactly j errors in n independent uses. */
export const probabilityOfErrors = (n: number, j: number, p: number): number =>
  binomial(n, j) * p ** j * (1 - p) ** (n - j)

/** The probability of more than e errors, summed from the tail. */
export function blockErrorProbability(n: number, e: number, p: number): number {
  let total = 0
  for (let j = e + 1; j <= n; j++) total += probabilityOfErrors(n, j, p)
  return total
}

/** Exact probability that the channel turns a code word into another one. */
export function undetectedProbability(code: BlockCode, p: number): number {
  return weightDistribution(code).reduce(
    (s, count, w) =>
      w === 0 ? s : s + count * p ** w * (1 - p) ** (code.n - w),
    0,
  )
}

/** Hamming code with r checks: the columns of H are all nonzero r-tuples. */
export function hammingParity(r: number): Bit[][] {
  return Array.from({ length: 2 ** r - 1 }, (_, i) => bitsOf(i + 1, r))
    .filter((c) => weight(c) > 1)
    .reverse()
}
