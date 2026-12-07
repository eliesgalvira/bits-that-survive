import katex from 'katex'

export function inlineTex(latex: string): string {
  return katex.renderToString(latex, {
    displayMode: false,
    throwOnError: false,
    strict: 'ignore',
  })
}

export function displayTex(latex: string): string {
  return katex.renderToString(latex, {
    displayMode: true,
    throwOnError: false,
    strict: 'ignore',
  })
}

export type Segment =
  | { readonly kind: 'text'; readonly content: string }
  | { readonly kind: 'math'; readonly content: string }

/** Splits prose on $…$; `\$` is a literal dollar. */
export function splitMath(text: string): Segment[] {
  const out: Segment[] = []
  let buffer = ''
  let inMath = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i] ?? ''
    if (ch === '\\' && text[i + 1] === '$') {
      buffer += '$'
      i++
    } else if (ch === '$') {
      if (buffer !== '')
        out.push({ kind: inMath ? 'math' : 'text', content: buffer })
      buffer = ''
      inMath = !inMath
    } else {
      buffer += ch
    }
  }
  if (buffer !== '')
    out.push({ kind: inMath ? 'math' : 'text', content: buffer })
  return out
}
