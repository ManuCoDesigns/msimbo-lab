import { Link, useParams } from '@tanstack/react-router'
import clsx from 'clsx'
import { ArrowLeft, ArrowRight, ChevronLeft, Footprints, Lightbulb, Play, RotateCcw, Send, BookOpenText, ListChecks, TerminalSquare } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { CodeEditor } from '../components/CodeEditor'
import { Markdown } from '../components/Markdown'
import { Kbd, Mark } from '../components/ui'
import { allExercises, findExercise } from '../content'
import type { PyError, RunResult, TestResult, TraceResult } from '../grading/harness'
import { TracePanel } from '../components/TracePanel'
import { explain } from '../lib/explain'
import { progress, useProgress, type SubmitOutcome } from '../lib/progress'
import { python, TimeoutError, type RunnerStatus } from '../runner/runner'
import { NotFound } from './NotFound'
import { supabase } from '../lib/supabase'
import { useSession } from '../lib/session'

type Panel = 'output' | 'trace' | 'checks'
type MobileView = 'task' | 'code' | 'results'

export function Workspace() {
  const { code: exCode } = useParams({ from: '/learn/x/$code' })
  const ref = findExercise(exCode)
  if (!ref) return <NotFound />
  // Remount per exercise so editor state resets cleanly.
  return <WorkspaceInner key={exCode} code={exCode} />
}

