import { codes } from '@/content/practice/codes.ts'
import { crypto } from '@/content/practice/crypto.ts'
import { information } from '@/content/practice/information.ts'
import type { Question, Template, Topic } from '@/content/practice/kit.ts'
import { source } from '@/content/practice/source.ts'
import { seeded } from '@/domain/random.ts'
import type { Locale } from '@/lib/locale-context.ts'

export const TEMPLATES: readonly Template[] = [
  ...information,
  ...source,
  ...codes,
  ...crypto,
]

export type Scope = 'all' | 'coding'

/** How many questions of each topic: [true or false, four options]. */
const MIX: Record<Scope, Partial<Record<Topic, readonly [number, number]>>> = {
  all: {
    entropy: [3, 1],
    source: [3, 2],
    channel: [3, 1],
    codes: [4, 3],
    crypto: [3, 1],
  },
  coding: { source: [6, 3], channel: [2, 0], codes: [8, 5] },
}

export type PaperQuestion = Question & {
  readonly id: string
  readonly topic: Topic
}

/** The paper with this number: 16 true or false and 8 with four options, mixed. */
export function paper(
  seed: number,
  scope: Scope,
  locale: Locale = 'es',
): PaperQuestion[] {
  const rng = seeded(seed)
  const draw = (kind: Question['kind']) => {
    const chosen: Template[] = []
    for (const topic of [
      'entropy',
      'source',
      'channel',
      'codes',
      'crypto',
    ] satisfies Topic[]) {
      const count = MIX[scope][topic]?.[kind === 'truth' ? 0 : 1] ?? 0
      const pool = TEMPLATES.filter((t) => t.topic === topic && t.kind === kind)
      chosen.push(...rng.shuffle(pool).slice(0, count))
    }
    return chosen
  }
  return rng
    .shuffle([...draw('truth'), ...draw('choice')])
    .map((t) => ({ ...t.make(rng, locale), id: t.id, topic: t.topic }))
}

/** Points for a right answer. A wrong one costs 0.25, a blank nothing. */
export const worth = (q: Question): number => (q.kind === 'truth' ? 0.25 : 0.75)
export const PENALTY = 0.25

export type Score = {
  readonly points: number
  readonly right: number
  readonly wrong: number
  readonly blank: number
}

export function grade(
  questions: readonly Question[],
  answers: readonly (number | null)[],
): Score {
  let points = 0
  let right = 0
  let wrong = 0
  questions.forEach((q, i) => {
    const given = answers[i] ?? null
    if (given === null) return
    if (given === q.answer) {
      right++
      points += worth(q)
    } else {
      wrong++
      points -= PENALTY
    }
  })
  return { points, right, wrong, blank: questions.length - right - wrong }
}
