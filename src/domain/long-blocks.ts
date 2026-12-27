/** What happens to n independent bits, for block lengths into the thousands. */

/** log2 of n choose k for every k from 0 to n. */
export function log2Binomials(n: number): number[] {
  const out = [0]
  for (let k = 1; k <= n; k++) {
    out.push((out[k - 1] ?? 0) + Math.log2((n - k + 1) / k))
  }
  return out
}

/** p(j flips) for j = 0..n, computed in logs so that long blocks work. */
export function flipDistribution(n: number, p: number): number[] {
  return log2Binomials(n).map(
    (c, j) => 2 ** (c + j * Math.log2(p) + (n - j) * Math.log2(1 - p)),
  )
}

/** The smallest number of flips that holds with probability `level`. */
export function flipQuantile(n: number, p: number, level: number): number {
  let total = 0
  for (const [j, v] of flipDistribution(n, p).entries()) {
    total += v
    if (total >= level) return j
  }
  return n
}

/** log2 of the number of patterns with at most e flips. */
export function log2Ball(n: number, e: number): number {
  const logs = log2Binomials(n).slice(0, e + 1)
  const top = Math.max(...logs)
  return top + Math.log2(logs.reduce((s, v) => s + 2 ** (v - top), 0))
}

/** Bit error rate after majority voting over an odd number of copies. */
export function repetitionBitError(n: number, p: number): number {
  return flipDistribution(n, p)
    .slice((n + 1) / 2)
    .reduce((s, v) => s + v, 0)
}

/** Code words of each weight in the Hamming code of length n = 2^r - 1. */
export function hammingWeights(n: number): number[] {
  // Whole numbers throughout: the terms nearly cancel, and floats lose that.
  const a = [1n, 0n]
  let binomial = BigInt(n)
  for (let w = 2; w <= n; w++) {
    const rest = binomial - (a[w - 1] ?? 0n)
    a.push((rest - BigInt(n - w + 2) * (a[w - 2] ?? 0n)) / BigInt(w))
    binomial = (binomial * BigInt(n - w + 1)) / BigInt(w)
  }
  return a.map(Number)
}

/** Exact probability that noise turns a Hamming code word into another one. */
export function hammingUndetected(r: number, p: number): number {
  const n = 2 ** r - 1
  return hammingWeights(n).reduce(
    (s, count, w) => (w === 0 ? s : s + count * p ** w * (1 - p) ** (n - w)),
    0,
  )
}

/**
 * Exact bit error rate of a Hamming code used as a corrector. A pattern
 * decodes to the code word w at distance 0 or 1, and leaves its |w| errors.
 */
export function hammingBitError(r: number, p: number): number {
  const n = 2 ** r - 1
  const q = 1 - p
  return hammingWeights(n).reduce((s, count, w) => {
    if (w === 0) return s
    const landing =
      p ** w * q ** (n - w) +
      w * p ** (w - 1) * q ** (n - w + 1) +
      (w === n ? 0 : (n - w) * p ** (w + 1) * q ** (n - w - 1))
    return s + count * (w / n) * landing
  }, 0)
}
