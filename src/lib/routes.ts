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
    summary: 'How many bits do you still need once you know the row?',
  },
  {
    path: '/cryptography',
    label: 'Cryptography',
    summary: 'How can a short cycle undo a huge power in RSA?',
  },
]
