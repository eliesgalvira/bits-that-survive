/** Huffman codes over any alphabet size, and what their lengths cost. */
import { entropy, sum } from '@/domain/entropy.ts'

/** A symbol or a merged group. Leaves have no children; fillers have p = 0. */
export type HuffmanNode = {
  readonly id: number
  readonly p: number
  /** Index of the source symbol, or null for a merged group or a filler. */
  readonly symbol: number | null
  readonly children: readonly HuffmanNode[]
}

export type HuffmanCode = {
  /** One entry per round: the nodes joined and the node they make. */
  readonly merges: readonly {
    readonly parts: readonly HuffmanNode[]
    readonly made: HuffmanNode
  }[]
  readonly root: HuffmanNode
  /** Zero-probability symbols added so that every round joins `arity` nodes. */
  readonly fillers: number
  readonly words: readonly string[]
  readonly lengths: readonly number[]
}

/** Symbols to add so that n + fillers = 1 modulo (arity - 1). */
export function fillersNeeded(n: number, arity: number): number {
  if (arity === 2) return 0
  return (arity - 1 - ((n - 1) % (arity - 1))) % (arity - 1)
}

/**
 * Joins the `arity` least likely nodes until one is left. Among equal
 * probabilities the node made earliest goes first, which keeps the lengths
 * close together. In each group the likelier branch gets the lower digit.
 */
export function huffman(probs: readonly number[], arity = 2): HuffmanCode {
  if (probs.length < 2) throw new RangeError('Huffman needs two symbols')
  const fillers = fillersNeeded(probs.length, arity)
  let id = 0
  let live: HuffmanNode[] = [
    ...probs.map((p, symbol) => ({ id: id++, p, symbol, children: [] })),
    ...Array.from({ length: fillers }, () => ({
      id: id++,
      p: 0,
      symbol: null,
      children: [],
    })),
  ]
  const merges: { parts: HuffmanNode[]; made: HuffmanNode }[] = []
  const lighter = (a: HuffmanNode, b: HuffmanNode) =>
    Math.abs(a.p - b.p) < 1e-12 ? a.id - b.id : a.p - b.p
  while (live.length > 1) {
    live.sort(lighter)
    const parts = live.slice(0, arity).reverse()
    const made: HuffmanNode = {
      id: id++,
      p: sum(parts.map((n) => n.p)),
      symbol: null,
      children: parts,
    }
    merges.push({ parts, made })
    live = [...live.slice(arity), made]
  }
  const root = live[0]
  if (root === undefined) throw new Error('Huffman left no root')
  const words: string[] = probs.map(() => '')
  const walk = (node: HuffmanNode, word: string) => {
    if (node.symbol !== null) words[node.symbol] = word
    node.children.forEach((c, digit) => walk(c, word + String(digit)))
  }
  walk(root, '')
  return { merges, root, fillers, words, lengths: words.map((w) => w.length) }
}

export function averageLength(
  probs: readonly number[],
  lengths: readonly number[],
): number {
  return sum(probs.map((p, i) => p * (lengths[i] ?? 0)))
}

/** H / (L log2 D): the share of each code digit that carries information. */
export function efficiency(
  probs: readonly number[],
  lengths: readonly number[],
  arity = 2,
): number {
  return entropy(probs) / (averageLength(probs, lengths) * Math.log2(arity))
}

/** Shannon's choice, the first whole number at or above log_D(1/p). */
export function shannonLengths(probs: readonly number[], arity = 2): number[] {
  return probs.map((p) => Math.ceil(Math.log2(1 / p) / Math.log2(arity) - 1e-9))
}

/** Probabilities of the blocks of n symbols of a memoryless source. */
export function extension(probs: readonly number[], n: number): number[] {
  let blocks = [1]
  for (let i = 0; i < n; i++) {
    blocks = blocks.flatMap((b) => probs.map((p) => b * p))
  }
  return blocks
}
