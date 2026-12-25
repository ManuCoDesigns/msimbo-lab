import { useSyncExternalStore } from 'react'
import type { TestCase } from '../content/types'
import type { TestResult } from '../grading/harness'
import { supabase } from './supabase'

/** Where official marking runs: a Netlify Function by default (see netlify/functions/grade.mts). */
const GRADER_URL = (import.meta.env?.VITE_GRADER_URL as string | undefined) || '/api/grade'

/** The marker answered but refused or failed: don't queue, show its message. */
class GraderHttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

interface GradeResponse {
  score: number
  passed: number
  total: number
  hidden: { passed: number; total: number } | null
}

/** Sends a submission to the marker. A network failure throws TypeError (the caller queues it). */
async function gradeRemote(body: Record<string, unknown>): Promise<GradeResponse> {
  const { data } = await supabase!.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new GraderHttpError(401, 'Sign in again to submit.')
  const res = await fetch(GRADER_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  })
  const out = await res.json().catch(() => ({}))
  if (!res.ok) throw new GraderHttpError(res.status, out.error ?? 'The server could not mark this submission.')
  return out as GradeResponse
}

export interface HistoryEntry {
  at: string
  score: number
  passed: number
  total: number
  /** true when the score came from the server with hidden tests */
  official: boolean
}

export interface Attempt {
  runs: number
  submits: number
  hintsUsed: number
  bestScore: number
  passedAt?: string
  lastCode?: string
  history: HistoryEntry[]
}

interface State {
  attempts: Record<string, Attempt>
  /** ISO dates (yyyy-mm-dd) with any coding activity, for the streak */
  days: string[]
  drafts: Record<string, string>
}

interface QueuedSubmission {
  exercise: string
  code: string
  clientResult: unknown
  submittedAt: string
}

export interface SubmitOutcome {
  score: number
  official: boolean
  queued: boolean
  /** Results for hidden tests, which only the server knows. */
  hidden: { passed: number; total: number } | null
  /** The server refused or failed to grade (not a connection problem). */
  serverError?: string
}

const empty = (): State => ({ attempts: {}, days: [], drafts: {} })
const blank = (): Attempt => ({ runs: 0, submits: 0, hintsUsed: 0, bestScore: 0, history: [] })
const today = () => new Date().toISOString().slice(0, 10)

class ProgressStore {
  private userId: string | null = null
  private connected = false
  private state: State = empty()
  private listeners = new Set<() => void>()

  private key() {
    return `msimbo:v1:progress:${this.userId}`
  }
  private queueKey() {
    return `msimbo:v1:queue:${this.userId}`
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }
  snapshot = () => this.state

  private emit() {
    try {
      localStorage.setItem(this.key(), JSON.stringify(this.state))
    } catch {
      /* storage full or blocked: keep working in memory */
    }
    this.listeners.forEach((l) => l())
  }

  private patch(code: string, fn: (a: Attempt) => Attempt) {
    const prev = this.state.attempts[code] ?? blank()
    const days = this.state.days.includes(today()) ? this.state.days : [...this.state.days, today()]
    this.state = { ...this.state, days, attempts: { ...this.state.attempts, [code]: fn(prev) } }
    this.emit()
  }

  /** Switch to a user's progress. In connected mode, merges server attempts into the local cache. */
  async load(userId: string, connected: boolean) {
    this.userId = userId
    this.connected = connected
    try {
      const raw = localStorage.getItem(this.key())
      this.state = raw ? { ...empty(), ...JSON.parse(raw) } : empty()
    } catch {
      this.state = empty()
    }
    this.listeners.forEach((l) => l())
    if (connected && supabase) {
      const { data } = await supabase.from('attempts').select('exercise_code, runs, submits, hints_used, best_score, passed_at, last_code').eq('learner_id', userId)
      if (data) {
        const attempts = { ...this.state.attempts }
        for (const r of data) {
          const local = attempts[r.exercise_code] ?? blank()
          attempts[r.exercise_code] = {
            ...local,
            runs: Math.max(local.runs, r.runs),
            submits: Math.max(local.submits, r.submits),
            hintsUsed: Math.max(local.hintsUsed, r.hints_used),
            bestScore: Math.max(local.bestScore, Number(r.best_score)),
            passedAt: local.passedAt ?? r.passed_at ?? undefined,
            lastCode: local.lastCode ?? r.last_code ?? undefined,
          }
        }
        this.state = { ...this.state, attempts }
        this.emit()
      }
      this.flushQueue()
    }
  }