function WorkspaceInner({ code: exCode }: { code: string }) {
  const ref = findExercise(exCode)!
  const ex = ref.exercise
  const state = useProgress()
  const attempt = state.attempts[ex.code]
  const list = allExercises()
  const pos = list.findIndex((e) => e.code === ex.code)
  const prev = list[pos - 1]
  const next = list[pos + 1]

  const [source, setSource] = useState(() => state.drafts[ex.code] ?? attempt?.lastCode ?? ex.starter)
  const [stdin, setStdin] = useState(ex.sampleInput ?? '')
  const [panel, setPanel] = useState<Panel>('output')
  const [mobile, setMobile] = useState<MobileView>('task')
  const [briefTab, setBriefTab] = useState<'task' | 'lesson'>('task')
  const [run, setRun] = useState<RunResult | null>(null)
  const [runFailure, setRunFailure] = useState<string | null>(null)
  const [results, setResults] = useState<TestResult[] | null>(null)
  const [outcome, setOutcome] = useState<SubmitOutcome | null>(null)
  const [busy, setBusy] = useState<'run' | 'submit' | 'trace' | null>(null)
  const [trace, setTrace] = useState<TraceResult | null>(null)
  const [traceSource, setTraceSource] = useState('')
  const [traceIndex, setTraceIndex] = useState(0)
  const [traceFailure, setTraceFailure] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [hintsShown, setHintsShown] = useState(attempt?.hintsUsed ?? 0)
  const [pyStatus, setPyStatus] = useState<RunnerStatus>(python.status)

  useEffect(() => {
    const unsubscribe = python.subscribe(setPyStatus)
    python.warm().catch(() => {})
    return () => {
      unsubscribe()
    }
  }, [])

  // Save drafts quietly as the learner types.
  const draftTimer = useRef<number | undefined>(undefined)
  const onChange = useCallback(
    (v: string) => {
      setSource(v)
      window.clearTimeout(draftTimer.current)
      draftTimer.current = window.setTimeout(() => progress.saveDraft(ex.code, v), 400)
    },
    [ex.code],
  )

  const errorLine = useMemo<number | null>(() => {
    const e: PyError | null | undefined = run?.error ?? results?.find((r) => r.error?.stage === 'program')?.error
    return e?.line ?? null
  }, [run, results])

  async function doRun() {
    if (busy) return
    setBusy('run')
    setPanel('output')
    setMobile('results')
    setRunFailure(null)
    try {
      const r = await python.run(source, stdin)
      setRun(r)
      progress.recordRun(ex.code, source)
    } catch (e) {
      setRun(null)
      setRunFailure(e instanceof TimeoutError ? `${e.message} Check for a loop that never ends.` : 'Python could not start. Check your connection, then reload the page.')
    } finally {
      setBusy(null)
    }
  }

  async function doSubmit() {
    if (busy) return
    setBusy('submit')
    setPanel('checks')
    setMobile('results')
    setOutcome(null)
    try {
      const r = await python.grade(source, ex.tests)
      setResults(r)
      setOutcome(await progress.submit(ex.code, source, ex.tests, r))
    } catch (e) {
      setResults(null)
      setRunFailure(e instanceof TimeoutError ? `${e.message} Check for a loop that never ends.` : 'Python could not start. Check your connection, then reload the page.')
      setPanel('output')
    } finally {
      setBusy(null)
    }
  }

  async function doTrace() {
    if (busy) return
    setBusy('trace')
    setPanel('trace')
    setMobile('results')
    setTraceFailure(null)
    try {
      const t = await python.trace(source, stdin)
      setTrace(t)
      setTraceSource(source)
      setTraceIndex(0)
      progress.recordRun(ex.code, source)
    } catch (e) {
      setTrace(null)
      setTraceFailure(e instanceof TimeoutError ? 'Recording took too long and was stopped.' : 'Python could not start. Check your connection, then reload the page.')
    } finally {
      setBusy(null)
    }
  }

  function showHint() {
    const n = Math.min(ex.hints.length, hintsShown + 1)
    setHintsShown(n)
    progress.revealHint(ex.code, n)
  }

  function reset() {
    // Two clicks instead of a browser dialog, which some embedded views block.
    if (source !== ex.starter && !confirmReset) {
      setConfirmReset(true)
      window.setTimeout(() => setConfirmReset(false), 3500)
      return
    }
    setConfirmReset(false)
    onChange(ex.starter)
    setTrace(null)
    setRun(null)
    setResults(null)
    setOutcome(null)
  }

  const passedAll = !!outcome && outcome.score >= 100
  const best = attempt?.bestScore ?? 0

  return (
    <AppShell wide>
      {/* Exercise header */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-5">
        <Link to="/learn/s/$sub" params={{ sub: ref.subStrand.code }} className="btn btn-ghost -ml-3 h-9 px-2.5 text-[14px]">
          <ChevronLeft size={17} aria-hidden /> {ref.subStrand.code} {ref.subStrand.title}
        </Link>
        <div className="flex items-center gap-1 ml-auto">
          {prev && (
            <Link to="/learn/x/$code" params={{ code: prev.code }} className="btn btn-ghost h-9 px-2.5" aria-label={`Previous: ${prev.title}`}>
              <ArrowLeft size={16} aria-hidden />
            </Link>
          )}
          <span className="text-[13px] text-ink-3 tabular-nums px-1">
            {pos + 1} of {list.length}
          </span>
          {next && (
            <Link to="/learn/x/$code" params={{ code: next.code }} className="btn btn-ghost h-9 px-2.5" aria-label={`Next: ${next.title}`}>
              <ArrowRight size={16} aria-hidden />
            </Link>
          )}
        </div>
      </div>

      {/* Mobile view switcher */}
      <div role="tablist" aria-label="Workspace" className="lg:hidden grid grid-cols-3 p-1 rounded-xl bg-sheet border border-rule mb-4 sticky top-16 z-20">
        {([['task', 'Task', BookOpenText], ['code', 'Code', TerminalSquare], ['results', 'Results', ListChecks]] as const).map(([v, label, Icon]) => (
          <button key={v} role="tab" aria-selected={mobile === v} onClick={() => setMobile(v)} className={clsx('h-9 rounded-[9px] text-[14px] font-semibold flex items-center justify-center gap-1.5', mobile === v ? 'bg-pen text-white' : 'text-ink-2')}>
            <Icon size={15} aria-hidden /> {label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(340px,0.85fr)_1.4fr] lg:h-[calc(100dvh-140px)] lg:min-h-[620px]">
        {/* Brief */}
        <section className={clsx('card flex flex-col min-h-0', mobile !== 'task' && 'hidden lg:flex')} aria-label="Task">
          <div className="px-5 pt-5">
            <div className="flex items-center gap-2 text-[12.5px]">
              <span className="font-mono text-ink-3">{ex.code}</span>
              <span className={clsx('rounded-full px-2 py-0.5 font-semibold', ex.difficulty === 'challenge' ? 'bg-amber-wash text-ae' : 'bg-pen-wash text-pen')}>
                {ex.difficulty === 'challenge' ? 'Challenge' : 'Core'}
              </span>
              {best >= 100 && (
                <span className="ml-auto flex items-center gap-1 text-tick font-semibold">
                  <Mark ok size={16} /> Passed
                </span>
              )}
            </div>
            <h1 className="mt-2 text-[24px] font-bold leading-tight">{ex.title}</h1>
            <div role="tablist" className="mt-4 flex gap-5 border-b border-rule">
              {(['task', 'lesson'] as const).map((t) => (
                <button key={t} role="tab" aria-selected={briefTab === t} onClick={() => setBriefTab(t)} className={clsx('pb-2.5 -mb-px text-[14px] font-semibold border-b-2 transition-colors', briefTab === t ? 'border-pen text-ink' : 'border-transparent text-ink-3 hover:text-ink')}>
                  {t === 'task' ? 'Task' : `Lesson: ${ref.unit.title}`}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">
            {briefTab === 'task' ? (
              <>
                <Markdown>{ex.prompt}</Markdown>
                <div className="mt-7">
                  <h2 className="text-[14px] font-semibold flex items-center gap-2">
                    <ListChecks size={16} aria-hidden /> Checks your code must pass
                  </h2>
                  <ul className="mt-2.5 space-y-1.5">
                    {ex.tests.map((t) => {
                      const r = results?.find((x) => x.id === t.id)
                      return (
                        <li key={t.id} className="flex items-center gap-2.5 text-[14px]">
                          {r ? <Mark ok={r.passed} size={18} /> : <span className="size-[18px] grid place-items-center"><span className="size-1.5 rounded-full bg-rule-strong" /></span>}
                          <span className={clsx(r && !r.passed && 'text-ink')}>{t.label}</span>
                        </li>
                      )
                    })}
                  </ul>
                  <p className="mt-2 text-[12.5px] text-ink-3">Your teacher's copy also has hidden checks with other inputs, so make your program work for any input, not just these.</p>
                </div>
                <TeacherNotes exercise={ex.code} />
                {ex.hints.length > 0 && (
                  <div className="mt-7">
                    <h2 className="text-[14px] font-semibold flex items-center gap-2">
                      <Lightbulb size={16} aria-hidden /> Hints
                    </h2>
                    <ol className="mt-2.5 space-y-2">
                      {ex.hints.slice(0, hintsShown).map((h, i) => (
                        <li key={i} className="rounded-lg bg-amber-wash/70 border border-ae/15 px-3 py-2 text-[14px]">
                          <span className="font-semibold text-ae mr-1.5">{i + 1}.</span>
                          {h}
                        </li>
                      ))}
                    </ol>
                    {hintsShown < ex.hints.length && (
                      <button className="btn btn-line h-9 mt-2.5 text-[13.5px]" onClick={showHint}>
                        {hintsShown === 0 ? 'Show a hint' : 'Show another hint'}
                        <span className="text-ink-3 font-normal">
                          {hintsShown + 1}/{ex.hints.length}
                        </span>
                      </button>
                    )}
                    <p className="mt-2 text-[12.5px] text-ink-3">Hints are fine to use. Using them on most exercises keeps your level at Approaching until you solve some without.</p>
                  </div>
                )}
              </>
            ) : (
              <Markdown runnable>{ref.unit.lesson}</Markdown>
            )}
          </div>
        </section>

        {/* Code + results */}
        <section className={clsx('flex flex-col gap-4 min-h-0', mobile === 'task' && 'hidden lg:flex')} aria-label="Code">
          <div className={clsx('card flex flex-col min-h-[58dvh] lg:min-h-[300px] flex-[1.35] overflow-hidden', mobile === 'results' && 'hidden lg:flex')}>
            <div className="flex items-center gap-2 h-12 px-3 border-b border-rule">
              <span className="hidden sm:inline font-mono text-[13px] text-ink-2 px-2">main.py</span>
              <button className={clsx('btn h-8 px-2 text-[13px]', confirmReset ? 'bg-cross-wash text-margin' : 'btn-ghost')} onClick={reset} title="Go back to the starting code" aria-label={confirmReset ? 'Click again to replace your code with the starting code' : 'Reset to starting code'}>
                <RotateCcw size={14} aria-hidden /> <span className="hidden sm:inline">{confirmReset ? 'Click again to reset' : 'Reset'}</span>
              </button>
              <div className="ml-auto flex items-center gap-2">
                <span className="hidden xl:flex items-center gap-1 text-[12px] text-ink-3 mr-1">
                  <Kbd>Ctrl</Kbd>
                  <Kbd>Enter</Kbd> runs
                </span>
                <button className="btn btn-ghost h-9 px-2.5 sm:px-3" onClick={doTrace} disabled={!!busy} title="Watch your code run one line at a time" aria-label="Step through">
                  <Footprints size={15} aria-hidden /> <span className="hidden md:inline">Step through</span>
                </button>
                <button className="btn btn-line h-9 px-3 sm:px-4" onClick={doRun} disabled={!!busy}>
                  <Play size={15} aria-hidden /> {busy === 'run' ? 'Running' : 'Run'}
                </button>
                <button className="btn btn-pen h-9 px-3 sm:px-4" onClick={doSubmit} disabled={!!busy}>
                  <Send size={15} aria-hidden /> {busy === 'submit' ? 'Checking' : 'Submit'}
                </button>
              </div>
            </div>
            <CodeEditor value={source} onChange={onChange} onRun={doRun} onSubmit={doSubmit} errorLine={panel === 'trace' ? null : errorLine} traceLine={panel === 'trace' && trace?.steps.length ? trace.steps[Math.min(traceIndex, trace.steps.length - 1)].line : null} label={`Code for ${ex.title}`} className="flex-1 min-h-0 overflow-hidden bg-sheet" />
          </div>

          <div className={clsx('card flex flex-col min-h-[60dvh] lg:min-h-[240px] flex-1 overflow-hidden', mobile === 'code' && 'hidden lg:flex')}>
            <div role="tablist" className="flex items-center gap-5 h-11 px-4 border-b border-rule">
              {(['output', 'trace', 'checks'] as const).map((p) => (
                <button key={p} role="tab" aria-selected={panel === p} onClick={() => setPanel(p)} className={clsx('h-11 -mb-px text-[14px] font-semibold border-b-2 transition-colors', panel === p ? 'border-pen text-ink' : 'border-transparent text-ink-3 hover:text-ink')}>
                  {p === 'output' ? 'Output' : p === 'trace' ? 'Step through' : 'Checks'}
                  {p === 'checks' && results && (
                    <span className={clsx('ml-1.5 tabular-nums', results.every((r) => r.passed) ? 'text-tick' : 'text-margin')}>
                      {results.filter((r) => r.passed).length}/{results.length}
                    </span>
                  )}
                </button>
              ))}
              <PyBadge status={pyStatus} />
            </div>

            {panel === 'output' ? (
              <div className="flex-1 min-h-0 grid sm:grid-cols-[1fr_200px]">
                <div className="min-h-0 overflow-auto bg-[#0f1630] text-[#e6ebff] font-mono text-[13.5px] leading-6 px-4 py-3 whitespace-pre-wrap" aria-live="polite">
                  {!run && !runFailure && <span className="text-[#8f9bc4]">Press Run to see what your program prints.</span>}
                  {runFailure && <span className="text-[#ffb4ad]">{runFailure}</span>}
                  {run && (run.display || (!run.error && <span className="text-[#8f9bc4]">Your program ran but printed nothing.</span>))}
                  {run?.error && <ErrorBlock error={run.error} />}
                </div>
                <label className="border-t sm:border-t-0 sm:border-l border-rule flex flex-col min-h-[110px]">
                  <span className="px-3 pt-2.5 text-[12.5px] font-semibold text-ink-2">Program input</span>
                  <span className="px-3 text-[11.5px] text-ink-3">One line per input() call</span>
                  <textarea className="flex-1 m-2 mt-1.5 rounded-lg border border-rule bg-paper p-2 font-mono text-[13px] leading-6 resize-none outline-none focus:border-pen" value={stdin} onChange={(e) => setStdin(e.target.value)} spellCheck={false} aria-label="Program input" />
                </label>
              </div>
            ) : panel === 'trace' ? (
              <TracePanel trace={trace} index={traceIndex} setIndex={setTraceIndex} onStart={doTrace} busy={busy === 'trace'} stale={!!trace && traceSource !== source} failure={traceFailure} />
            ) : (
              <ChecksPanel results={results} outcome={outcome} tests={ex.tests} busy={busy === 'submit'} passedAll={passedAll} nextCode={next?.code} nextTitle={next?.title} />
            )}
          </div>
        </section>
      </div>
    </AppShell>
  )
}

/** Comments the teacher left on this learner's submissions for this exercise. */
function TeacherNotes({ exercise }: { exercise: string }) {
  const { profile } = useSession()
  const [notes, setNotes] = useState<{ line: number | null; body: string }[]>([])
  useEffect(() => {
    if (!supabase || profile?.mode !== 'connected') return
    ;(async () => {
      const { data: subs } = await supabase.from('submissions').select('id').eq('exercise_code', exercise).eq('learner_id', profile.id).order('submitted_at', { ascending: false }).limit(5)
      const ids = (subs ?? []).map((x) => x.id)
      if (!ids.length) return
      const { data } = await supabase.from('code_comments').select('line, body').in('submission_id', ids).order('created_at')
      setNotes(data ?? [])
    })()
  }, [exercise, profile])
  if (!notes.length) return null
  return (
    <div className="mt-7 ruled-soft rounded-xl border border-rule pl-[52px] pr-4 py-3">
      <h2 className="text-[14px] font-semibold text-ink-2">From your teacher</h2>
      <ul className="mt-1">
        {notes.map((n, i) => (
          <li key={i} className="hand text-[22px] leading-[28px] text-margin">
            {n.line ? `Line ${n.line}: ` : ''}
            {n.body}
          </li>
        ))}
      </ul>
    </div>
  )
}

function PyBadge({ status }: { status: RunnerStatus }) {
  const text = { idle: '', loading: 'Loading Python', ready: 'Python 3 ready', busy: 'Running', failed: 'Python failed to load' }[status]
  if (!text) return null
  return (
    <span className="ml-auto flex items-center gap-1.5 text-[12px] text-ink-3">
      <span className={clsx('size-1.5 rounded-full', status === 'ready' ? 'bg-tick' : status === 'failed' ? 'bg-margin' : 'bg-pen pulse-dot')} />
      {text}
    </span>
  )
}

function ErrorBlock({ error }: { error: PyError }) {
  const help = explain(error)
  return (
    <div className="mt-2 rounded-lg border border-[#ff8a80]/30 bg-[#2a1830] px-3 py-2.5">
      <div className="text-[#ffb4ad] font-semibold">
        {error.type}
        {error.line ? ` on line ${error.line}` : ''}: <span className="font-normal">{error.message}</span>
      </div>
      {help && <p className="font-sans text-[13.5px] leading-snug text-[#dfe5ff] mt-1.5">{help}</p>}
    </div>
  )
}

function ChecksPanel({ results, outcome, tests, busy, passedAll, nextCode, nextTitle }: {
  results: TestResult[] | null
  outcome: SubmitOutcome | null
  tests: { id: string; label: string; stdin?: string; call?: string }[]
  busy: boolean
  passedAll: boolean
  nextCode?: string
  nextTitle?: string
}) {
  if (busy) return <div className="flex-1 grid place-items-center text-ink-3 text-[14px]">Checking your code…</div>
  if (!results) return <div className="flex-1 grid place-items-center text-ink-3 text-[14px] px-6 text-center">Press Submit to check your code and record your score.</div>
  const passed = results.filter((r) => r.passed).length
  return (
    <div className="flex-1 min-h-0 overflow-auto ruled-light">
      <div className="flex items-start gap-4 px-5 pt-4 pb-3">
        <div className={clsx('hand text-[40px] leading-none rotate-[-4deg]', passedAll ? 'text-tick' : 'text-margin')} aria-label={`Score ${outcome?.score ?? 0} percent`}>
          {passed}/{results.length}
        </div>
        <div className="flex-1 pt-1">
          <p className={clsx('hand text-[24px] leading-tight', passedAll ? 'text-tick' : 'text-margin')}>
            {passedAll ? 'Well done!' : passed === 0 ? 'Not yet. Read the first cross.' : 'Nearly there. Fix the crosses.'}
          </p>
          <p className="text-[12.5px] text-ink-3 mt-0.5">
            {outcome?.serverError
              ? `${outcome.serverError} Practice score ${outcome.score}%.`
              : outcome?.queued
              ? 'You are offline. Your submission is saved and will be marked when you reconnect.'
              : outcome?.official
                ? `Official score ${outcome.score}%${outcome.hidden ? `, including ${outcome.hidden.passed}/${outcome.hidden.total} hidden checks` : ''}.`
                : `Practice score ${outcome?.score ?? 0}%, saved on this device.`}
          </p>
        </div>
        {passedAll && nextCode && (
          <Link to="/learn/x/$code" params={{ code: nextCode }} className="btn btn-tick shrink-0" title={nextTitle}>
            Next exercise <ArrowRight size={15} aria-hidden />
          </Link>
        )}
      </div>
      <ul className="px-5 pb-5 space-y-2">
        {results.map((r, i) => {
          const t = tests.find((x) => x.id === r.id)
          return (
            <li key={r.id} className={clsx('rounded-xl border bg-sheet/90 px-3.5 py-2.5', r.passed ? 'border-rule' : 'border-margin/30')}>
              <div className="flex items-center gap-2.5">
                <Mark ok={r.passed} size={20} animate={r.passed && passedAll} />
                <span className="text-[14px] font-medium">{t?.label ?? `Check ${i + 1}`}</span>
              </div>
              {!r.passed && (
                <div className="mt-2 ml-[30px] text-[13px] space-y-1.5">
                  {t?.stdin !== undefined && t.stdin !== '' && (
                    <Detail label="Input" value={t.stdin} />
                  )}
                  {t?.call && <Detail label="Called" value={t.call} />}
                  {r.error && r.error.type !== 'AssertionError' ? (
                    <p className="text-margin">
                      {r.error.type}
                      {r.error.line ? ` on line ${r.error.line}` : ''}: {r.error.message}
                      {explain(r.error) && <span className="block text-ink-2 mt-0.5">{explain(r.error)}</span>}
                    </p>
                  ) : r.error ? (
                    <p className="text-margin">{r.error.message || 'The check did not pass.'}</p>
                  ) : (
                    <>
                      <Detail label="Expected" value={r.expected ?? ''} />
                      <Detail label="Your program gave" value={r.got ?? ''} empty="(nothing printed)" bad />
                    </>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Detail({ label, value, bad, empty = '(empty)' }: { label: string; value: string; bad?: boolean; empty?: string }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-2 items-start">
      <span className="text-ink-3 pt-0.5">{label}</span>
      <pre className={clsx('font-mono text-[12.5px] leading-5 rounded-md px-2 py-1 whitespace-pre-wrap break-words', bad ? 'bg-cross-wash text-ink' : 'bg-paper text-ink')}>{value === '' ? empty : value}</pre>
    </div>
  )
}
