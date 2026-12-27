/** LZ77 and LZ78, with the pointer conventions the course prints. */

export type Lz77Token = {
  /** How far back the copy starts, 0 when nothing matches. */
  readonly offset: number
  readonly length: number
  readonly next: string
  /** Where in the text this token starts. */
  readonly at: number
}

/**
 * Longest match first, and the nearest one when several tie. A copy may run
 * into the symbols it is writing, and one symbol is always left for `next`.
 * `window` limits how far back a copy may start.
 */
export function lz77Encode(
  text: string,
  { window = Infinity, from = 0 } = {},
): Lz77Token[] {
  const tokens: Lz77Token[] = []
  let at = from
  while (at < text.length) {
    let best = { offset: 0, length: 0 }
    const limit = text.length - at - 1
    for (let offset = 1; offset <= Math.min(at, window); offset++) {
      let length = 0
      while (
        length < limit &&
        text[at + length] === text[at + length - offset]
      ) {
        length++
      }
      if (length > best.length) best = { offset, length }
    }
    tokens.push({ ...best, next: text[at + best.length] ?? '', at })
    at += best.length + 1
  }
  return tokens
}

export function lz77Decode(
  tokens: readonly Pick<Lz77Token, 'offset' | 'length' | 'next'>[],
): string {
  let out = ''
  for (const { offset, length, next } of tokens) {
    for (let i = 0; i < length; i++) out += out[out.length - offset] ?? ''
    out += next
  }
  return out
}

export type Lz78Token = {
  /** Dictionary entry to copy, 0 for the empty phrase. */
  readonly index: number
  readonly next: string
  readonly at: number
  /** The phrase this token spells, stored as entry `entry` when it is new. */
  readonly phrase: string
  readonly entry: number
  /** False only for a last token that spells a phrase already stored. */
  readonly fresh: boolean
}

export function lz78Encode(text: string): Lz78Token[] {
  const dictionary = new Map<string, number>([['', 0]])
  const tokens: Lz78Token[] = []
  let at = 0
  while (at < text.length) {
    let known = ''
    // The last symbol always travels as `next`, even when the phrase is old.
    while (
      at + known.length < text.length - 1 &&
      dictionary.has(known + (text[at + known.length] ?? ''))
    ) {
      known += text[at + known.length] ?? ''
    }
    const next = text[at + known.length] ?? ''
    const phrase = known + next
    const fresh = !dictionary.has(phrase)
    const entry = dictionary.get(phrase) ?? dictionary.size
    dictionary.set(phrase, entry)
    tokens.push({
      index: dictionary.get(known) ?? 0,
      next,
      at,
      phrase,
      entry,
      fresh,
    })
    at += phrase.length
  }
  return tokens
}

export function lz78Decode(
  tokens: readonly Pick<Lz78Token, 'index' | 'next'>[],
): string {
  const phrases = ['']
  let out = ''
  for (const { index, next } of tokens) {
    const phrase = (phrases[index] ?? '') + next
    phrases.push(phrase)
    out += phrase
  }
  return out
}

export const formatLz77 = (tokens: readonly Lz77Token[]) =>
  tokens.map((t) => `(${t.offset},${t.length})${t.next}`).join(' ')

export const formatLz78 = (tokens: readonly Lz78Token[]) =>
  tokens.map((t) => `(${t.index},${t.next})`).join(' ')