  clear() {
    this.userId = null
    this.state = empty()
    this.listeners.forEach((l) => l())
  }

  saveDraft(code: string, source: string) {
    this.state = { ...this.state, drafts: { ...this.state.drafts, [code]: source } }
    this.emit()
  }

  recordRun(code: string, source: string) {
    this.patch(code, (a) => ({ ...a, runs: a.runs + 1, lastCode: source }))
    if (this.connected && supabase) supabase.rpc('record_run', { p_exercise: code, p_code: source }).then(() => {}, () => {})
  }

  revealHint(code: string, count: number) {
    this.patch(code, (a) => ({ ...a, hintsUsed: Math.max(a.hintsUsed, count) }))
    if (this.connected && supabase) supabase.rpc('record_hint', { p_exercise: code, p_hints: count }).then(() => {}, () => {})
  }

  /**
   * Records a submission. Practice mode: the visible-test score counts.
   * Connected mode: the server grades with hidden tests and its score counts; if the
   * device is offline the submission is queued and sent later.
   */
  async submit(code: string, source: string, tests: TestCase[], results: TestResult[]): Promise<SubmitOutcome> {
    const visiblePassed = results.filter((r) => r.passed).length
    const practiceScore = tests.length ? Math.round((visiblePassed / tests.length) * 100) : 0
    const submittedAt = new Date().toISOString()

    const record = (score: number, official: boolean, passed: number, total: number) =>
      this.patch(code, (a) => ({
        ...a,
        submits: a.submits + 1,
        bestScore: Math.max(a.bestScore, score),
        passedAt: a.passedAt ?? (score >= 100 ? submittedAt : undefined),
        lastCode: source,
        history: [...a.history, { at: submittedAt, score, passed, total, official }].slice(-30),
      }))

    if (!this.connected || !supabase) {
      record(practiceScore, false, visiblePassed, tests.length)
      return { score: practiceScore, official: false, queued: false, hidden: null }
    }

    const clientResult = { passed: visiblePassed, total: tests.length, results }
    try {
      const data = await gradeRemote({ exercise_code: code, code: source, client_result: clientResult, submitted_at: submittedAt })
      const score = Number(data.score)
      record(score, true, data.passed, data.total)
      return { score, official: true, queued: false, hidden: data.hidden ?? null }
    } catch (err) {
      if (err instanceof GraderHttpError && err.status < 500) {
        // The server answered but couldn't mark it (signed out, program too long, server fault). Don't queue.
        return { score: practiceScore, official: false, queued: false, hidden: null, serverError: err.message }
      }
      this.enqueue({ exercise: code, code: source, clientResult, submittedAt })
      // Show progress now; the official score replaces it when the queue is sent.
      this.patch(code, (a) => ({ ...a, lastCode: source }))
      return { score: practiceScore, official: false, queued: true, hidden: null }
    }
  }

