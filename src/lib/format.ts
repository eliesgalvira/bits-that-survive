/** `3.5e-8`, two significant digits, for probabilities on a wide range. */
export function sci(v: number, digits = 1): string {
  return v === 0 ? '0' : v.toExponential(digits)
}

/** The same number for KaTeX: `3.5\times10^{-8}`. */
export function sciTex(v: number, digits = 1): string {
  const [mantissa = '', exponent = ''] = v.toExponential(digits).split('e')
  return `${mantissa}\\times10^{${Number(exponent)}}`
}
