/**
 * Rate 1/n convolutional codes. The register holds the last m input bits,
 * newest first, and state s reads them as a binary number: for m = 2 the
 * state 10 means the last bit was 1 and the one before it 0. A generator
 * lists its taps in the same order: the current bit, then the register.
 */
import {
  bitsOf,
  distance,
  dot,
  parseBits,
  weight,
  zeros,
  type Bit,
  type Bits,
} from '@/domain/gf2.ts'
import { degree, fromBits, polyGcd } from '@/domain/poly2.ts'

export type ConvolutionalCode = {
  /** Register cells. */
  readonly m: number
  readonly generators: readonly Bits[]
}

export const convolutional = (
  ...taps: readonly string[]
): ConvolutionalCode => ({
  m: (taps[0]?.length ?? 1) - 1,
  generators: taps.map(parseBits),
})

export const stateCount = (code: ConvolutionalCode) => 2 ** code.m
export const stateName = (code: ConvolutionalCode, s: number) =>
  s.toString(2).padStart(code.m, '0')

export type Transition = {
  readonly from: number
  readonly to: number
  readonly input: Bit
  readonly output: Bits
}

export function transition(
  code: ConvolutionalCode,
  from: number,
  input: Bit,
): Transition {
  const seen = [input, ...bitsOf(from, code.m)]
  return {
    from,
    to: (input << (code.m - 1)) | (from >> 1),
    input,
    output: code.generators.map((g) => dot(g, seen)),
  }
}

export const allTransitions = (code: ConvolutionalCode): Transition[] =>
  Array.from({ length: stateCount(code) }, (_, s) => [
    transition(code, s, 0),
    transition(code, s, 1),
  ]).flat()

/** The path of an input from state 0. `tail` appends m zeros. */
export function run(
  code: ConvolutionalCode,
  input: Bits,
  tail = true,
): Transition[] {
  const path: Transition[] = []
  let state = 0
  for (const b of tail ? [...input, ...zeros(code.m)] : input) {
    const t = transition(code, state, b)
    path.push(t)
    state = t.to
  }
  return path
}

export type ViterbiArrival = Transition & {
  /** Accumulated distance along this branch. */
  readonly metric: number
}

export type ViterbiNode = {
  /** Smallest accumulated distance, Infinity when unreachable. */
  readonly metric: number
  /** Arriving branches from reachable states, the survivor first. */
  readonly arrivals: readonly ViterbiArrival[]
}

export type ViterbiResult = {
  /** stages[t][state]; stages[0] is the start. */
  readonly stages: readonly (readonly ViterbiNode[])[]
  readonly path: readonly Transition[]
  readonly input: Bits
  readonly metric: number
}

/**
 * Hard-decision Viterbi from state 0. With `terminated` the path must end in
 * state 0; otherwise it ends at the best state. Ties keep the branch from the
 * lower-numbered state.
 */
export function viterbi(
  code: ConvolutionalCode,
  received: readonly Bits[],
  terminated = true,
): ViterbiResult {
  const states = stateCount(code)
  const edges = allTransitions(code)
  let last: ViterbiNode[] = Array.from({ length: states }, (_, s) => ({
    metric: s === 0 ? 0 : Infinity,
    arrivals: [],
  }))
  const stages = [last]
  for (const r of received) {
    const here = last
    last = Array.from({ length: states }, (_, s) => {
      const arrivals = edges
        .filter((e) => e.to === s && Number.isFinite(here[e.from]?.metric))
        .map((e) => ({
          ...e,
          metric: (here[e.from]?.metric ?? Infinity) + distance(e.output, r),
        }))
        .sort((a, b) => a.metric - b.metric || a.from - b.from)
      return { metric: arrivals[0]?.metric ?? Infinity, arrivals }
    })
    stages.push(last)
  }
  const metrics = last.map((n) => n.metric)
  let state = terminated ? 0 : metrics.indexOf(Math.min(...metrics))
  const metric = metrics[state] ?? Infinity
  const path: Transition[] = []
  for (let t = received.length; t > 0; t--) {
    const branch = stages[t]?.[state]?.arrivals[0]
    if (branch === undefined) break
    path.unshift(branch)
    state = branch.from
  }
  return { stages, path, input: path.map((e) => e.input), metric }
}

export type Detour = {
  readonly weight: number
  readonly input: Bits
  readonly path: readonly Transition[]
}

/**
 * Paths that leave state 0 once and return to it once, lightest first, up to
 * `limit`. The first weight is the free distance. The search is best-first on
 * output weight; a catastrophic code has loops of weight 0, so paths longer
 * than `longest` branches are dropped.
 */
export function detours(
  code: ConvolutionalCode,
  limit = 1,
  longest = 24,
): Detour[] {
  const first = transition(code, 0, 1)
  type Open = { weight: number; path: Transition[]; state: number }
  let open: Open[] = [
    { weight: weight(first.output), path: [first], state: first.to },
  ]
  const found: Detour[] = []
  while (open.length > 0 && found.length < limit) {
    open.sort((a, b) => a.weight - b.weight || a.path.length - b.path.length)
    const best = open.shift()
    if (best === undefined) break
    if (best.state === 0) {
      found.push({
        weight: best.weight,
        input: best.path.map((t) => t.input),
        path: best.path,
      })
      continue
    }
    if (best.path.length >= longest) continue
    const inputs: Bit[] = [0, 1]
    open = [
      ...open,
      ...inputs.map((b) => {
        const t = transition(code, best.state, b)
        return {
          weight: best.weight + weight(t.output),
          path: [...best.path, t],
          state: t.to,
        }
      }),
    ]
  }
  return found
}

export const freeDistance = (code: ConvolutionalCode): number =>
  detours(code)[0]?.weight ?? 0

/**
 * A code is catastrophic when its generator polynomials share a factor other
 * than a power of D: a few channel errors can then flip endless output bits.
 */
export function isCatastrophic(code: ConvolutionalCode): boolean {
  let common = code.generators.reduce(
    (g, taps) => polyGcd(g, fromBits(taps)),
    0n,
  )
  while (common > 0n && (common & 1n) === 0n) common >>= 1n
  return degree(common) > 0
}
