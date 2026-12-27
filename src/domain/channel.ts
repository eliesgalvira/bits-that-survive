/**
 * Discrete memoryless channels. W[x][y] = p(received y | sent x); every row
 * adds up to 1. Capacity comes from the Blahut-Arimoto iteration.
 */
import { entropyTerm, sum } from '@/domain/entropy.ts'

export type ChannelMatrix = readonly (readonly number[])[]

export function validateChannel(w: ChannelMatrix): void {
  const width = w[0]?.length ?? 0
  if (w.length === 0 || width === 0) throw new RangeError('empty channel')
  for (const row of w) {
    if (row.length !== width) throw new RangeError('ragged channel')
    if (row.some((p) => !(p >= 0))) throw new RangeError('negative entry')
    if (Math.abs(sum(row) - 1) > 1e-9) {
      throw new RangeError(`channel row sums to ${sum(row)}, not 1`)
    }
  }
}

/** p(y) = sum over x of p(x) W[x][y]. */
export function outputDistribution(
  px: readonly number[],
  w: ChannelMatrix,
): number[] {
  const width = w[0]?.length ?? 0
  return Array.from({ length: width }, (_, y) =>
    sum(w.map((row, x) => (px[x] ?? 0) * (row[y] ?? 0))),
  )
}

/** I(X; Y) = H(Y) - H(Y | X) for input distribution p(x). */
export function channelInformation(
  px: readonly number[],
  w: ChannelMatrix,
): number {
  const hY = sum(outputDistribution(px, w).map(entropyTerm))
  const hYgX = sum(w.map((row, x) => (px[x] ?? 0) * sum(row.map(entropyTerm))))
  return Math.max(0, hY - hYgX)
}

export type CapacityResult = {
  /** C = max over p(x) of I(X; Y), in bits per channel use. */
  readonly capacity: number
  /** An input distribution that reaches it. */
  readonly input: readonly number[]
  readonly iterations: number
  /** Upper minus lower bound at the last iteration. */
  readonly gap: number
}

/**
 * Blahut-Arimoto. Each round reweights p(x) by 2^D(x), where D(x) is the
 * divergence between row x and the current output distribution. The bounds
 * sum p(x) D(x) <= C <= max D(x) close in on C; iteration stops when they are
 * within `tol` bits.
 */
export function blahutArimoto(
  w: ChannelMatrix,
  { tol = 1e-9, maxIterations = 10_000 } = {},
): CapacityResult {
  validateChannel(w)
  const n = w.length
  let px = Array.from({ length: n }, () => 1 / n)
  let lower = 0
  let upper = Infinity
  let iterations = 0
  while (iterations < maxIterations) {
    iterations++
    const py = outputDistribution(px, w)
    const d = w.map((row) =>
      sum(
        row.map((p, y) => {
          const q = py[y] ?? 0
          return p > 0 && q > 0 ? p * Math.log2(p / q) : 0
        }),
      ),
    )
    const weights = px.map((p, x) => p * 2 ** (d[x] ?? 0))
    const total = sum(weights)
    lower = Math.log2(total)
    upper = Math.max(...d)
    px = weights.map((v) => v / total)
    if (upper - lower < tol) break
  }
  return {
    capacity: channelInformation(px, w),
    input: px,
    iterations,
    gap: upper - lower,
  }
}

/** Binary symmetric channel: each bit flips with probability p. */
export const bsc = (p: number): ChannelMatrix => [
  [1 - p, p],
  [p, 1 - p],
]

/** Binary erasure channel: outputs 0, erased, 1. */
export const bec = (e: number): ChannelMatrix => [
  [1 - e, e, 0],
  [0, e, 1 - e],
]

/** The matrix of two channels used one after the other. */
export const inSeries = (a: ChannelMatrix, b: ChannelMatrix): number[][] =>
  a.map((row) => outputDistribution(row, b))

/** Every input is kept with probability 1 - p and spread evenly otherwise. */
export const symmetric = (size: number, p: number): ChannelMatrix =>
  Array.from({ length: size }, (_, x) =>
    Array.from({ length: size }, (_, y) => (x === y ? 1 - p : p / (size - 1))),
  )
