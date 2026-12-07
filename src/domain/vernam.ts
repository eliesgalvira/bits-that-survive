/**
 * Vernam over Z_n: the cryptogram is C = (M + K) mod n. Row m of the table
 * p(c | m) is the key's distribution shifted by m, so the rows are all equal
 * exactly when the key is uniform over Z_n.
 */
import { jointFromRows, sum } from '@/domain/entropy.ts'

export type Weighted = {
  readonly values: readonly number[]
  readonly probs: readonly number[]
}

function check(w: Weighted, name: string): void {
  if (w.values.length !== w.probs.length) {
    throw new RangeError(`${name}: values and probabilities differ in length`)
  }
  if (Math.abs(sum(w.probs) - 1) > 1e-9) {
    throw new RangeError(`${name}: probabilities sum to ${sum(w.probs)}`)
  }
}

export function mod(a: number, n: number): number {
  return ((a % n) + n) % n
}

/** Rows p(c | m), one per message value, over the residues 0 … n − 1. */
export function vernamRows(
  n: number,
  message: Weighted,
  key: Weighted,
): number[][] {
  check(message, 'message')
  check(key, 'key')
  return message.values.map((m) => {
    const row = Array.from({ length: n }, () => 0)
    key.values.forEach((k, i) => {
      const c = mod(m + k, n)
      row[c] = (row[c] ?? 0) + (key.probs[i] ?? 0)
    })
    return row
  })
}

/** Joint table p(m, c), rows are messages and columns residues of C. */
export function vernamJoint(
  n: number,
  message: Weighted,
  key: Weighted,
): number[][] {
  return jointFromRows(message.probs, vernamRows(n, message, key))
}
