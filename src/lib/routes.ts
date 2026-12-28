import type { Locale } from '@/lib/locale-context.ts'

export type SiteRoute = {
  readonly path: string
  readonly label: string
  /** Shorter name for the header, where every lesson shares one line. */
  readonly short?: string
  /** One line for the home index. */
  readonly summary: string
}

const ES_ROUTES: readonly SiteRoute[] = [
  {
    path: '/entropy',
    label: 'Entropía',
    summary: 'Tablas conjuntas, entropías de fila y regla de la cadena',
  },
  {
    path: '/cryptography',
    label: 'Criptografía',
    summary: 'Potencias modulares, teorema chino del resto y claves RSA',
  },
  {
    path: '/source-coding',
    label: 'Codificación de fuente',
    short: 'Fuente',
    summary:
      'Desigualdad de Kraft, árboles de Huffman, codificación aritmética y Lempel-Ziv',
  },
  {
    path: '/channels',
    label: 'Capacidad de canal',
    short: 'Canales',
    summary: 'Información mutua, canales simétricos y teorema de Shannon',
  },
  {
    path: '/block-codes',
    label: 'Códigos de bloque',
    short: 'Bloques',
    summary:
      'Distancia de Hamming, matrices generadora y de control de paridad, síndromes',
  },
  {
    path: '/cyclic-codes',
    label: 'Códigos cíclicos',
    short: 'Cíclicos',
    summary:
      'División de polinomios, detección de errores y ciclos de registros LFSR',
  },
  {
    path: '/convolutional-codes',
    label: 'Códigos convolucionales',
    short: 'Convolucionales',
    summary:
      'Diagramas de estados, decodificación de Viterbi en trellis y distancia libre',
  },
  {
    path: '/practice',
    label: 'Examen de práctica',
    short: 'Práctica',
    summary:
      '24 preguntas aleatorias con la puntuación y penalización del examen',
  },
]

const EN_ROUTES: readonly SiteRoute[] = [
  {
    path: '/entropy',
    label: 'Entropy',
    summary: 'Joint tables, row entropies, and the chain rule',
  },
  {
    path: '/cryptography',
    label: 'Cryptography',
    summary: 'Modular powers, Chinese remainder theorem, and RSA keys',
  },
  {
    path: '/source-coding',
    label: 'Source coding',
    summary:
      "Kraft's inequality, Huffman trees, arithmetic coding, and Lempel-Ziv",
  },
  {
    path: '/channels',
    label: 'Channel capacity',
    short: 'Channels',
    summary: "Mutual information, symmetric channels, and Shannon's theorem",
  },
  {
    path: '/block-codes',
    label: 'Block codes',
    summary: 'Hamming distance, generator and parity-check matrices, syndromes',
  },
  {
    path: '/cyclic-codes',
    label: 'Cyclic codes',
    summary: 'Polynomial division, error detection, and LFSR state cycles',
  },
  {
    path: '/convolutional-codes',
    label: 'Convolutional codes',
    short: 'Convolutional',
    summary: 'State diagrams, Viterbi decoding on a trellis, and free distance',
  },
  {
    path: '/practice',
    label: 'Practice paper',
    short: 'Practice',
    summary: '24 randomized questions with exam scoring and penalties',
  },
]

export function lessonRoutesFor(locale: Locale): readonly SiteRoute[] {
  return locale === 'es' ? ES_ROUTES : EN_ROUTES
}

export const lessonRoutes: readonly SiteRoute[] = ES_ROUTES
