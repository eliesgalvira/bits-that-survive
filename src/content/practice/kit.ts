import type { Rng } from '@/domain/random.ts'
import { translator, type Locale } from '@/lib/locale-context.ts'

export type Topic = 'entropy' | 'source' | 'channel' | 'codes' | 'crypto'

export const TOPICS: Record<
  Topic,
  { label: string; labelEs: string; path: string }
> = {
  entropy: { label: 'Entropy', labelEs: 'Entropía', path: '/entropy' },
  source: {
    label: 'Source coding',
    labelEs: 'Codificación de fuente',
    path: '/source-coding',
  },
  channel: {
    label: 'Channel capacity',
    labelEs: 'Capacidad de canal',
    path: '/channels',
  },
  codes: {
    label: 'Channel coding',
    labelEs: 'Codificación de canal',
    path: '/block-codes',
  },
  crypto: {
    label: 'Cryptography',
    labelEs: 'Criptografía',
    path: '/cryptography',
  },
}

export type Question = {
  readonly kind: 'truth' | 'choice'
  /** In Spanish, with $…$ math. */
  readonly statement: string
  readonly options: readonly string[]
  readonly answer: number
  /** Explanation in the active locale, with $…$ math. */
  readonly why: string
  /** The lesson that explains it, when it is not the first of its topic. */
  readonly path?: string
}

export type Template = {
  readonly id: string
  readonly topic: Topic
  readonly kind: Question['kind']
  readonly make: (rng: Rng, locale?: Locale) => Question
}

export const NONE = 'Ninguna de las otras respuestas es cierta'

/** A statement that is always true or always false. */
export const fact = (
  id: string,
  topic: Topic,
  statement: string,
  truth: boolean,
  why: readonly [es: string, en: string],
  path?: string,
): Template => ({
  id,
  topic,
  kind: 'truth',
  make: (_rng, locale = 'es') =>
    judge(statement, truth, locale === 'es' ? why[0] : why[1], path),
})

/** A true or false question whose verdict was computed. */
export const judge = (
  statement: string,
  truth: boolean,
  why: string,
  path?: string,
): Question => ({
  kind: 'truth',
  statement,
  options: ['Verdadero', 'Falso'],
  answer: truth ? 0 : 1,
  why,
  ...(path === undefined ? {} : { path }),
})

/**
 * Four options in any order, one of them "none of the others". One time in
 * five the right value is left out, so that option has to be taken seriously.
 */
export function choose(
  rng: Rng,
  locale: Locale,
  q: {
    readonly statement: string
    readonly right: string
    /** Results of typical mistakes, most typical first. */
    readonly wrong: readonly string[]
    readonly why: string
    readonly path?: string
  },
): Question {
  const wrong = [...new Set(q.wrong)].filter((w) => w !== q.right)
  const hidden = wrong.length >= 3 && rng.chance(0.2)
  const options = rng.shuffle([
    ...(hidden ? wrong.slice(0, 3) : [q.right, ...wrong.slice(0, 2)]),
    NONE,
  ])
  const missing = translator(locale)(
    'Ese valor no está entre las opciones.',
    'That value is not among the options.',
  )
  return {
    kind: 'choice',
    statement: q.statement,
    options,
    answer: options.indexOf(hidden ? NONE : q.right),
    why: hidden ? `${q.why} ${missing}` : q.why,
    ...(q.path === undefined ? {} : { path: q.path }),
  }
}

/** A decimal as the statements print it, with a comma, for KaTeX. */
export const comma = (v: number, digits: number) =>
  v.toFixed(digits).replace('.', '{,}')

/** The same without trailing zeros, for given data. */
export const short = (v: number) =>
  String(Number(v.toFixed(6))).replace('.', '{,}')

/** `3{,}5\cdot10^{-8}` */
export function power(v: number): string {
  const [mantissa = '', exponent = ''] = v.toExponential(1).split('e')
  return `${mantissa.replace('.', '{,}')}\\cdot10^{${Number(exponent)}}`
}

export const m = (tex: string) => `$${tex}$`

export const matrixTex = (rows: readonly (readonly (number | string)[])[]) =>
  `\\begin{pmatrix}${rows.map((r) => r.join('&')).join('\\\\')}\\end{pmatrix}`
