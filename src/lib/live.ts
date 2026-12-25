import { useEffect, useRef, useState } from 'react'
import { allExercises } from '../content'
import { SAMPLE_NAMES } from './classData'
import { supabase } from './supabase'

export interface LiveLearner {
  id: string
  name: string
  adm: string | null
  exercise: string | null
  runs: number
  submits: number
  hints: number
  best: number
  activeAt: string | null
  lastScore: number | null
  lastAt: string | null
  recentFails: number
  failing: string[]
}

export interface LiveEvent {
  learner: string
  exercise: string
  score: number
  at: string
  cat: boolean
}

export interface Mistake {
  exercise: string
  check: string
  hidden: boolean
  learners: number
}

export interface LiveData {
  learners: LiveLearner[]
  feed: LiveEvent[]
  mistakes: Mistake[]
  /** Server clock minus this device's clock, so "2 min ago" is right even if the phone's clock is off. */
  skew: number
}

export type LiveStatus = 'coding' | 'stuck' | 'recent' | 'away'

const MIN = 60_000

/** How a learner is doing right now, from their activity. */
export function liveStatus(l: LiveLearner, now: number): LiveStatus {
  const idle = l.activeAt ? now - new Date(l.activeAt).getTime() : Infinity
  if (idle > 15 * MIN) return 'away'
  if (l.recentFails >= 3 && l.best < 100) return 'stuck'
  return idle <= 3 * MIN ? 'coding' : 'recent'
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromServer(j: any, receivedAt: number): LiveData {
  return {
    skew: new Date(j.now).getTime() - receivedAt,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    learners: (j.learners ?? []).map((l: any) => ({
      id: l.id,
      name: l.name || 'Unnamed learner',
      adm: l.adm,
      exercise: l.exercise,
      runs: l.runs ?? 0,
      submits: l.submits ?? 0,
      hints: l.hints ?? 0,
      best: Number(l.best ?? 0),
      activeAt: l.active_at,
      lastScore: l.last_score == null ? null : Number(l.last_score),
      lastAt: l.last_at,
      recentFails: l.recent_fails ?? 0,
      failing: l.failing ?? [],
    })),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    feed: (j.feed ?? []).map((f: any) => ({ learner: f.learner, exercise: f.exercise, score: Number(f.score), at: f.at, cat: !!f.cat })),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mistakes: (j.mistakes ?? []).map((m: any) => ({ exercise: m.exercise, check: m.check, hidden: !!m.hidden, learners: m.learners })),
  }
}

// ---------- Sample lesson for practice mode: a class working through 3.4 Control Structures ----------

function sampleLesson() {
  const exercises = allExercises().filter((e) => e.code.startsWith('CS10.3.4'))
  let seed = 7
  const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
  const t0 = Date.now()
  const learners: LiveLearner[] = SAMPLE_NAMES.slice(0, 18).map((name, i) => {
    const ex = exercises[Math.min(exercises.length - 1, Math.floor(rand() * 3))]
    const struggling = i % 6 === 2
    const away = i % 9 === 7
    return {
      id: `s${i}`,
      name,
      adm: String(4501 + i * 3),
      exercise: ex.code,
      runs: 2 + Math.floor(rand() * 8),
      submits: struggling ? 4 : Math.floor(rand() * 3),
      hints: struggling ? 2 : rand() > 0.7 ? 1 : 0,
      best: struggling ? 50 : rand() > 0.5 ? 100 : 67,
      activeAt: new Date(t0 - (away ? 26 : rand() * 2.5) * MIN).toISOString(),
      lastScore: struggling ? 50 : null,
      lastAt: null,
      recentFails: struggling ? 3 : 0,
      failing: struggling ? [ex.tests[ex.tests.length - 1]?.label ?? 'A check'] : [],
    }
  })
  // The last half hour of the lesson so far.
  const feed: LiveEvent[] = learners
    .filter((l) => l.best >= 100 || l.recentFails > 0)
    .flatMap((l, i) => {
      const at = new Date(t0 - (3 + i * 1.7) * MIN).toISOString()
      return l.best >= 100 ? [{ learner: l.id, exercise: l.exercise!, score: 100, at, cat: false }] : [{ learner: l.id, exercise: l.exercise!, score: 50, at, cat: false }]
    })
    .sort((a, b) => b.at.localeCompare(a.at))
  return { learners, feed, exercises, rand }
}

function mistakesFrom(learners: LiveLearner[]): Mistake[] {
  const counts = new Map<string, Mistake>()
  for (const l of learners) {
    if (!l.exercise || l.best >= 100) continue
    for (const check of l.failing) {
      const k = l.exercise + '|' + check
      const m = counts.get(k) ?? { exercise: l.exercise, check, hidden: false, learners: 0 }
      m.learners++
      counts.set(k, m)
    }
  }
  return [...counts.values()].sort((a, b) => b.learners - a.learners).slice(0, 8)
}

/** Live data for one class: refreshes the moment a learner runs or submits, with a slow poll as backup. */
export function useClassLive(classId: string | null, sample: boolean) {
  const [data, setData] = useState<LiveData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<number | null>(null)
  const [realtime, setRealtime] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    setData(null)
    setError(null)
    if (!classId) return

    if (sample) {
      const sim = sampleLesson()
      const push = () => {
        setData({ learners: sim.learners.map((l) => ({ ...l })), feed: [...sim.feed], mistakes: mistakesFrom(sim.learners), skew: 0 })
        setUpdatedAt(Date.now())
      }
      push()
      setRealtime(true)
      // Every few seconds someone runs or submits, like a real lesson.
      const id = window.setInterval(() => {
        const l = sim.learners[Math.floor(sim.rand() * sim.learners.length)]
        if (Date.now() - new Date(l.activeAt!).getTime() > 15 * MIN && sim.rand() > 0.2) return
        const ex = sim.exercises.find((e) => e.code === l.exercise)!
        l.activeAt = new Date().toISOString()
        if (sim.rand() < 0.55) {
          l.runs++
        } else {
          const pass = l.recentFails >= 3 ? sim.rand() > 0.75 : sim.rand() > 0.35
          const score = pass ? 100 : [33, 50, 67][Math.floor(sim.rand() * 3)]
          l.submits++
          l.lastScore = score
          l.lastAt = l.activeAt
          l.best = Math.max(l.best, score)
          if (pass) {
            l.recentFails = 0
            l.failing = []
            sim.feed.unshift({ learner: l.id, exercise: l.exercise!, score, at: l.activeAt, cat: false })
            const next = sim.exercises[sim.exercises.findIndex((e) => e.code === l.exercise) + 1]
            if (next) Object.assign(l, { exercise: next.code, best: 0, runs: 0, submits: 0, hints: 0, lastScore: null })
          } else {
            l.recentFails++
            l.failing = [ex.tests[Math.floor(sim.rand() * ex.tests.length)]?.label ?? 'A check']
            sim.feed.unshift({ learner: l.id, exercise: l.exercise!, score, at: l.activeAt, cat: false })
          }
          sim.feed.splice(40)
        }
        push()
      }, 2600)
      return () => window.clearInterval(id)
    }

    let cancelled = false
    const load = async () => {
      const sent = Date.now()
      const { data: j, error } = await supabase!.rpc('class_live', { p_class: classId })
      if (cancelled) return
      if (error) {
        setError(error.message)
        return
      }
      setError(null)
      setData(fromServer(j, (sent + Date.now()) / 2))
      setUpdatedAt(Date.now())
    }
    const soon = () => {
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(load, 700)
    }
    load()
    // Row Level Security means the teacher only receives their own learners' changes.
    const channel = supabase!
      .channel(`live-${classId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'attempts' }, soon)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'submissions' }, soon)
      .subscribe((status) => setRealtime(status === 'SUBSCRIBED'))
    const poll = window.setInterval(load, 20_000)
    const onVisible = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      cancelled = true
      window.clearTimeout(timer.current)
      window.clearInterval(poll)
      document.removeEventListener('visibilitychange', onVisible)
      supabase!.removeChannel(channel)
    }
  }, [classId, sample])

  return { data, error, updatedAt, realtime }
}

/** "just now", "4 min ago", "2 h ago" */
export function ago(iso: string | null, now: number) {
  if (!iso) return 'never'
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (s < 45) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  return `${d} day${d === 1 ? '' : 's'} ago`
}

/** A clock that ticks so relative times stay fresh. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms)
    return () => window.clearInterval(id)
  }, [ms])
  return now
}
