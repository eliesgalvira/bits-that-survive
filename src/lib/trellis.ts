/** Pixel positions of the states of a trellis, shared by its figures. */
export type TrellisGeometry = {
  readonly x: (t: number) => number
  readonly y: (state: number) => number
  readonly dx: number
  readonly bottom: number
}

/**
 * Rows go 00, 10, 01, 11 from the top: states with an older 1 sit lower, so
 * a path that returns to zero climbs back one row at a time.
 */
export function trellisGeometry(
  m: number,
  stages: number,
  width: number,
  { left = 44, right = 20, top = 24, gap = 62 } = {},
): TrellisGeometry {
  const dx = (width - left - right) / stages
  const row = (s: number) => {
    let out = 0
    for (let i = 0; i < m; i++) out |= ((s >> i) & 1) << (m - 1 - i)
    return out
  }
  return {
    x: (t) => left + t * dx,
    y: (s) => top + row(s) * gap,
    dx,
    bottom: top + (2 ** m - 1) * gap,
  }
}
