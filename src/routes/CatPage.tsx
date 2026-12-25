import { Link, useParams } from '@tanstack/react-router'
import clsx from 'clsx'
import { AlertTriangle, CheckCircle2, Clock, ListChecks, Lock, Play, Send } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { CodeEditor } from '../components/CodeEditor'
import { Markdown } from '../components/Markdown'
import { Mark } from '../components/ui'
import { findExercise } from '../content'
import type { RunResult, TestResult } from '../grading/harness'
import { catTotal, mmss } from '../lib/cats'
import { explain } from '../lib/explain'
import { progress } from '../lib/progress'
import { supabase } from '../lib/supabase'
import { python, TimeoutError } from '../runner/runner'

interface MyCat {
  id: string
  title: string
  exercises: string[]
  durationMin: number
  status: 'open' | 'closed'
  closedAt: string | null
  sitting: { startedAt: string; endsAt: string; finishedAt: string | null } | null
  best: Record<string, number>
}

const draftKey = (cat: string, ex: string) => `msimbo:v1:cat:${cat}:${ex}`
const sentKey = (cat: string, ex: string) => `msimbo:v1:cat-sent:${cat}:${ex}`
const read = (k: string) => {
  try {
    return localStorage.getItem(k)
  } catch {
    return null
  }
}
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    /* storage unavailable */
  }
}

export function CatPage() {
  const { id } = useParams({ from: '/cat/$id' })
  const [cat, setCat] = useState<MyCat | null>(null)
  const [skew, setSkew] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!supabase) return setError('CATs need your school account. Sign in with your class code.')
    const sent = Date.now()
    const { data, error } = await supabase.rpc('my_cat', { p_cat: id })
    if (error) return setError(error.message)
    setSkew(new Date(data.now).getTime() - (sent + Date.now()) / 2)
    setCat({
      id: data.id,
      title: data.title,
      exercises: data.exercises,
      durationMin: data.duration_min,
      status: data.status,
      closedAt: data.closed_at,
      sitting: data.sitting && { startedAt: data.sitting.started_at, endsAt: data.sitting.ends_at, finishedAt: data.sitting.finished_at },
      best: Object.fromEntries(Object.entries(data.best ?? {}).map(([k, v]) => [k, Number(v)])),
    })
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  if (error) return <AppShell><p role="alert" className="rounded-xl bg-cross-wash text-margin px-4 py-3">{error}</p></AppShell>
  if (!cat) return <AppShell><p className="text-ink-3">Loading your CAT…</p></AppShell>

  const now = Date.now() + skew
  const over = !!cat.sitting && (!!cat.sitting.finishedAt || now >= new Date(cat.sitting.endsAt).getTime() || cat.status === 'closed')
  if (!cat.sitting) return <Intro cat={cat} onStart={load} />
  if (over) return <Finished cat={cat} />
  return <Sitting cat={cat} skew={skew} reload={load} />
}

