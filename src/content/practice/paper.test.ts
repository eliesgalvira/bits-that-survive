import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { NONE } from '@/content/practice/kit.ts'
import {
  grade,
  paper,
  TEMPLATES,
  worth,
  type Scope,
} from '@/content/practice/paper.ts'
import { seeded } from '@/domain/random.ts'

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1)

describe.each(TEMPLATES.map((t) => [t.id, t] as const))('%s', (_, template) => {
  const made = SEEDS.map((s) => template.make(seeded(s)))

  it('has distinct options and a valid answer', () => {
    for (const q of made) {
      expect(q.options).toHaveLength(q.kind === 'truth' ? 2 : 4)
      expect(new Set(q.options).size).toBe(q.options.length)
      expect(q.options[q.answer]).toBeDefined()
      if (q.kind === 'choice') expect(q.options).toContain(NONE)
    }
  })

  it('shows clean numbers and valid math', () => {
    for (const q of made) {
      for (const text of [q.statement, q.why, ...q.options]) {
        expect(text).not.toMatch(/NaN|undefined|Infinity|null|\d\.\d{7}/)
        const parts = text.split('$')
        expect(parts.length % 2).toBe(1)
        parts
          .filter((_part, i) => i % 2 === 1)
          .forEach((tex) => katex.renderToString(tex, { throwOnError: true }))
      }
    }
  })
})

describe.each<Scope>(['all', 'coding'])('a %s paper', (scope) => {
  const papers = SEEDS.map((s) => paper(s, scope))

  it('has the shape of the exam and is worth 10 points', () => {
    for (const p of papers) {
      expect(p.filter((q) => q.kind === 'truth')).toHaveLength(16)
      expect(p.filter((q) => q.kind === 'choice')).toHaveLength(8)
      expect(new Set(p.map((q) => q.id)).size).toBe(24)
      expect(p.reduce((s, q) => s + worth(q), 0)).toBeCloseTo(10)
    }
  })

  it('is the same paper for the same number', () => {
    expect(paper(7, scope)).toEqual(paper(7, scope))
    expect(paper(7, scope)).not.toEqual(paper(8, scope))
  })

  it('mixes true with false, and uses every position', () => {
    const all = papers.flat()
    const truths = all.filter((q) => q.kind === 'truth')
    const share = truths.filter((q) => q.answer === 0).length / truths.length
    expect(share).toBeGreaterThan(0.38)
    expect(share).toBeLessThan(0.62)
    for (const i of [0, 1, 2, 3]) {
      expect(all.some((q) => q.kind === 'choice' && q.answer === i)).toBe(true)
      expect(all.some((q) => q.options[i] === NONE)).toBe(true)
    }
  })

  it('mixes the two kinds of question', () => {
    const early = papers.flatMap((p) => p.slice(0, 8))
    expect(early.some((q) => q.kind === 'choice')).toBe(true)
    expect(early.some((q) => q.kind === 'truth')).toBe(true)
  })
})

describe('grading', () => {
  const p = paper(3, 'all')
  it('gives 10 for a perfect paper and 0 for a blank one', () => {
    expect(
      grade(
        p,
        p.map((q) => q.answer),
      ),
    ).toEqual({ points: 10, right: 24, wrong: 0, blank: 0 })
    expect(grade(p, []).points).toBe(0)
  })
  it('takes a quarter of a point for each wrong answer', () => {
    const answers = p.map((q, i) => (i === 0 ? 1 - q.answer : null))
    expect(grade(p, answers).points).toBe(-0.25)
  })
})
