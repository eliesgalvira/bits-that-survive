/**
 * Codes as sets of words over the alphabet 0..D-1, each word a string of
 * digits: Kraft sums, the prefix condition, unique decodability and the
 * canonical code for a list of lengths.
 */

/** Sum of D^-l over the lengths, as an exact fraction over D^max. */
export function kraft(
  lengths: readonly number[],
  arity: number,
): { readonly num: number; readonly den: number; readonly value: number } {
  const longest = Math.max(0, ...lengths)
  const den = arity ** longest
  const num = lengths.reduce((s, l) => s + arity ** (longest - l), 0)
  return { num, den, value: num / den }
}

/** The first pair where one word begins another, or null when there is none. */
export function prefixConflict(
  words: readonly string[],
): readonly [string, string] | null {
  for (const [i, a] of words.entries()) {
    for (const [j, b] of words.entries()) {
      if (i !== j && b.startsWith(a)) return [a, b]
    }
  }
  return null
}

/**
 * The canonical instantaneous code for these lengths, in the order given, or
 * null when the Kraft sum is above 1. Shorter words take the leftmost free
 * nodes of the tree.
 */
export function canonicalCode(
  lengths: readonly number[],
  arity: number,
): string[] | null {
  if (kraft(lengths, arity).num > kraft(lengths, arity).den) return null
  const order = lengths.map((l, i) => ({ l, i })).sort((a, b) => a.l - b.l)
  const words: string[] = lengths.map(() => '')
  let next = 0
  let depth = order[0]?.l ?? 0
  for (const { l, i } of order) {
    next *= arity ** (l - depth)
    depth = l
    words[i] = next.toString(arity).padStart(l, '0')
    next++
  }
  return words
}

/**
 * Two different ways to split the same string into code words, or null when
 * the code is uniquely decodable. This is the Sardinas-Patterson test run as
 * a shortest-path search over dangling suffixes, so the witness is a shortest
 * ambiguous string.
 */
export function ambiguity(words: readonly string[]): {
  readonly text: string
  readonly parses: readonly [readonly string[], readonly string[]]
} | null {
  type State = {
    /** What the longer parse has that the shorter one lacks. */
    readonly rest: string
    readonly ahead: readonly string[]
    readonly behind: readonly string[]
    readonly text: string
  }
  const code = [...words]
  if (new Set(code).size < code.length) {
    const twice = code.find((w, i) => code.indexOf(w) !== i) ?? ''
    return { text: twice, parses: [[twice], [twice]] }
  }
  let frontier: State[] = []
  for (const a of code) {
    for (const b of code) {
      if (a !== b && b.startsWith(a)) {
        frontier.push({
          rest: b.slice(a.length),
          ahead: [b],
          behind: [a],
          text: b,
        })
      }
    }
  }
  const seen = new Set<string>()
  while (frontier.length > 0) {
    frontier.sort((a, b) => a.text.length - b.text.length)
    const state = frontier.shift()
    if (state === undefined || seen.has(state.rest)) continue
    seen.add(state.rest)
    if (code.includes(state.rest)) {
      return {
        text: state.text,
        parses: [state.ahead, [...state.behind, state.rest]],
      }
    }
    const grown: State[] = []
    for (const w of code) {
      if (w.startsWith(state.rest)) {
        const extra = w.slice(state.rest.length)
        grown.push({
          rest: extra,
          ahead: [...state.behind, w],
          behind: state.ahead,
          text: state.text + extra,
        })
      } else if (state.rest.startsWith(w)) {
        grown.push({
          rest: state.rest.slice(w.length),
          ahead: state.ahead,
          behind: [...state.behind, w],
          text: state.text,
        })
      }
    }
    frontier = [...frontier, ...grown]
  }
  return null
}

/** The first shortest word with no code word above or below it in the tree. */
export function shortestFree(
  words: readonly string[],
  arity: number,
): string | null {
  const longest = Math.max(1, ...words.map((w) => w.length))
  for (let length = 1; length <= longest; length++) {
    for (let i = 0; i < arity ** length; i++) {
      const word = i.toString(arity).padStart(length, '0')
      if (!words.some((w) => w.startsWith(word) || word.startsWith(w))) {
        return word
      }
    }
  }
  return null
}

/**
 * The sets of the Sardinas-Patterson test. The first holds what is left of a
 * word after another one that begins it. Each later set compares the previous
 * one with the code in the same way. The list ends at a set that holds a code
 * word, at an empty set, or at the first set that repeats an earlier one.
 */
export function suffixSets(words: readonly string[]): string[][] {
  const tails = (a: readonly string[], b: readonly string[]) =>
    a.flatMap((x) =>
      b.flatMap((y) => (x !== y && y.startsWith(x) ? [y.slice(x.length)] : [])),
    )
  const tidy = (set: readonly string[]) =>
    [...new Set(set)].sort((a, b) => a.length - b.length || (a < b ? -1 : 1))
  const out = [tidy(tails(words, words))]
  for (;;) {
    const last = out.at(-1) ?? []
    const repeats = out.slice(0, -1).some((s) => s.join() === last.join())
    if (last.length === 0 || repeats || last.some((w) => words.includes(w))) {
      return out
    }
    out.push(tidy([...tails(words, last), ...tails(last, words)]))
  }
}

export type CodeKind = 'instantaneous' | 'unique' | 'ambiguous'

export function classify(words: readonly string[]): CodeKind {
  if (prefixConflict(words) === null) return 'instantaneous'
  return ambiguity(words) === null ? 'unique' : 'ambiguous'
}
