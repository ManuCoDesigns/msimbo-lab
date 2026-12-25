import { describe, expect, it } from 'vitest'
import { allExercises, grade10 } from '../../content'

describe('curriculum content', () => {
  it('uses unique exercise codes that match their sub-strand', () => {
    const codes = allExercises().map((e) => e.code)
    expect(new Set(codes).size).toBe(codes.length)
    for (const strand of grade10.strands)
      for (const ss of strand.subStrands)
        for (const u of ss.units) for (const e of u.exercises) expect(e.code.startsWith(`CS10.${ss.code}-`)).toBe(true)
  })
  it('never ships hidden tests in the learner bundle', () => {
    for (const e of allExercises()) for (const t of e.tests) expect(t.hidden).toBeFalsy()
  })
  it('gives every exercise at least one test and one hint', () => {
    for (const e of allExercises()) {
      expect(e.tests.length).toBeGreaterThan(0)
      expect(e.hints.length).toBeGreaterThan(0)
    }
  })
})

import { theory } from '../../content/quizzes'

describe('theory quizzes', () => {
  it('cover every theory sub-strand with valid answers', () => {
    for (const strand of grade10.strands)
      for (const ss of strand.subStrands.filter((x) => x.mode === 'theory')) {
        const t = theory[ss.code]
        expect(t, ss.code).toBeTruthy()
        expect(t.questions.length).toBeGreaterThanOrEqual(5)
        for (const q of t.questions) {
          expect(q.answer).toBeGreaterThanOrEqual(0)
          expect(q.answer).toBeLessThan(q.options.length)
          expect(new Set(q.options).size).toBe(q.options.length)
        }
      }
  })
})
