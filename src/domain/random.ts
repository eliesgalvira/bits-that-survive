/** Seeded random choices, so a practice paper can be opened again by number. */

export type Rng = {
  /** A real number in [0, 1). */
  readonly next: () => number
  /** A whole number from low to high, both included. */
  readonly int: (low: number, high: number) => number
  readonly chance: (p: number) => boolean
  readonly pick: <T>(items: readonly [T, ...T[]]) => T
  readonly shuffle: <T>(items: readonly T[]) => T[]
}

/** Mulberry32: 32 bits of state, good enough to vary exercises. */
export function seeded(seed: number): Rng {
  let state = seed >>> 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
  const int = (low: number, high: number) =>
    low + Math.floor(next() * (high - low + 1))
  return {
    next,
    int,
    chance: (p) => next() < p,
    pick: (items) => items[int(0, items.length - 1)] ?? items[0],
    shuffle: (items) => {
      const pool = [...items]
      const out: (typeof pool)[number][] = []
      while (pool.length > 0)
        out.push(...pool.splice(int(0, pool.length - 1), 1))
      return out
    },
  }
}
