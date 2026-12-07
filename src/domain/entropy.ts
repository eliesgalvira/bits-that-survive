/**
 * Entropy of discrete distributions and of joint tables p(x, y).
 *
 * A joint table has one row per value of X and one column per value of Y,
 * the way the exams print it. Every quantity here is computed from the cells;
 * nothing is stored precomputed.
 */

const EPS = 1e-12

/** Information of an outcome with probability p, in bits: log2(1/p). */
export function surprisal(p: number): number {
  if (!(p > 0 && p <= 1 + EPS)) {
    throw new RangeError(`surprisal needs 0 < p <= 1, got ${p}`)
  }
  return Math.log2(1 / p)
}

/** One cell's share of the entropy: p log2(1/p), zero for p = 0. */
export function entropyTerm(p: number): number {
  if (p < -EPS) throw new RangeError(`negative probability ${p}`)
  return p <= EPS ? 0 : p * Math.log2(1 / p)
}

export function sum(values: readonly number[]): number {
  return values.reduce((total, v) => total + v, 0)
}

/** H = sum of p log2(1/p) over a distribution that adds up to 1. */
export function entropy(dist: readonly number[]): number {
  const total = sum(dist)
  if (Math.abs(total - 1) > 1e-9) {
    throw new RangeError(`distribution sums to ${total}, not 1`)
  }
  return sum(dist.map(entropyTerm))
}

/** Binary entropy h(p) = H(p, 1 - p). */
export function binaryEntropy(p: number): number {
  return entropyTerm(p) + entropyTerm(1 - p)
}

/** Rows are values of X, columns values of Y, cells p(x, y). */
export type JointTable = readonly (readonly number[])[]

export function rowSums(table: JointTable): number[] {
  return table.map(sum)
}

export function columnSums(table: JointTable): number[] {
  const width = table[0]?.length ?? 0
  return Array.from({ length: width }, (_, j) =>
    sum(table.map((row) => row[j] ?? 0)),
  )
}

/**
 * The conditional zoom: stretch row x back to total 1 by dividing every cell
 * by the row sum p(x), which gives p(y | x). A row with p(x) = 0 has no
 * conditional distribution and comes back empty.
 */
export function zoomRow(row: readonly number[]): number[] {
  const px = sum(row)
  return px <= EPS ? [] : row.map((cell) => cell / px)
}

export function transpose(table: JointTable): number[][] {
  const width = table[0]?.length ?? 0
  return Array.from({ length: width }, (_, j) =>
    table.map((row) => row[j] ?? 0),
  )
}

export type JointAnalysis = {
  /** p(x), the row sums. */
  readonly px: readonly number[]
  /** p(y), the column sums. */
  readonly py: readonly number[]
  /** p(y | x) for each row, the zoomed rows. */
  readonly yGivenX: readonly (readonly number[])[]
  /** H(Y | X = x) for each row. */
  readonly rowEntropies: readonly number[]
  /** H(X | Y = y) for each column. */
  readonly columnEntropies: readonly number[]
  readonly hX: number
  readonly hY: number
  readonly hXY: number
  /** H(Y | X), the rows' entropies averaged with weights p(x). */
  readonly hYgX: number
  /** H(X | Y), the columns' entropies averaged with weights p(y). */
  readonly hXgY: number
  /** I(X; Y) = H(Y) - H(Y | X). */
  readonly mutualInformation: number
}

export function validateJoint(table: JointTable): void {
  const width = table[0]?.length ?? 0
  if (table.length === 0 || width === 0) throw new RangeError('empty table')
  for (const row of table) {
    if (row.length !== width) throw new RangeError('ragged table')
    for (const cell of row) {
      if (!(cell >= -EPS)) throw new RangeError(`bad cell ${cell}`)
    }
  }
  const total = sum(table.map(sum))
  if (Math.abs(total - 1) > 1e-9) {
    throw new RangeError(`table sums to ${total}, not 1`)
  }
}

export function analyzeJoint(table: JointTable): JointAnalysis {
  validateJoint(table)
  const px = rowSums(table)
  const py = columnSums(table)
  const yGivenX = table.map(zoomRow)
  const rowEntropies = yGivenX.map((row) => sum(row.map(entropyTerm)))
  const columnEntropies = transpose(table).map((col) =>
    sum(zoomRow(col).map(entropyTerm)),
  )
  const hX = entropy(px)
  const hY = entropy(py)
  const hXY = sum(table.flat().map(entropyTerm))
  const hYgX = sum(px.map((p, i) => p * (rowEntropies[i] ?? 0)))
  const hXgY = sum(py.map((p, j) => p * (columnEntropies[j] ?? 0)))
  return {
    px,
    py,
    yGivenX,
    rowEntropies,
    columnEntropies,
    hX,
    hY,
    hXY,
    hYgX,
    hXgY,
    mutualInformation: Math.max(0, hY - hYgX),
  }
}

/** One cell of the chain-rule picture: a column split in two. */
export type SplitColumn = {
  readonly row: number
  readonly col: number
  /** Width of the column, p(x, y). */
  readonly width: number
  /** Bottom piece, log2(1/p(x)): which row you are in. */
  readonly bottom: number
  /** Top piece, log2(1/p(y | x)): where you are inside that row. */
  readonly top: number
}

/**
 * Each nonzero cell (x, y) as a column of width p(x, y) and height
 * log2(1/p(x, y)) = log2(1/p(x)) + log2(1/p(y | x)). The bottom pieces add up
 * to H(X) and the top pieces to H(Y | X); `by: 'col'` splits by Y first.
 */
export function splitColumns(
  table: JointTable,
  by: 'row' | 'col' = 'row',
): SplitColumn[] {
  validateJoint(table)
  const px = rowSums(table)
  const py = columnSums(table)
  const out: SplitColumn[] = []
  table.forEach((row, i) =>
    row.forEach((cell, j) => {
      if (cell <= EPS) return
      const first = by === 'row' ? (px[i] ?? 0) : (py[j] ?? 0)
      out.push({
        row: i,
        col: j,
        width: cell,
        bottom: surprisal(first),
        top: surprisal(cell / first),
      })
    }),
  )
  return out
}

/** True when every row with weight has the same p(y | x), so I(X; Y) = 0. */
export function hasEqualRows(table: JointTable, tol = 1e-9): boolean {
  const rows = table.map(zoomRow).filter((r) => r.length > 0)
  const first = rows[0]
  if (first === undefined) return true
  return rows.every((r) =>
    r.every((v, j) => Math.abs(v - (first[j] ?? 0)) <= tol),
  )
}

/** Joint table from a row distribution p(x) and rows p(y | x). */
export function jointFromRows(
  px: readonly number[],
  rows: readonly (readonly number[])[],
): number[][] {
  return rows.map((row, i) => row.map((p) => p * (px[i] ?? 0)))
}
