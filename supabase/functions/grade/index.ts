// Msimbo Lab: official grading.
// Runs a learner's code against every test (hidden ones included) with the same Python harness
// the browser uses, then records the score and updates the learner's CBC level.
//
// POST { exercise_code, code, client_result?, submitted_at? }  with the learner's JWT
// → { score, passed, total, hidden: { passed, total }, results: [{ id, label, passed, hidden }] }

import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { loadPyodide, type PyodideInterface } from 'npm:pyodide@314.0.8'
import { HARNESS_PY } from '../_shared/harness.ts'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const MAX_CODE = 20_000

// Pyodide is loaded once per warm instance and reused.
let py: Promise<PyodideInterface> | null = null
function python() {
  if (!py) {
    py = loadPyodide().then((p) => {
      p.runPython(HARNESS_PY)
      return p
    })
  }
  return py
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Use POST' }, 405)

  const url = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const auth = req.headers.get('Authorization') ?? ''

  // Who is submitting? Verified from their own token.
  const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
  const { data: userData, error: userErr } = await userClient.auth.getUser()
  if (userErr || !userData.user) return json({ error: 'Sign in again to submit.' }, 401)
  const learnerId = userData.user.id

  let body: { exercise_code?: string; code?: string; client_result?: unknown; submitted_at?: string }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Invalid request body' }, 400)
  }
  const { exercise_code, code } = body
  if (!exercise_code || typeof code !== 'string') return json({ error: 'exercise_code and code are required' }, 400)
  if (code.length > MAX_CODE) return json({ error: 'That program is too long to grade.' }, 413)

  const admin = createClient(url, serviceKey)
  const { data: tests, error: testErr } = await admin
    .from('test_cases')
    .select('key, kind, label, stdin, call, expected, check_code, hidden, weight')
    .eq('exercise_code', exercise_code)
    .order('sort')
  if (testErr) return json({ error: testErr.message }, 500)
  if (!tests?.length) return json({ error: 'Unknown exercise' }, 404)

  const harnessTests = tests.map((t) => ({ id: t.key, kind: t.kind, stdin: t.stdin ?? '', call: t.call, expected: t.expected, check: t.check_code }))
  const p = await python()
  const results: { id: string; passed: boolean }[] = JSON.parse(p.globals.get('msimbo_grade')(code, JSON.stringify(harnessTests)))

  let weightTotal = 0
  let weightPassed = 0
  const merged = tests.map((t) => {
    const r = results.find((x) => x.id === t.key)
    const w = Number(t.weight ?? 1)
    weightTotal += w
    if (r?.passed) weightPassed += w
    return { id: t.key, label: t.hidden ? 'Hidden check' : t.label, passed: !!r?.passed, hidden: t.hidden }
  })
  const score = weightTotal ? Math.round((weightPassed / weightTotal) * 100) : 0
  const hiddenOnes = merged.filter((m) => m.hidden)

  const { error: recErr } = await admin.rpc('record_graded_submission', {
    p_learner: learnerId,
    p_exercise: exercise_code,
    p_code: code,
    p_client_result: body.client_result ?? null,
    // Hidden test details stay on the server; learners see only pass counts.
    p_server_result: { results: merged },
    p_score: score,
    p_submitted_at: body.submitted_at ?? new Date().toISOString(),
  })
  if (recErr) return json({ error: recErr.message }, 500)

  return json({
    score,
    passed: merged.filter((m) => m.passed).length,
    total: merged.length,
    hidden: { passed: hiddenOnes.filter((m) => m.passed).length, total: hiddenOnes.length },
    results: merged.map(({ id, label, passed, hidden }) => ({ id, label, passed, hidden })),
  })
})
