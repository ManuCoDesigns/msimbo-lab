import clsx from 'clsx'
import { Eye, Lightbulb, Radio, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { AppShell } from '../components/AppShell'
import { CodeEditor } from '../components/CodeEditor'
import { PageHeader } from '../components/ui'
import { findExercise } from '../content'
import { useClassData } from '../lib/classData'
import { ago, liveStatus, useClassLive, useNow, type LiveData, type LiveLearner, type LiveStatus } from '../lib/live'
import { useSession } from '../lib/session'
import { supabase } from '../lib/supabase'

const statusText: Record<LiveStatus, string> = {
  stuck: 'Stuck',
  coding: 'Coding now',
  recent: 'Paused',
  away: 'Away',
}
const order: Record<LiveStatus, number> = { stuck: 0, coding: 1, recent: 2, away: 3 }

function exTitle(code: string | null) {
  if (!code) return null
  const r = findExercise(code)
  return r ? { title: r.exercise.title, sub: r.subStrand.code } : { title: code, sub: '' }
}

export function TeachLive() {
  const { profile } = useSession()
  const cls = useClassData(profile)
  const { data, error, updatedAt, realtime } = useClassLive(cls.current?.id ?? null, cls.sample)
  const now = useNow(5000) + (data?.skew ?? 0)
  const [open, setOpen] = useState<LiveLearner | null>(null)

  const learners = useMemo(() => {
    const list = (data?.learners ?? []).map((l) => ({ l, s: liveStatus(l, now) }))
    list.sort((a, b) => order[a.s] - order[b.s] || (b.l.activeAt ?? '').localeCompare(a.l.activeAt ?? '') || a.l.name.localeCompare(b.l.name))
    return list
  }, [data, now])
  const count = (s: LiveStatus) => learners.filter((x) => x.s === s).length
  const passedRecently = useMemo(() => new Set((data?.feed ?? []).filter((f) => f.score >= 100 && now - new Date(f.at).getTime() < 30 * 60_000).map((f) => f.learner)).size, [data, now])
  const names = useMemo(() => new Map((data?.learners ?? []).map((l) => [l.id, l.name])), [data])
  const openRow = open && data?.learners.find((l) => l.id === open.id)

  return (
    <AppShell wide>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            Live lesson
            <span className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-semibold', realtime ? 'bg-tick-wash text-tick' : 'bg-paper text-ink-3')}>
              <span className={clsx('size-2 rounded-full', realtime ? 'bg-tick pulse-dot' : 'bg-rule-strong')} />
              {realtime ? 'Live' : 'Connecting'}
            </span>
          </span>
        }
        lead={cls.sample ? 'A sample class working through 3.4 Control Structures. It changes every few seconds so you can see how a real lesson looks.' : 'Who is coding, who is stuck and what the class keeps getting wrong, updated as your learners run and submit.'}
      >
        <div className="flex items-center gap-3">
          {cls.classes.length > 1 && (
            <select className="field h-10 w-auto pr-8" value={cls.current?.id} onChange={(e) => cls.select(e.target.value)} aria-label="Class">
              {cls.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          {updatedAt && <span className="text-[12.5px] text-ink-3">Updated {ago(new Date(updatedAt).toISOString(), Date.now())}</span>}
        </div>
      </PageHeader>

      {error && <p role="alert" className="mb-6 rounded-xl bg-cross-wash text-margin px-4 py-3 text-[14px]">{error}</p>}

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7" aria-label="Class right now">
        <Tally value={count('coding')} label="Coding now" tone="pen" />
        <Tally value={count('stuck')} label="Stuck" tone="margin" note="3 or more failed submits in 30 min" />
        <Tally value={passedRecently} label="Passed something" tone="tick" note="In the last 30 minutes" />
        <Tally value={count('away') + count('recent')} label="Paused or away" tone="ink" />
      </section>

      {!data && !error ? (
        <p className="text-ink-3">Loading your class…</p>
      ) : learners.length === 0 ? (
        <div className="ruled rounded-[var(--radius-card)] border border-rule pl-[60px] pr-6 py-8">
          <h2 className="text-[20px] font-bold">No learners in this class yet</h2>
          <p className="mt-1.5 text-ink-2">Share the class code {cls.current?.joinCode} and they’ll appear here as soon as they start coding.</p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <div className="xl:hidden">
            <Mistakes data={data!} />
          </div>
          <section aria-label="Learners">
            <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {learners.map(({ l, s }) => (
                <li key={l.id}>
                  <SeatCard l={l} s={s} now={now} onOpen={() => setOpen(l)} />
                </li>
              ))}
            </ul>
          </section>

          <aside className="space-y-5">
            <div className="hidden xl:block">
              <Mistakes data={data!} />
            </div>

            <section className="card" aria-label="Activity">
              <h2 className="text-[15px] font-bold px-5 pt-4 pb-2 flex items-center gap-2">
                <Radio size={16} className="text-pen" aria-hidden /> Submissions
              </h2>
              {data!.feed.length === 0 ? (
                <p className="px-5 pb-5 text-[13.5px] text-ink-3">Submissions from the last 3 hours appear here.</p>
              ) : (
                <ul className="max-h-[420px] overflow-y-auto divide-y divide-rule">
                  {data!.feed.slice(0, 30).map((f, i) => {
                    const e = exTitle(f.exercise)
                    return (
                      <li key={f.learner + f.at + i} className="px-5 py-2.5 flex items-center gap-3 feed-in">
                        <span className={clsx('w-11 text-right text-[13.5px] font-bold tabular-nums', f.score >= 100 ? 'text-tick' : 'text-margin')}>{f.score}%</span>
                        <span className="flex-1 min-w-0">
                          <span className="block text-[13.5px] font-medium truncate">{names.get(f.learner) ?? 'A learner'}</span>
                          <span className="block text-[12px] text-ink-3 truncate">
                            {f.cat && <b className="text-ae font-semibold">CAT </b>}
                            {e?.title}
                          </span>
                        </span>
                        <span className="text-[12px] text-ink-3 whitespace-nowrap">{ago(f.at, now)}</span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </aside>
        </div>
      )}

      {openRow && <CodeDrawer l={openRow} now={now} sample={cls.sample} onClose={() => setOpen(null)} />}
    </AppShell>
  )
}

function Mistakes({ data }: { data: LiveData }) {
  return (
    <section className="ruled-soft rounded-[var(--radius-card)] border border-rule pl-[52px] pr-5 py-4" aria-label="Common mistakes">
      <h2 className="text-[16px] font-bold flex items-center gap-2">
        <Lightbulb size={17} className="text-ae" aria-hidden /> Teach this now
      </h2>
      <p className="text-[13px] text-ink-2 mt-0.5">Checks the class is still failing, most learners first.</p>
      {data.mistakes.length === 0 ? (
        <p className="hand text-[22px] text-tick mt-3 leading-tight">Nothing common yet. Good going!</p>
      ) : (
        <ol className="mt-3 space-y-3">
          {data.mistakes.map((m) => {
            const e = exTitle(m.exercise)
            const pct = Math.round((m.learners / Math.max(1, data.learners.length)) * 100)
            return (
              <li key={m.exercise + m.check}>
                <div className="flex items-baseline gap-2">
                  <span className="hand text-[26px] leading-none text-margin w-7 shrink-0 tabular-nums">{m.learners}</span>
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold leading-snug">
                      {m.check}
                      {m.hidden && <span className="ml-1.5 text-[11.5px] font-medium text-ink-3 align-middle">(hidden check)</span>}
                    </p>
                    <p className="text-[12.5px] text-ink-3">
                      {e?.sub} {e?.title}, {m.learners === 1 ? '1 learner' : `${m.learners} learners`} ({pct}%)
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

function Tally({ value, label, note, tone }: { value: number; label: string; note?: string; tone: 'pen' | 'margin' | 'tick' | 'ink' }) {
  return (
    <div className="card px-4 py-3.5">
      <p className={clsx('text-[30px] font-bold leading-none tabular-nums', { pen: 'text-pen', margin: 'text-margin', tick: 'text-tick', ink: 'text-ink-2' }[tone])}>{value}</p>
      <p className="mt-1.5 text-[13.5px] font-semibold">{label}</p>
      {note && <p className="text-[12px] text-ink-3 leading-snug">{note}</p>}
    </div>
  )
}

function SeatCard({ l, s, now, onOpen }: { l: LiveLearner; s: LiveStatus; now: number; onOpen: () => void }) {
  const e = exTitle(l.exercise)
  const passed = l.best >= 100
  return (
    <button
      onClick={onOpen}
      className={clsx(
        'w-full text-left rounded-[14px] border bg-sheet px-4 py-3.5 transition-colors hover:border-pen focus-visible:border-pen',
        s === 'stuck' ? 'border-margin/50 shadow-[inset_4px_0_0_var(--color-margin)]' : 'border-rule',
        s === 'away' && 'opacity-60',
      )}
      aria-label={`${l.name}, ${statusText[s]}. Open their code`}
    >
      <div className="flex items-center gap-2">
        <span className={clsx('size-2.5 rounded-full shrink-0', { stuck: 'bg-margin', coding: 'bg-pen pulse-dot', recent: 'bg-rule-strong', away: 'bg-rule' }[s])} aria-hidden />
        <span className="font-semibold text-[15px] truncate">{l.name}</span>
        <span className={clsx('ml-auto text-[12px] font-semibold whitespace-nowrap', s === 'stuck' ? 'text-margin' : s === 'coding' ? 'text-pen' : 'text-ink-3')}>
          {s === 'away' || s === 'recent' ? ago(l.activeAt, now) : statusText[s]}
        </span>
      </div>
      {e ? (
        <>
          <p className="mt-1.5 text-[13.5px] text-ink-2 truncate">
            <span className="font-mono text-[12px] text-ink-3 mr-1.5">{e.sub}</span>
            {e.title}
          </p>
          <div className="mt-2 flex items-center gap-3 text-[12.5px] text-ink-3 tabular-nums">
            <span>{l.runs} run{l.runs === 1 ? '' : 's'}</span>
            <span>{l.submits} submit{l.submits === 1 ? '' : 's'}</span>
            {l.hints > 0 && <span className="text-ae">{l.hints} hint{l.hints === 1 ? '' : 's'}</span>}
            <span className={clsx('ml-auto font-bold text-[13px]', passed ? 'text-tick' : l.lastScore != null ? 'text-margin' : 'text-ink-3')}>
              {passed ? 'Passed' : l.lastScore != null ? `${l.lastScore}%` : 'Not submitted'}
            </span>
          </div>
          {!passed && l.failing.length > 0 && (
            <p className="mt-2 text-[12.5px] text-margin leading-snug line-clamp-2">
              Failing: {l.failing.slice(0, 2).join('; ')}
            </p>
          )}
        </>
      ) : (
        <p className="mt-1.5 text-[13.5px] text-ink-3">Hasn’t started an exercise yet</p>
      )}
    </button>
  )
}

/** The code a learner last ran or submitted, refreshed as they work. */
function CodeDrawer({ l, now, sample, onClose }: { l: LiveLearner; now: number; sample: boolean; onClose: () => void }) {
  const e = l.exercise ? findExercise(l.exercise) : null
  const [code, setCode] = useState<string | null>(null)
  useEffect(() => {
    if (!l.exercise) return setCode('')
    if (sample) return setCode(e?.exercise.starter ?? '')
    supabase!
      .from('attempts')
      .select('last_code')
      .eq('learner_id', l.id)
      .eq('exercise_code', l.exercise)
      .maybeSingle()
      .then(({ data }) => setCode(data?.last_code ?? ''))
  }, [l.id, l.exercise, l.activeAt, sample, e])

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => ev.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${l.name}'s code`}>
      <button className="absolute inset-0 bg-ink/25 backdrop-blur-[1px]" onClick={onClose} aria-label="Close" />
      <div className="absolute right-0 inset-y-0 w-full max-w-[560px] bg-sheet border-l border-rule shadow-2xl flex flex-col">
        <div className="flex items-start gap-3 px-6 pt-6 pb-4 border-b border-rule">
          <div className="flex-1 min-w-0">
            <h2 className="text-[22px] font-bold leading-tight">{l.name}</h2>
            <p className="text-[13.5px] text-ink-2 mt-0.5 truncate">
              {e ? `${e.subStrand.code} ${e.exercise.title}` : 'No exercise yet'} · active {ago(l.activeAt, now)}
            </p>
          </div>
          <button className="btn btn-ghost h-9 px-2" onClick={onClose} aria-label="Close" autoFocus>
            <X size={18} aria-hidden />
          </button>
        </div>
        <div className="px-6 py-3 flex items-center gap-2 text-[13px] text-ink-2 border-b border-rule">
          <Eye size={15} aria-hidden /> The code they last ran or submitted. It updates when they press Run again.
        </div>
        <div className="flex-1 min-h-0 overflow-auto">
          {code === null ? <p className="p-6 text-ink-3">Loading…</p> : code === '' ? <p className="p-6 text-ink-3">Nothing run yet.</p> : <CodeEditor value={code} readOnly label={`${l.name}'s code`} className="bg-sheet" />}
        </div>
        {l.failing.length > 0 && l.best < 100 && (
          <div className="px-6 py-4 border-t border-rule">
            <h3 className="text-[13.5px] font-bold">Failing in their last submission</h3>
            <ul className="mt-1.5 space-y-1">
              {l.failing.map((f) => (
                <li key={f} className="hand text-[21px] leading-tight text-margin">
                  ✗ {f}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
