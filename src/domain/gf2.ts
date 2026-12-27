/** Bits, vectors and matrices over GF(2). Vectors are rows of 0s and 1s. */

export type Bit = 0 | 1
export type Bits = readonly Bit[]
export type BitMatrix = readonly Bits[]

export const bit = (n: number): Bit => (n % 2 === 0 ? 0 : 1)
export const flip = (b: Bit): Bit => (b === 0 ? 1 : 0)
export const parseBits = (text: string): Bit[] =>
  [...text].map((c) => (c === '1' ? 1 : 0))
export const showBits = (bits: Bits): string => bits.join('')
export const weight = (bits: Bits): number =>
  bits.reduce<number>((s, b) => s + b, 0)
export const zeros = (n: number): Bit[] => Array.from({ length: n }, () => 0)

export const xor = (a: Bits, b: Bits): Bit[] =>
  a.map((x, i) => (x === (b[i] ?? 0) ? 0 : 1))

export const distance = (a: Bits, b: Bits): number => weight(xor(a, b))

export const dot = (a: Bits, b: Bits): Bit =>
  bit(a.reduce<number>((s, x, i) => s + x * (b[i] ?? 0), 0))

/** The n-bit binary expansion of a number, most significant bit first. */
export const bitsOf = (value: number, n: number): Bit[] =>
  parseBits(value.toString(2).padStart(n, '0'))

export const transpose = (m: BitMatrix): Bit[][] =>
  Array.from({ length: m[0]?.length ?? 0 }, (_, j) => m.map((r) => r[j] ?? 0))

export const identity = (n: number): Bit[][] =>
  Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  )

/** x M: the sum of the rows of M that x selects. */
export function rowTimes(x: Bits, m: BitMatrix): Bit[] {
  let out = zeros(m[0]?.length ?? 0)
  m.forEach((row, i) => {
    if (x[i] === 1) out = xor(out, row)
  })
  return out
}

/** Reduced row echelon form without zero rows, and the pivot columns. */
export function rowReduce(m: BitMatrix): {
  readonly rows: BitMatrix
  readonly pivots: readonly number[]
} {
  let rows: Bit[][] = m.map((r) => [...r])
  const pivots: number[] = []
  const width = m[0]?.length ?? 0
  for (let c = 0; c < width && pivots.length < rows.length; c++) {
    const top = pivots.length
    const at = rows.findIndex((r, i) => i >= top && r[c] === 1)
    const pivot = rows[at]
    const old = rows[top]
    if (pivot === undefined || old === undefined) continue
    rows[at] = old
    rows[top] = pivot
    rows = rows.map((r, i) => (i !== top && r[c] === 1 ? xor(r, pivot) : r))
    pivots.push(c)
  }
  return { rows: rows.slice(0, pivots.length), pivots }
}
