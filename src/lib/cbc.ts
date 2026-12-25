import type { Exercise } from '../content/types'

export type CbcLevel = 'EE' | 'ME' | 'AE' | 'BE'

export interface Bands {
  ee: number
  me: number
  ae: number
}

export const DEFAULT_BANDS: Bands = { ee: 80, me: 65, ae: 40 }

export const LEVELS: Record<CbcLevel, { name: string; short: string; meaning: string }> = {
  EE: { name: 'Exceeding Expectations', short: 'Exceeding', meaning: 'Solves independently, including challenge tasks' },
  ME: { name: 'Meeting Expectations', short: 'Meeting', meaning: 'Solves core tasks independently' },
  AE: { name: 'Approaching Expectations', short: 'Approaching', meaning: 'Solves with hints or support' },
  BE: { name: 'Below Expectations', short: 'Below', meaning: 'Not yet able to solve core tasks' },
}

export interface AttemptLike {
  submits: number
  bestScore: number
  hintsUsed: number
}

export interface LevelResult {
  level: CbcLevel | null
  average: number
  attempted: number
  passed: number
  total: number
  challengePassed: boolean
  /** Fewer than half the exercises attempted: learner pages show "In progress" instead of BE. */
  inProgress: boolean
}

/** Same rules as recompute_competency() in the database. */
export function computeLevel(exercises: Exercise[], attempts: Record<string, AttemptLike | undefined>, bands: Bands = DEFAULT_BANDS): LevelResult {
  const total = exercises.length
  if (!total) return { level: null, average: 0, attempted: 0, passed: 0, total: 0, challengePassed: false, inProgress: false }
  let sum = 0
  let attempted = 0
  let passed = 0
  let hinted = 0
  let challengePassed = false
  const hasChallenge = exercises.some((e) => e.difficulty === 'challenge')
  for (const e of exercises) {
    const a = attempts[e.code]
    const best = a?.bestScore ?? 0
    sum += best
    if (a && a.submits > 0) attempted++
    if (best >= 100) {
      passed++
      if (a && a.hintsUsed > 0) hinted++
      if (e.difficulty === 'challenge') challengePassed = true
    }
  }
  const average = Math.round((sum / total) * 10) / 10
  if (attempted === 0) return { level: null, average, attempted, passed, total, challengePassed, inProgress: false }
  let level: CbcLevel
  if (attempted * 2 < total || average < bands.ae) level = 'BE'
  else if (average >= bands.ee && (challengePassed || !hasChallenge)) level = 'EE'
  else if (average >= bands.me) level = 'ME'
  else level = 'AE'
  if (passed > 0 && hinted * 2 > passed && (level === 'EE' || level === 'ME')) level = 'AE'
  return { level, average, attempted, passed, total, challengePassed, inProgress: attempted * 2 < total }
}

/** Theory sub-strands are assessed by quiz: the best score maps straight onto the bands. */
export function theoryLevel(best: number | undefined, bands: Bands = DEFAULT_BANDS): CbcLevel | null {
  if (best == null) return null
  if (best >= bands.ee) return 'EE'
  if (best >= bands.me) return 'ME'
  if (best >= bands.ae) return 'AE'
  return 'BE'
}
