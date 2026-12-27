export type SiteRoute = {
  readonly path: string
  readonly label: string
  /** Shorter name for the header, where every lesson shares one line. */
  readonly short?: string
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
  {
    path: '/source-coding',
    label: 'Source coding',
    summary: 'How short can the code words get before they collide?',
  },
  {
    path: '/channels',
    label: 'Channel capacity',
    short: 'Channels',
    summary: 'How much gets through a wire that flips one bit in ten?',
  },
  {
    path: '/block-codes',
    label: 'Block codes',
    summary: 'How do three extra bits point at the wrong one?',
  },
  {
    path: '/cyclic-codes',
    label: 'Cyclic codes',
    summary: 'Which errors leave a remainder, and which divide exactly?',
  },
  {
    path: '/convolutional-codes',
    label: 'Convolutional codes',
    short: 'Convolutional',
    summary: 'Which path through the trellis is closest to what arrived?',
  },
  {
    path: '/practice',
    label: 'Practice paper',
    short: 'Practice',
    summary: 'Can you score 10 on 24 fresh questions with the exam penalties?',
  },
]
