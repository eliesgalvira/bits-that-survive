/**
 * Markov sources: P[s][t] = p(next = t | now = s). The entropy of the source
 * is the average of the rows' entropies weighted by the stationary
 * distribution, H = sum over s of pi(s) H(row s).
 */
import { entropyTerm, sum } from '@/domain/entropy.ts'
import { validateChannel } from '@/domain/channel.ts'

/**
 * The stationary distribution pi with pi P = pi, solved exactly by Gaussian
 * elimination on (P^T - I) pi = 0 with one equation replaced by sum pi = 1.
 * Assumes a single closed class, as every course example has.
 */
export function stationary(p: readonly (readonly number[])[]): number[] {
  validateChannel(p)
  const n = p.length
  // Row t of the system: sum over s of pi(s) (P[s][t] - [s = t]) = 0.
  const a: number[][] = Array.from({ length: n }, (_, t) =>
    Array.from({ length: n }, (_, s) => (p[s]?.[t] ?? 0) - (s === t ? 1 : 0)),
  )
  const b: number[] = Array.from({ length: n }, () => 0)
  a[n - 1] = Array.from({ length: n }, () => 1)
  b[n - 1] = 1
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(a[r]?.[col] ?? 0) > Math.abs(a[pivot]?.[col] ?? 0)) pivot = r
    }
    ;[a[col], a[pivot]] = [a[pivot] ?? [], a[col] ?? []]
    ;[b[col], b[pivot]] = [b[pivot] ?? 0, b[col] ?? 0]
    const pr = a[col] ?? []
    const pv = pr[col] ?? 0
    if (Math.abs(pv) < 1e-14)
      throw new RangeError('no unique stationary distribution')
    for (let r = 0; r < n; r++) {
      if (r === col) continue
      const row = a[r] ?? []
      const f = (row[col] ?? 0) / pv
      if (f === 0) continue
      for (let c = col; c < n; c++) row[c] = (row[c] ?? 0) - f * (pr[c] ?? 0)
      b[r] = (b[r] ?? 0) - f * (b[col] ?? 0)
    }
  }
  return a.map((row, i) => (b[i] ?? 0) / (row[i] ?? 1))
}

export function rowEntropies(p: readonly (readonly number[])[]): number[] {
  return p.map((row) => sum(row.map(entropyTerm)))
}

/** H = sum of pi(s) H(row s), in bits per symbol. */
export function markovEntropy(p: readonly (readonly number[])[]): number {
  const pi = stationary(p)
  const h = rowEntropies(p)
  return sum(pi.map((w, s) => w * (h[s] ?? 0)))
}

/**
 * How much the current symbol says about the next one, once the source has
 * settled: I(now; next) = H(pi) - H. Zero exactly when every row is pi, a
 * source without memory.
 */
export function markovMemory(p: readonly (readonly number[])[]): number {
  const pi = stationary(p)
  return Math.max(0, sum(pi.map(entropyTerm)) - markovEntropy(p))
}