  /**
   * A CAT answer. Always marked on the server (never queued): the database checks it against the
   * learner's clock. Connection drops are retried a few times; a late answer comes back as an error.
   */
  async submitCat(catId: string, code: string, source: string, tests: TestCase[], results: TestResult[]): Promise<SubmitOutcome & { late?: boolean }> {
    const visiblePassed = results.filter((r) => r.passed).length
    const submittedAt = new Date().toISOString()
    const body = { exercise_code: code, code: source, client_result: { passed: visiblePassed, total: tests.length, results }, submitted_at: submittedAt, cat_id: catId }
    for (let attempt = 0; ; attempt++) {
      try {
        const data = await gradeRemote(body)
        const score = Number(data.score)
        this.patch(code, (a) => ({
          ...a,
          submits: a.submits + 1,
          bestScore: Math.max(a.bestScore, score),
          passedAt: a.passedAt ?? (score >= 100 ? submittedAt : undefined),
          lastCode: source,
          history: [...a.history, { at: submittedAt, score, passed: data.passed, total: data.total, official: true }].slice(-30),
        }))
        return { score, official: true, queued: false, hidden: data.hidden ?? null }
      } catch (err) {
        if (err instanceof GraderHttpError) {
          return { score: 0, official: false, queued: false, hidden: null, serverError: err.message, late: err.status === 409 }
        }
        if (attempt >= 3) {
          return { score: 0, official: false, queued: false, hidden: null, serverError: 'No connection. Your answer was not sent. Check your internet and submit again.' }
        }
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)))
      }
    }
  }

  /** Records a quiz attempt for a theory sub-strand. Quizzes are marked on the device. */
  recordQuiz(code: string, subStrandId: string, score: number, answers: number[]) {
    const at = new Date().toISOString()
    this.patch(code, (a) => ({
      ...a,
      submits: a.submits + 1,
      bestScore: Math.max(a.bestScore, score),
      passedAt: a.passedAt ?? (score >= 100 ? at : undefined),
      history: [...a.history, { at, score, passed: answers.length ? Math.round((score / 100) * answers.length) : 0, total: answers.length, official: false }].slice(-30),
    }))
    if (this.connected && supabase) supabase.rpc('record_quiz', { p_sub_strand: subStrandId, p_score: score, p_answers: answers }).then(() => {}, () => {})
  }

  private readQueue(): QueuedSubmission[] {
    try {
      return JSON.parse(localStorage.getItem(this.queueKey()) ?? '[]')
    } catch {
      return []
    }
  }

  private enqueue(item: QueuedSubmission) {
    try {
      localStorage.setItem(this.queueKey(), JSON.stringify([...this.readQueue(), item]))
    } catch {
      /* storage blocked */
    }
    this.listeners.forEach((l) => l())
  }

  queuedCount() {
    return this.userId ? this.readQueue().length : 0
  }

  async flushQueue() {
    if (!this.connected || !supabase || !navigator.onLine) return
    const queue = this.readQueue()
    const left: QueuedSubmission[] = []
    for (const q of queue) {
      try {
        const data = await gradeRemote({ exercise_code: q.exercise, code: q.code, client_result: q.clientResult, submitted_at: q.submittedAt })
        const score = Number(data.score)
        this.patch(q.exercise, (a) => ({
          ...a,
          submits: a.submits + 1,
          bestScore: Math.max(a.bestScore, score),
          passedAt: a.passedAt ?? (score >= 100 ? q.submittedAt : undefined),
          history: [...a.history, { at: q.submittedAt, score, passed: data.passed, total: data.total, official: true }].slice(-30),
        }))
      } catch (err) {
        // Keep it for later only if the problem was the connection.
        if (!(err instanceof GraderHttpError) || err.status >= 500) left.push(q)
      }
    }
    try {
      localStorage.setItem(this.queueKey(), JSON.stringify(left))
    } catch {
      /* storage blocked */
    }
    this.listeners.forEach((l) => l())
  }
}

export const progress = new ProgressStore()

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => progress.flushQueue())
}

export function useProgress() {
  return useSyncExternalStore(progress.subscribe, progress.snapshot)
}

export function streak(days: string[]): number {
  const set = new Set(days)
  let n = 0
  const d = new Date()
  // A streak survives until the end of today even if today has no activity yet.
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1)
  while (set.has(d.toISOString().slice(0, 10))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}
