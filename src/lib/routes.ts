export type SiteRoute = {
  readonly path: string
  readonly label: string
  /** One line for the home index. */
  readonly summary: string
}

export const lessonRoutes: readonly SiteRoute[] = [
  {
    path: '/entropy',
    label: 'Entropy',
    summary:
      'Build conditional entropy and the chain rule from a joint table, then work through a past exam question.',
  },
  {
    path: '/cryptography',
    label: 'Cryptography',
    summary:
      'Powers around a clock modulo 17, the Chinese remainder grid, extended Euclid for RSA keys, and a worked decryption.',
  },
]
