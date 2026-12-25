import { describe, expect, it } from 'vitest'
import { computeLevel } from '../cbc'
import type { Exercise } from '../../content/types'

const ex = (code: string, difficulty: 'core' | 'challenge' = 'core'): Exercise => ({ code, title: code, difficulty, prompt: '', starter: '', hints: [], tests: [] })
const four = [ex('a'), ex('b'), ex('c'), ex('d', 'challenge')]
const att = (bestScore: number, hintsUsed = 0) => ({ submits: 1, bestScore, hintsUsed })

describe('computeLevel', () => {
  it('has no level before any submission', () => {
    expect(computeLevel(four, {}).level).toBeNull()
  })
  it('is BE and in progress when fewer than half are attempted', () => {
    const r = computeLevel(four, { a: att(100) })
    expect(r.level).toBe('BE')
    expect(r.inProgress).toBe(true)
  })
  it('needs a passed challenge for EE', () => {
    expect(computeLevel(four, { a: att(100), b: att(100), c: att(100), d: att(50) }).level).toBe('ME')
    expect(computeLevel(four, { a: att(100), b: att(100), c: att(100), d: att(100) }).level).toBe('EE')
  })
  it('allows EE without a challenge when the sub-strand has none', () => {
    const core = [ex('a'), ex('b')]
    expect(computeLevel(core, { a: att(100), b: att(100) }).level).toBe('EE')
  })
  it('caps at AE when most passes used hints', () => {
    expect(computeLevel(four, { a: att(100, 1), b: att(100, 2), c: att(100, 1), d: att(100) }).level).toBe('AE')
  })
  it('uses the AE and BE bands', () => {
    expect(computeLevel(four, { a: att(50), b: att(50), c: att(50), d: att(50) }).level).toBe('AE')
    expect(computeLevel(four, { a: att(20), b: att(20), c: att(20), d: att(20) }).level).toBe('BE')
  })
})
