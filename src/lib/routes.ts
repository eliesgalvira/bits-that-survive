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
      'Conditional entropy built from a joint table in five steps, then an exam question worked with it.',
  },
  {
    path: '/cryptography',
    label: 'Cryptography',
    summary:
      'Orders modulo 17, the Chinese remainder grid, extended Euclid on RSA keys, and an RSA decryption from a control.',
  },
]
