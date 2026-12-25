/// <reference lib="webworker" />
declare const __PYODIDE_VERSION__: string
import { HARNESS_PY } from '../grading/harness'

type Req =
  | { id: number; type: 'init' }
  | { id: number; type: 'run'; code: string; stdin: string }
  | { id: number; type: 'grade'; code: string; tests: unknown[] }
  | { id: number; type: 'trace'; code: string; stdin: string }

interface PyodideLike {
  runPython(code: string): unknown
  globals: { get(name: string): (...args: unknown[]) => string }
}

let ready: Promise<PyodideLike> | null = null

function boot(): Promise<PyodideLike> {
  if (!ready) {
    ready = (async () => {
      // Normal builds self-host Pyodide in pyodide/ beside assets/ (relative, so any base path works).
      // Preview builds load the same version from jsDelivr, which embedded hosts allow.
      const base = import.meta.env.VITE_ROUTER === 'hash' ? `https://cdn.jsdelivr.net/npm/pyodide@${__PYODIDE_VERSION__}/` : new URL('../pyodide/', self.location.href).href
      const mod = await import(/* @vite-ignore */ `${base}pyodide.mjs`)
      const py: PyodideLike = await mod.loadPyodide({ indexURL: base })
      py.runPython(HARNESS_PY)
      return py
    })()
  }
  return ready
}

self.onmessage = async (e: MessageEvent<Req>) => {
  const msg = e.data
  try {
    const py = await boot()
    if (msg.type === 'init') {
      self.postMessage({ id: msg.id, ok: true, data: null })
    } else if (msg.type === 'run') {
      const out = py.globals.get('msimbo_run')(msg.code, msg.stdin)
      self.postMessage({ id: msg.id, ok: true, data: JSON.parse(out) })
    } else if (msg.type === 'trace') {
      const out = py.globals.get('msimbo_trace')(msg.code, msg.stdin)
      self.postMessage({ id: msg.id, ok: true, data: JSON.parse(out) })
    } else if (msg.type === 'grade') {
      const out = py.globals.get('msimbo_grade')(msg.code, JSON.stringify(msg.tests))
      self.postMessage({ id: msg.id, ok: true, data: JSON.parse(out) })
    }
  } catch (err) {
    self.postMessage({ id: msg.id, ok: false, error: err instanceof Error ? err.message : String(err) })
  }
}
