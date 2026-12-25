import type { RunResult, TestResult, TraceResult } from '../grading/harness'
import type { TestCase } from '../content/types'

export type RunnerStatus = 'idle' | 'loading' | 'ready' | 'busy' | 'failed'

/** Time a single Run or Submit may take before the worker is stopped (catches infinite loops). */
export const TIME_LIMIT_MS = 5000

export class TimeoutError extends Error {
  constructor() {
    super(`Your program ran for more than ${TIME_LIMIT_MS / 1000} seconds and was stopped.`)
  }
}

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void; timer?: number }

/**
 * Runs Python in a dedicated Web Worker. If a program runs too long, the worker is
 * terminated and a fresh one is started, so the page never freezes.
 */
class PythonRunner {
  private worker: Worker | null = null
  private seq = 0
  private pending = new Map<number, Pending>()
  private listeners = new Set<(s: RunnerStatus) => void>()
  status: RunnerStatus = 'idle'
  private booting: Promise<void> | null = null

  subscribe(fn: (s: RunnerStatus) => void) {
    this.listeners.add(fn)
    return () => this.listeners.delete(fn)
  }

  private set(s: RunnerStatus) {
    this.status = s
    this.listeners.forEach((l) => l(s))
  }

  private spawn() {
    this.worker = new Worker(new URL('./py.worker.ts', import.meta.url), { type: 'module' })
    this.worker.onmessage = (e) => {
      const { id, ok, data, error } = e.data
      const p = this.pending.get(id)
      if (!p) return
      clearTimeout(p.timer)
      this.pending.delete(id)
      if (ok) p.resolve(data)
      else p.reject(new Error(error))
    }
    this.worker.onerror = (e) => {
      this.pending.forEach((p) => p.reject(new Error(e.message || 'The Python runtime crashed.')))
      this.pending.clear()
      this.set('failed')
    }
  }

  /** Loads Python. Safe to call many times. */
  warm(): Promise<void> {
    if (this.booting) return this.booting
    this.set('loading')
    if (!this.worker) this.spawn()
    this.booting = this.call({ type: 'init' }, 120_000)
      .then(() => this.set('ready'))
      .catch((err) => {
        this.booting = null
        this.set('failed')
        throw err
      })
    return this.booting
  }

  private call(body: Record<string, unknown>, timeout: number): Promise<unknown> {
    const id = ++this.seq
    return new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => {
        this.pending.delete(id)
        this.restart()
        reject(new TimeoutError())
      }, timeout)
      this.pending.set(id, { resolve, reject, timer })
      this.worker!.postMessage({ id, ...body })
    })
  }

  private restart() {
    this.worker?.terminate()
    this.worker = null
    this.booting = null
    this.pending.forEach((p) => {
      clearTimeout(p.timer)
      p.reject(new TimeoutError())
    })
    this.pending.clear()
    // Start loading a fresh interpreter straight away so the next Run is quick.
    this.warm().catch(() => {})
  }

  async run(code: string, stdin: string): Promise<RunResult> {
    await this.warm()
    this.set('busy')
    try {
      return (await this.call({ type: 'run', code, stdin }, TIME_LIMIT_MS)) as RunResult
    } finally {
      if (this.status === 'busy') this.set('ready')
    }
  }

  /** Records the program line by line for the step-through view (stops after 500 steps). */
  async trace(code: string, stdin: string): Promise<TraceResult> {
    await this.warm()
    this.set('busy')
    try {
      return (await this.call({ type: 'trace', code, stdin }, TIME_LIMIT_MS * 2)) as TraceResult
    } finally {
      if (this.status === 'busy') this.set('ready')
    }
  }

  async grade(code: string, tests: TestCase[]): Promise<TestResult[]> {
    await this.warm()
    this.set('busy')
    try {
      return (await this.call({ type: 'grade', code, tests }, TIME_LIMIT_MS * Math.min(3, Math.max(1, tests.length)))) as TestResult[]
    } finally {
      if (this.status === 'busy') this.set('ready')
    }
  }
}

export const python = new PythonRunner()
