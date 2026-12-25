import { Link, useNavigate, useParams } from '@tanstack/react-router'
import clsx from 'clsx'
import { AlertTriangle, ChevronLeft, Clock, Download, Lock, Plus, Play, Square, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { AppShell } from '../components/AppShell'
import { PageHeader } from '../components/ui'
import { exercisesOf, findExercise, labSubStrands } from '../content'
import { catTotal, mmss, sittingState, useCatResults, useCats, type CatStatus } from '../lib/cats'
import { useClassData } from '../lib/classData'
import { useNow } from '../lib/live'
import { useSession } from '../lib/session'

const statusChip: Record<CatStatus, { text: string; cls: string }> = {
  draft: { text: 'Draft', cls: 'bg-paper text-ink-2 border border-rule' },
  open: { text: 'Open now', cls: 'bg-tick-wash text-tick' },
  closed: { text: 'Closed', cls: 'bg-pen-wash text-pen' },
}

export function TeachCats() {
  const { profile } = useSession()
  const cls = useClassData(profile)
  const { cats, error, create } = useCats(cls.current?.id ?? null, cls.sample)
  const [creating, setCreating] = useState(false)
  const navigate = useNavigate()

  return (
    <AppShell wide>
      <PageHeader title="CATs" lead="Timed tests your class sits in the lab. Hints are switched off, the clock is kept by the server, and every answer is marked with the hidden checks.">
        <div className="flex items-center gap-2">
          {cls.classes.length > 1 && (
            <select className="field h-10 w-auto pr-8" value={cls.current?.id} onChange={(e) => cls.select(e.target.value)} aria-label="Class">
              {cls.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          {!cls.sample && cls.current && !creating && (
            <button className="btn btn-pen" onClick={() => setCreating(true)}>
              <Plus size={16} aria-hidden /> New CAT
            </button>
          )}
        </div>
      </PageHeader>

      {cls.sample && (
        <p className="mb-6 rounded-xl border border-rule bg-sheet px-4 py-3 text-[14px] text-ink-2">
          This is a sample CAT from the sample class. With your school connected you can set CATs for your own classes.
        </p>
      )}
      {error && <p role="alert" className="mb-6 rounded-xl bg-cross-wash text-margin px-4 py-3 text-[14px]">{error}</p>}
      {creating && cls.current && (
        <NewCat
          className={cls.current.name}
          onCancel={() => setCreating(false)}
          onCreate={async (c) => {
            const made = await create(c)
            setCreating(false)
            navigate({ to: '/teach/cats/$id', params: { id: made.id } })
          }}
        />
      )}

      {!cats ? (
        <p className="text-ink-3">Loading…</p>
      ) : cats.length === 0 && !creating ? (
        <div className="ruled rounded-[var(--radius-card)] border border-rule pl-[60px] pr-6 py-8">
          <h2 className="text-[20px] font-bold">No CATs yet</h2>
          <p className="mt-1.5 text-ink-2 max-w-[56ch]">Pick a few exercises, set the time, and open it when your class is ready. Learners see it on their home page and the results fill in here as they submit.</p>
          {!cls.sample && (
            <button className="btn btn-pen mt-4" onClick={() => setCreating(true)}>
              <Plus size={16} aria-hidden /> New CAT
            </button>
          )}
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {cats.map((c) => (
            <li key={c.id}>
              <Link to="/teach/cats/$id" params={{ id: c.id }} className="card block px-5 py-4 hover:border-pen transition-colors">
                <div className="flex items-center gap-2">
                  <span className={clsx('rounded-full px-2.5 py-0.5 text-[12px] font-semibold', statusChip[c.status].cls)}>{statusChip[c.status].text}</span>
                  <span className="ml-auto text-[12.5px] text-ink-3">{new Date(c.openedAt ?? c.createdAt).toLocaleDateString('en-KE', { dateStyle: 'medium' })}</span>
                </div>
                <h2 className="mt-2 text-[18px] font-bold">{c.title}</h2>
                <p className="text-[13.5px] text-ink-2 mt-0.5">
                  {c.exercises.length} question{c.exercises.length === 1 ? '' : 's'} · {c.durationMin} minutes
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}

const DURATIONS = [15, 20, 30, 40, 60, 80]

function NewCat({ className, onCancel, onCreate }: { className: string; onCancel: () => void; onCreate: (c: { title: string; exercises: string[]; durationMin: number; open: boolean }) => Promise<void> }) {
  const subs = labSubStrands()
  const [title, setTitle] = useState('CAT 1')
  const [duration, setDuration] = useState(30)
  const [picked, setPicked] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((c) => c !== code) : p.length >= 10 ? p : [...p, code]))

  async function submit(open: boolean, e?: FormEvent) {
    e?.preventDefault()
    if (!picked.length) return setError('Pick at least one question.')
    setBusy(true)
    setError(null)
    try {
      await onCreate({ title, exercises: picked, durationMin: duration, open })
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setBusy(false)
    }
  }

  return (
    <form onSubmit={(e) => submit(false, e)} className="card p-5 sm:p-6 mb-8">
      <h2 className="text-[20px] font-bold">New CAT for {className}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_220px]">
        <label>
          <span className="block text-[13.5px] font-semibold mb-1.5">Title</span>
          <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required />
        </label>
        <label>
          <span className="block text-[13.5px] font-semibold mb-1.5">Time allowed</span>
          <select className="field" value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
            {DURATIONS.map((d) => (
              <option key={d} value={d}>
                {d} minutes
              </option>
            ))}
          </select>
        </label>
      </div>

      <fieldset className="mt-6">
        <legend className="text-[13.5px] font-semibold">
          Questions <span className="font-normal text-ink-3">({picked.length} picked, up to 10)</span>
        </legend>
        <div className="mt-2 grid gap-4 lg:grid-cols-2">
          {subs.map(({ subStrand }) => (
            <div key={subStrand.code} className="rounded-xl border border-rule">
              <p className="px-4 py-2.5 border-b border-rule text-[14px] font-semibold">
                <span className="font-mono text-ink-3 mr-2">{subStrand.code}</span>
                {subStrand.title}
              </p>
              <ul className="py-1">
                {exercisesOf(subStrand).map((ex) => (
                  <li key={ex.code}>
                    <label className="flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-paper">
                      <input type="checkbox" className="size-4 accent-[var(--color-pen)]" checked={picked.includes(ex.code)} onChange={() => toggle(ex.code)} />
                      <span className="flex-1 text-[14px]">{ex.title}</span>
                      {ex.difficulty === 'challenge' && <span className="text-[11.5px] font-semibold text-ae">Challenge</span>}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </fieldset>

      {error && <p role="alert" className="mt-4 text-[14px] text-margin">{error}</p>}
      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" className="btn btn-pen" disabled={busy} onClick={() => submit(true)}>
          <Play size={15} aria-hidden /> Create and open now
        </button>
        <button className="btn btn-line" disabled={busy}>
          Save as draft
        </button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
      <p className="mt-3 text-[12.5px] text-ink-3">Questions are locked once the CAT opens. Each learner’s clock starts when they press Start.</p>
    </form>
  )
}

// ---------- Results ----------

export function TeachCatResults() {
  const { id } = useParams({ from: '/teach/cats/$id' })
  const { profile } = useSession()
  const sample = id === 'sample-cat' || profile?.mode !== 'connected'
  const { cat, rows, skew, error, setStatus, remove } = useCatResults(id, sample)
  const now = useNow(1000) + skew
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState<'close' | 'delete' | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const summary = useMemo(() => {
    const s = { 'not-started': 0, sitting: 0, finished: 0 }
    for (const r of rows ?? []) s[sittingState(r, now)]++
    return s
  }, [rows, now])
  const avg = useMemo(() => {
    const sat = (rows ?? []).filter((r) => r.startedAt)
    return sat.length && cat ? Math.round(sat.reduce((a, r) => a + catTotal(r.best, cat.exercises), 0) / sat.length) : null
  }, [rows, cat])

  async function act(fn: () => Promise<void>) {
    setActionError(null)
    try {
      await fn()
    } catch (e) {
      setActionError(e instanceof Error ? e.message : String(e))
    }
    setConfirm(null)
  }

  function csv() {
    if (!cat || !rows) return
    const head = ['Adm. no', 'Learner', ...cat.exercises.map((e, i) => `Q${i + 1} ${findExercise(e)?.exercise.title ?? e}`), 'Total %', 'Status', 'Left page']
    const lines = rows.map((r) => [r.adm ?? '', r.name, ...cat.exercises.map((e) => (r.best[e] ?? '').toString()), r.startedAt ? String(catTotal(r.best, cat.exercises)) : '', sittingState(r, now), String(r.leftPage)])
    const text = [head, ...lines].map((l) => l.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' }))
    a.download = `${cat.title.replace(/[^\w ]+/g, '').trim() || 'CAT'} results.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  if (error) return <AppShell><p role="alert" className="rounded-xl bg-cross-wash text-margin px-4 py-3">{error}</p></AppShell>
  if (!cat || !rows) return <AppShell><p className="text-ink-3">Loading…</p></AppShell>

  return (
    <AppShell wide>
      <Link to="/teach/cats" className="btn btn-ghost -ml-3 h-9 px-2.5 text-[14px] mb-3">
        <ChevronLeft size={17} aria-hidden /> All CATs
      </Link>
      <PageHeader
        title={cat.title}
        lead={`${cat.exercises.length} question${cat.exercises.length === 1 ? '' : 's'} · ${cat.durationMin} minutes each learner · ${statusChip[cat.status].text.toLowerCase()}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button className="btn btn-line" onClick={csv}>
            <Download size={15} aria-hidden /> Download CSV
          </button>
          {!sample && cat.status === 'draft' && (
            <button className="btn btn-pen" onClick={() => act(() => setStatus('open'))}>
              <Play size={15} aria-hidden /> Open CAT
            </button>
          )}
          {!sample && cat.status === 'open' && (
            <button className={clsx('btn', confirm === 'close' ? 'bg-margin text-white' : 'btn-line')} onClick={() => (confirm === 'close' ? act(() => setStatus('closed')) : setConfirm('close'))}>
              <Square size={14} aria-hidden /> {confirm === 'close' ? 'Click again: end it for everyone' : 'Close CAT'}
            </button>
          )}
          {!sample && cat.status === 'draft' && (
            <button
              className={clsx('btn', confirm === 'delete' ? 'bg-margin text-white' : 'btn-ghost')}
              onClick={() => (confirm === 'delete' ? act(async () => { await remove(); navigate({ to: '/teach/cats' }) }) : setConfirm('delete'))}
            >
              <Trash2 size={15} aria-hidden /> {confirm === 'delete' ? 'Click again to delete' : 'Delete'}
            </button>
          )}
        </div>
      </PageHeader>
      {actionError && <p role="alert" className="mb-5 rounded-xl bg-cross-wash text-margin px-4 py-3 text-[14px]">{actionError}</p>}
      {cat.status === 'draft' && <p className="mb-6 rounded-xl border border-rule bg-sheet px-4 py-3 text-[14px] text-ink-2">Learners can’t see this CAT until you open it.</p>}

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
        <Tile value={summary.sitting} label="Sitting now" tone="pen" />
        <Tile value={summary.finished} label="Finished" tone="tick" />
        <Tile value={summary['not-started']} label="Not started" tone="ink" />
        <Tile value={avg == null ? '–' : `${avg}%`} label="Class average" tone="ink" note="Of learners who started" />
      </section>

      <section className="card overflow-hidden" aria-label="Results">
        <div className="overflow-x-auto">
          <table className="w-full text-[14px] border-collapse">
            <thead>
              <tr className="text-left text-ink-2">
                <th className="font-semibold px-5 py-2.5 sticky left-0 bg-sheet">Learner</th>
                <th className="font-semibold px-3 py-2.5">Status</th>
                {cat.exercises.map((e, i) => (
                  <th key={e} className="font-semibold px-2 py-2.5 text-center w-[72px]" title={findExercise(e)?.exercise.title}>
                    Q{i + 1}
                  </th>
                ))}
                <th className="font-semibold px-4 py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const st = sittingState(r, now)
                const total = catTotal(r.best, cat.exercises)
                return (
                  <tr key={r.id} className="border-t border-rule">
                    <td className="px-5 py-2.5 sticky left-0 bg-sheet">
                      <span className="font-medium">{r.name}</span>
                      <span className="block text-[12px] text-ink-3 font-mono">{r.adm}</span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {st === 'sitting' ? (
                        <span className="inline-flex items-center gap-1.5 text-pen font-semibold text-[13px]">
                          <Clock size={13} aria-hidden /> {mmss(new Date(r.endsAt!).getTime() - now)} left
                        </span>
                      ) : st === 'finished' ? (
                        <span className="text-tick font-semibold text-[13px]">Finished</span>
                      ) : (
                        <span className="text-ink-3 text-[13px]">Not started</span>
                      )}
                      {r.leftPage > 0 && (
                        <span className="ml-2 inline-flex items-center gap-1 text-[12px] text-ae font-semibold" title="Times the learner switched away from the CAT page">
                          <AlertTriangle size={12} aria-hidden /> Left page {r.leftPage}×
                        </span>
                      )}
                    </td>
                    {cat.exercises.map((e) => {
                      const v = r.best[e]
                      return (
                        <td key={e} className="px-2 py-2 text-center">
                          <span className={clsx('inline-grid place-items-center w-[56px] h-8 rounded-lg text-[13px] font-bold tabular-nums', v == null ? 'border border-dashed border-rule-strong text-ink-3 font-normal' : v >= 100 ? 'bg-tick text-white' : v >= 50 ? 'bg-amber-wash text-ae' : 'bg-cross-wash text-margin')}>
                            {v == null ? '·' : `${v}%`}
                          </span>
                        </td>
                      )
                    })}
                    <td className="px-4 py-2.5 text-right font-bold tabular-nums">{r.startedAt ? `${total}%` : '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-rule text-[12.5px] text-ink-2 space-y-1">
          {cat.exercises.map((e, i) => (
            <p key={e}>
              <b>Q{i + 1}</b> {findExercise(e)?.exercise.title ?? e}
            </p>
          ))}
          <p className="pt-1 text-ink-3 flex items-center gap-1.5">
            <Lock size={12} aria-hidden /> Scores are each learner’s best submission per question, marked on the server with hidden checks. Answers after a learner’s time runs out are refused.
          </p>
        </div>
      </section>
    </AppShell>
  )
}

function Tile({ value, label, note, tone }: { value: number | string; label: string; note?: string; tone: 'pen' | 'tick' | 'ink' }) {
  return (
    <div className="card px-4 py-3.5">
      <p className={clsx('text-[30px] font-bold leading-none tabular-nums', tone === 'pen' ? 'text-pen' : tone === 'tick' ? 'text-tick' : 'text-ink')}>{value}</p>
      <p className="mt-1.5 text-[13.5px] font-semibold">{label}</p>
      {note && <p className="text-[12px] text-ink-3">{note}</p>}
    </div>
  )
}

