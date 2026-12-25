// Msimbo Lab: official marking, as a Netlify Function (Node.js + Pyodide).
// Runs the learner's code against every test, hidden ones included, with the same Python harness
// the browser uses, then saves the score and updates the CBC level.
//
// POST /api/grade   Authorization: Bearer <learner's Supabase access token>
// body { exercise_code, code, client_result?, submitted_at?, cat_id? }
// A CAT answer (cat_id) is checked against the learner's clock in the database; late answers get 409.
// → { score, passed, total, hidden: { passed, total }, results: [{ id, label, passed, hidden }] }
import { createClient } from '@supabase/supabase-js'
import { loadPyodide, type PyodideInterface } from 'pyodide'
import { HARNESS_PY } from '../../src/grading/harness.ts'

const MAX_CODE = 20_000
const env = (k: string) => process.env[k] ?? ''

// Loaded once per warm instance, then reused.
let py: Promise<PyodideInterface> | null = null
function python() {
  if (!py) {
    py = loadPyodide().then((p) => {
      p.runPython(HARNESS_PY)
      return p
    })
    py.catch(() => (py = null))
  }
  return py
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'Use POST' }, 405)
  const url = env('VITE_SUPABASE_URL')
  const key = env('VITE_SUPABASE_PUBLISHABLE_KEY')
  const secret = env('GRADER_SECRET')
  if (!url || !key || !secret) return json({ error: 'Marking is not set up on this server yet.' }, 503)

  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) return json({ error: 'Sign in again to submit.' }, 401)
  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  const { data: who, error: whoErr } = await supabase.auth.getUser(token)
  if (whoErr || !who.user) return json({ error: 'Sign in again to submit.' }, 401)

  let body: { exercise_code?: string; code?: string; client_result?: unknown; submitted_at?: string; cat_id?: string }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Invalid request body' }, 400)
  }
  const { exercise_code, code } = body
  if (!exercise_code || typeof code !== 'string') return json({ error: 'exercise_code and code are required' }, 400)
  if (code.length > MAX_CODE) return json({ error: 'That program is too long to mark.' }, 413)
  const catId = typeof body.cat_id === 'string' && /^[0-9a-f-]{36}$/i.test(body.cat_id) ? body.cat_id : null

  // Start Python while the tests load.
  const pyReady = python()
  const { data: tests, error: testErr } = await supabase.rpc('grader_tests', { p_secret: secret, p_exercise: exercise_code })
  if (testErr) return json({ error: 'Could not load the checks for this exercise.' }, 500)
  if (!tests?.length) return json({ error: 'Unknown exercise' }, 404)

  const p = await pyReady
  const harnessTests = tests.map((t: Record<string, unknown>) => ({ id: t.key, kind: t.kind, stdin: t.stdin ?? '', call: t.call, expected: t.expected, check: t.check_code }))
  const results: { id: string; passed: boolean }[] = JSON.parse(p.globals.get('msimbo_grade')(code, JSON.stringify(harnessTests)))

  let total = 0
  let got = 0
  const merged = tests.map((t: Record<string, unknown>) => {
    const r = results.find((x) => x.id === t.key)
    const w = Number(t.weight ?? 1)
    total += w
    if (r?.passed) got += w
    return { id: t.key as string, label: t.hidden ? 'Hidden check' : (t.label as string), passed: !!r?.passed, hidden: !!t.hidden }
  })
  const score = total ? Math.round((got / total) * 100) : 0
  const hidden = merged.filter((m: { hidden: boolean }) => m.hidden)

  const { error: recErr } = await supabase.rpc('grader_record', {
    p_secret: secret,
    p_learner: who.user.id,
    p_exercise: exercise_code,
    p_code: code,
    p_client_result: body.client_result ?? null,
    // Hidden test details stay on the server; learners see only pass counts.
    p_server_result: { results: merged },
    p_score: score,
    p_submitted_at: body.submitted_at ?? new Date().toISOString(),
    ...(catId ? { p_cat: catId } : {}),
  })
  if (recErr?.message?.startsWith('CAT: ')) return json({ error: recErr.message.slice(5), cat: true }, 409)
  if (recErr) return json({ error: 'Your code was marked but the score could not be saved. Try again.' }, 500)

  return json({
    score,
    passed: merged.filter((m: { passed: boolean }) => m.passed).length,
    total: merged.length,
    hidden: { passed: hidden.filter((m: { passed: boolean }) => m.passed).length, total: hidden.length },
    results: merged,
  })
}

export const config = { path: '/api/grade' }
