/** Where each of a run of lengths starts, laid end to end from `origin`. */
export function starts(
  lengths: readonly number[],
  origin: number,
  gap = 0,
): number[] {
  const out: number[] = []
  let at = origin
  for (const len of lengths) {
    out.push(at)
    at += len + gap
  }
  return out
}