function Intro({ cat, onStart }: { cat: MyCat; onStart: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  async function start() {
    setBusy(true)
    const { error } = await supabase!.rpc('start_cat', { p_cat: cat.id })
    if (error) {
      setError(error.message)
      setBusy(false)
    } else onStart()
  }
  return (
    <AppShell>
      <div className="max-w-[640px] mx-auto ruled rounded-[var(--radius-card)] border border-rule shadow-[var(--shadow-lift)] pl-[60px] pr-6 sm:pr-8 py-8">
        <p className="text-[13.5px] font-semibold text-ae">CAT</p>
        <h1 className="text-[30px] font-bold leading-tight mt-1">{cat.title}</h1>
        <p className="mt-2 text-[15.5px] text-ink-2">
          {cat.exercises.length} question{cat.exercises.length === 1 ? '' : 's'} · {cat.durationMin} minutes
        </p>
        {cat.status === 'closed' ? (
          <p className="mt-6 hand text-[26px] text-margin">This CAT has closed.</p>
        ) : (
          <>
            <ul className="mt-6 space-y-2.5 text-[15px]">
              <li className="flex gap-2.5"><Clock size={18} className="text-pen shrink-0 mt-0.5" aria-hidden /> Your clock starts when you press Start and keeps running even if you close the page.</li>
              <li className="flex gap-2.5"><Lock size={18} className="text-pen shrink-0 mt-0.5" aria-hidden /> Hints and lessons are switched off. You can Run your code as often as you like.</li>
              <li className="flex gap-2.5"><ListChecks size={18} className="text-pen shrink-0 mt-0.5" aria-hidden /> Submit each question when ready. Your best submission counts, marked with hidden checks.</li>
              <li className="flex gap-2.5"><AlertTriangle size={18} className="text-ae shrink-0 mt-0.5" aria-hidden /> Leaving this page is recorded for your teacher.</li>
            </ul>
            {error && <p role="alert" className="mt-5 text-margin text-[14px]">{error}</p>}
            <button className="btn btn-pen h-12 px-6 mt-7 text-[16px]" onClick={start} disabled={busy}>
              <Play size={17} aria-hidden /> {busy ? 'Starting…' : 'Start CAT'}
            </button>
          </>
        )}
      </div>
    </AppShell>
  )
}

function Finished({ cat }: { cat: MyCat }) {
  const total = catTotal(cat.best, cat.exercises)
  return (
    <AppShell>
      <div className="max-w-[640px] mx-auto ruled rounded-[var(--radius-card)] border border-rule shadow-[var(--shadow-lift)] pl-[60px] pr-6 sm:pr-8 py-8">
        <p className="text-[13.5px] font-semibold text-ae">CAT finished</p>
        <h1 className="text-[28px] font-bold leading-tight mt-1">{cat.title}</h1>
        <div className="mt-5 flex items-baseline gap-3">
          <span className={clsx('hand text-[64px] leading-none rotate-[-4deg]', total >= 80 ? 'text-tick' : total >= 50 ? 'text-pen' : 'text-margin')}>{total}%</span>
          <span className="text-ink-2 text-[14.5px]">your total</span>
        </div>
        <ul className="mt-6 space-y-2">
          {cat.exercises.map((e, i) => {
            const v = cat.best[e]
            return (
              <li key={e} className="flex items-center gap-3 rounded-xl border border-rule bg-sheet/90 px-4 py-2.5">
                <span className="font-semibold text-ink-3 w-8">Q{i + 1}</span>
                <span className="flex-1 text-[14.5px]">{findExercise(e)?.exercise.title ?? e}</span>
                <span className={clsx('font-bold tabular-nums', v == null ? 'text-ink-3' : v >= 100 ? 'text-tick' : 'text-margin')}>{v == null ? 'Not answered' : `${v}%`}</span>
              </li>
            )
          })}
        </ul>
        <Link to="/learn" className="btn btn-line mt-7">Back to home</Link>
      </div>
    </AppShell>
  )
}

interface QState {
  source: string
  stdin: string
  run: RunResult | null
  results: TestResult[] | null
  message: string | null
  /** score of the last recorded submission, for colouring the message */
  score?: number
}

function Sitting({ cat, skew, reload }: { cat: MyCat; skew: number; reload: () => void }) {
  const refs = useMemo(() => cat.exercises.map((c) => findExercise(c)!).filter(Boolean), [cat.exercises])
  const [q, setQ] = useState(0)
  const [best, setBest] = useState(cat.best)
  const [state, setState] = useState<Record<string, QState>>(() =>
    Object.fromEntries(refs.map((r) => [r.exercise.code, { source: read(draftKey(cat.id, r.exercise.code)) ?? r.exercise.starter, stdin: r.exercise.sampleInput ?? '', run: null, results: null, message: null }])),
  )
  const [busy, setBusy] = useState<'run' | 'submit' | 'finish' | null>(null)
  const [now, setNow] = useState(() => Date.now() + skew)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const [warned, setWarned] = useState(false)
  const [mobile, setMobile] = useState<'task' | 'code'>('task')
  const ending = useRef(false)
  const resultBox = useRef<HTMLDivElement>(null)
  // On a phone the result is below the editor; bring it into view.
  const reveal = () => window.setTimeout(() => resultBox.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50)

  const ex = refs[q].exercise
  const s = state[ex.code]
  const endsAt = new Date(cat.sitting!.endsAt).getTime()
  const left = endsAt - now

  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now() + skew), 250)
    python.warm().catch(() => {})
    return () => window.clearInterval(t)
  }, [skew])

  // Leaving the page is counted for the teacher.
  useEffect(() => {
    let last = 0
    const onHide = () => {
      if (document.visibilityState === 'hidden' && Date.now() - last > 3000) {
        last = Date.now()
        supabase!.rpc('cat_left_page', { p_cat: cat.id }).then(() => {}, () => {})
        setWarned(true)
      }
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [cat.id])

  const patch = (code: string, p: Partial<QState>) => setState((st) => ({ ...st, [code]: { ...st[code], ...p } }))

  const onChange = useCallback(
    (v: string) => {
      patch(ex.code, { source: v })
      write(draftKey(cat.id, ex.code), v)
    },
    [cat.id, ex.code],
  )

  async function doRun() {
    if (busy) return
    setBusy('run')
    setMobile('code')
    try {
      patch(ex.code, { run: await python.run(s.source, s.stdin), results: null, message: null, score: undefined })
      reveal()
    } catch (e) {
      patch(ex.code, { run: null, message: e instanceof TimeoutError ? 'Your program took too long. Check for a loop that never ends.' : 'Python could not start. Reload the page; your code is saved.' })
    } finally {
      setBusy(null)
    }
  }

  const submitOne = useCallback(
    async (code: string, source: string) => {
      const r = findExercise(code)!.exercise
      const results = await python.grade(source, r.tests)
      const out = await progress.submitCat(cat.id, code, source, r.tests, results)
      if (out.official) {
        write(sentKey(cat.id, code), source)
        setBest((b) => ({ ...b, [code]: Math.max(b[code] ?? 0, out.score) }))
      }
      return { results, out }
    },
    [cat.id],
  )

  async function doSubmit() {
    if (busy) return
    setBusy('submit')
    setMobile('code')
    try {
      const { results, out } = await submitOne(ex.code, s.source)
      patch(ex.code, {
        results,
        run: null,
        score: out.official ? out.score : undefined,
        message: out.official ? `Recorded: ${out.score}%${out.hidden ? `, including ${out.hidden.passed}/${out.hidden.total} hidden checks` : ''}.` : out.serverError ?? 'Not recorded.',
      })
      reveal()
      if (out.late) reload()
    } catch (e) {
      patch(ex.code, { message: e instanceof TimeoutError ? 'Your program took too long. Check for a loop that never ends.' : 'Python could not start. Reload the page; your code is saved.' })
    } finally {
      setBusy(null)
    }
  }

  // Send every changed answer, then end the sitting.
  const finish = useCallback(async () => {
    if (ending.current) return
    ending.current = true
    setBusy('finish')
    for (const r of refs) {
      const code = r.exercise.code
      const source = read(draftKey(cat.id, code)) ?? ''
      if (source && source !== r.exercise.starter && source !== read(sentKey(cat.id, code))) {
        await submitOne(code, source).catch(() => {})
      }
    }
    await supabase!.rpc('finish_cat', { p_cat: cat.id })
    reload()
  }, [refs, cat.id, submitOne, reload])

  useEffect(() => {
    if (left <= 0 && !ending.current) finish()
  }, [left, finish])

  const passed = s.results?.filter((r) => r.passed).length ?? 0

  return (
    <AppShell wide>
      {/* Clock bar */}
      <div className="sticky top-16 lg:top-2 z-30 -mx-4 sm:mx-0 mb-4 sm:rounded-2xl border-b sm:border border-rule bg-sheet/95 backdrop-blur px-4 sm:px-5 py-2.5 flex items-center gap-3 shadow-[var(--shadow-lift)]">
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-ae">CAT</p>
          <h1 className="text-[17px] font-bold leading-tight truncate">{cat.title}</h1>
        </div>
        <div
          className={clsx('flex items-center gap-1.5 rounded-xl px-2.5 sm:px-3 py-1.5 font-mono text-[20px] sm:text-[22px] font-bold tabular-nums', left < 60_000 ? 'bg-margin text-white pulse-soft' : left < 5 * 60_000 ? 'bg-cross-wash text-margin' : 'bg-pen-wash text-pen')}
          role="timer"
          aria-label={`${mmss(left)} left`}
        >
          <Clock size={18} aria-hidden /> {mmss(left)}
        </div>
        <button className={clsx('btn h-10 px-3', confirmFinish ? 'bg-tick text-white' : 'btn-line')} aria-label={confirmFinish ? 'Click again to finish' : 'Finish CAT'} disabled={busy === 'finish'} onClick={() => (confirmFinish ? finish() : (setConfirmFinish(true), window.setTimeout(() => setConfirmFinish(false), 4000)))}>
          <CheckCircle2 size={16} aria-hidden /> <span className={clsx(!confirmFinish && busy !== 'finish' && 'hidden sm:inline')}>{busy === 'finish' ? 'Sending…' : confirmFinish ? 'Again to finish' : 'Finish'}</span>
        </button>
      </div>

      {warned && (
        <p className="mb-4 rounded-xl bg-amber-wash text-ae px-4 py-2.5 text-[13.5px] font-medium flex items-center gap-2">
          <AlertTriangle size={15} aria-hidden /> You left the CAT page. Your teacher can see how many times this happens.
        </p>
      )}

      {/* Questions */}
      <nav className="flex gap-2 overflow-x-auto pb-1 mb-4" aria-label="Questions">
        {refs.map((r, i) => {
          const b = best[r.exercise.code]
          return (
            <button key={r.exercise.code} onClick={() => setQ(i)} aria-current={q === i} className={clsx('shrink-0 rounded-xl border px-3.5 py-2 text-left transition-colors', q === i ? 'border-pen bg-pen-wash' : 'border-rule bg-sheet hover:border-pen')}>
              <span className="block text-[12px] font-semibold text-ink-3">Q{i + 1}</span>
              <span className={clsx('block text-[14px] font-bold tabular-nums', b == null ? 'text-ink-3' : b >= 100 ? 'text-tick' : 'text-margin')}>{b == null ? 'Not sent' : `${b}%`}</span>
            </button>
          )
        })}
      </nav>

      <div role="tablist" aria-label="View" className="lg:hidden grid grid-cols-2 p-1 rounded-xl bg-sheet border border-rule mb-4">
        {(['task', 'code'] as const).map((v) => (
          <button key={v} role="tab" aria-selected={mobile === v} onClick={() => setMobile(v)} className={clsx('h-9 rounded-[9px] text-[14px] font-semibold', mobile === v ? 'bg-pen text-white' : 'text-ink-2')}>
            {v === 'task' ? 'Question' : 'Code'}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(320px,0.8fr)_1.4fr]">
        <section className={clsx('card px-5 py-5', mobile !== 'task' && 'hidden lg:block')} aria-label="Question">
          <p className="text-[12.5px] font-semibold text-ink-3">Question {q + 1} of {refs.length}</p>
          <h2 className="mt-1 text-[22px] font-bold leading-tight">{ex.title}</h2>
          <div className="mt-4">
            <Markdown>{ex.prompt}</Markdown>
          </div>
          <h3 className="mt-6 text-[14px] font-semibold flex items-center gap-2">
            <ListChecks size={16} aria-hidden /> Checks
          </h3>
          <ul className="mt-2 space-y-1.5">
            {ex.tests.map((t) => {
              const r = s.results?.find((x) => x.id === t.id)
              return (
                <li key={t.id} className="flex items-center gap-2.5 text-[14px]">
                  {r ? <Mark ok={r.passed} size={18} /> : <span className="size-[18px] grid place-items-center"><span className="size-1.5 rounded-full bg-rule-strong" /></span>}
                  {t.label}
                </li>
              )
            })}
          </ul>
          <p className="mt-2 text-[12.5px] text-ink-3">There are hidden checks too.</p>
          <button className="btn btn-pen mt-5 lg:hidden" onClick={() => setMobile('code')}>Write the code</button>
        </section>

        <section className={clsx('flex flex-col gap-4', mobile !== 'code' && 'hidden lg:flex')} aria-label="Code">
          <div className="card overflow-hidden flex flex-col min-h-[46dvh]">
            <div className="flex items-center gap-2 h-12 px-3 border-b border-rule">
              <span className="font-mono text-[13px] text-ink-2 px-2">q{q + 1}.py</span>
              <div className="ml-auto flex items-center gap-2">
                <button className="btn btn-line h-9 px-4" onClick={doRun} disabled={!!busy}>
                  <Play size={15} aria-hidden /> {busy === 'run' ? 'Running' : 'Run'}
                </button>
                <button className="btn btn-pen h-9 px-4" onClick={doSubmit} disabled={!!busy}>
                  <Send size={15} aria-hidden /> {busy === 'submit' ? 'Marking' : 'Submit'}
                </button>
              </div>
            </div>
            <CodeEditor key={ex.code} value={s.source} onChange={onChange} onRun={doRun} onSubmit={doSubmit} label={`Code for question ${q + 1}`} className="flex-1 min-h-0 bg-sheet" />
          </div>
          <div ref={resultBox} className="card min-h-[160px] overflow-hidden scroll-mb-24" aria-live="polite">
            {s.message && (
              <p className={clsx('px-4 py-3 text-[14px] font-medium border-b border-rule', s.score === 100 ? 'text-tick bg-tick-wash' : s.score != null ? 'text-ae bg-amber-wash' : 'text-margin bg-cross-wash')}>
                {s.results && <span className="mr-2 tabular-nums">{passed}/{s.results.length} visible checks.</span>}
                {s.message}
              </p>
            )}
            {s.run ? (
              <div className="bg-[#0f1630] text-[#e6ebff] font-mono text-[13.5px] leading-6 px-4 py-3 whitespace-pre-wrap min-h-[120px]">
                {s.run.display || (!s.run.error && <span className="text-[#8f9bc4]">Your program ran but printed nothing.</span>)}
                {s.run.error && (
                  <div className="mt-2 text-[#ffb4ad]">
                    {s.run.error.type}
                    {s.run.error.line ? ` on line ${s.run.error.line}` : ''}: {s.run.error.message}
                    {explain(s.run.error) && <p className="font-sans text-[13.5px] text-[#dfe5ff] mt-1">{explain(s.run.error)}</p>}
                  </div>
                )}
              </div>
            ) : (
              !s.message && <p className="px-4 py-5 text-[14px] text-ink-3">Run to try your code. Submit to record it.</p>
            )}
            <label className="flex flex-col border-t border-rule">
              <span className="px-4 pt-2.5 text-[12.5px] font-semibold text-ink-2">Program input <span className="font-normal text-ink-3">(one line per input() call)</span></span>
              <textarea className="m-3 mt-1.5 h-16 rounded-lg border border-rule bg-paper p-2 font-mono text-[13px] leading-6 resize-y outline-none focus:border-pen" value={s.stdin} onChange={(e) => patch(ex.code, { stdin: e.target.value })} spellCheck={false} />
            </label>
          </div>
        </section>
      </div>
    </AppShell>
  )
}
