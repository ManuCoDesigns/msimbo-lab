import clsx from 'clsx'
import { Check, Copy, Plus, X } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { AppShell } from '../components/AppShell'
import { LevelBadge, PageHeader } from '../components/ui'
import { labSubStrands } from '../content'
import { LEVELS, type CbcLevel } from '../lib/cbc'
import { daysSince, useClassData, type LearnerRow } from '../lib/classData'
import { useSession } from '../lib/session'
import { supabase } from '../lib/supabase'
import { findExercise } from '../content'
import { CodeEditor } from '../components/CodeEditor'

const cellTone: Record<CbcLevel, string> = {
  EE: 'bg-ee text-white',
  ME: 'bg-me text-white',
  AE: 'bg-ae text-white',
  BE: 'bg-be text-white',
}

type Sort = 'name' | 'attention'

export function TeachDashboard() {
  const { profile } = useSession()
  const data = useClassData(profile)
  const subs = labSubStrands()
  const [open, setOpen] = useState<LearnerRow | null>(null)
  const [sort, setSort] = useState<Sort>('attention')
  const [copied, setCopied] = useState(false)
  const [creating, setCreating] = useState(false)
  const [staffCode, setStaffCode] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase || profile?.role !== 'admin' || !profile.schoolId) return
    supabase.from('schools').select('staff_code').eq('id', profile.schoolId).single().then(({ data }) => setStaffCode(data?.staff_code ?? null))
  }, [profile])

  const attention = (r: LearnerRow) => {
    const be = r.cells.filter((c) => c.level === 'BE').length
    const idle = (daysSince(r.lastActive) ?? 99) >= 7 ? 1 : 0
    return be * 2 + idle
  }

  const rows = useMemo(() => {
    const list = [...data.rows]
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
    else list.sort((a, b) => attention(b) - attention(a) || a.name.localeCompare(b.name))
    return list
  }, [data.rows, sort])

  const activeWeek = data.rows.filter((r) => (daysSince(r.lastActive) ?? 99) < 7).length
  const stuck = useMemo(() => {
    // The sub-strand with the most learners below expectations, among those started.
    let best: { code: string; title: string; count: number } | null = null
    for (const { subStrand } of subs) {
      const count = data.rows.filter((r) => r.cells.find((c) => c.subStrand === subStrand.code)?.level === 'BE').length
      if (count > 0 && (!best || count > best.count)) best = { code: subStrand.code, title: subStrand.title, count }
    }
    return best
  }, [data.rows, subs])
  const needs = rows.filter((r) => attention(r) > 0).slice(0, 5)

  async function copyCode() {
    if (!data.current) return
    await navigator.clipboard?.writeText(data.current.joinCode).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <AppShell wide>
      <PageHeader
        title={data.current?.name ?? 'My class'}
        lead={data.sample ? 'A sample Grade 10 class, so you can see how the dashboard works before your learners join.' : 'Each square is a learner’s CBC level for a sub-strand, worked out from their best scores.'}
      >
        <div className="flex flex-wrap items-center gap-2">
          {data.classes.length > 1 && (
            <select className="field h-10 w-auto pr-8" value={data.current?.id} onChange={(e) => data.select(e.target.value)} aria-label="Class">
              {data.classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          {data.current && (
            <button className="btn btn-line" onClick={copyCode} title="Learners type this code when they create their account">
              {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
              Class code <span className="font-mono tracking-widest">{data.current.joinCode}</span>
            </button>
          )}
          {!data.sample && (
            <button className="btn btn-pen" onClick={() => setCreating(true)}>
              <Plus size={16} aria-hidden /> New class
            </button>
          )}
        </div>
      </PageHeader>

      {staffCode && (
        <p className="mb-6 rounded-xl border border-rule bg-sheet px-4 py-3 text-[14px] text-ink-2">
          Other teachers join your school with the staff code <b className="font-mono tracking-widest text-ink">{staffCode}</b>. Learners never need it.
        </p>
      )}
      {data.error && <p role="alert" className="mb-6 rounded-xl bg-cross-wash text-margin px-4 py-3 text-[14px]">{data.error}</p>}
      {creating && <NewClass onClose={() => setCreating(false)} create={data.createClass} />}

      {!data.loading && data.classes.length === 0 && !data.sample ? (
        <div className="ruled rounded-[var(--radius-card)] border border-rule pl-[60px] pr-6 py-8">
          <h2 className="text-[20px] font-bold">Create your first class</h2>
          <p className="mt-1.5 text-ink-2 max-w-[52ch]">You’ll get a class code to write on the board. Learners use it once to create their account and join.</p>
          <button className="btn btn-pen mt-4" onClick={() => setCreating(true)}>
            <Plus size={16} aria-hidden /> New class
          </button>
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3 mb-8">
            <Stat label="Learners" value={String(data.rows.length)} note={data.rows.length ? `${activeWeek} coded in the last 7 days` : 'Share the class code to get started'} />
            <Stat label="Below expectations" value={String(data.rows.filter((r) => r.cells.some((c) => c.level === 'BE')).length)} note="Learners with a BE in at least one sub-strand" />
            <Stat label="Hardest sub-strand right now" value={stuck ? stuck.code : '–'} note={stuck ? `${stuck.title}: ${stuck.count} learners at BE` : 'No one is below expectations'} />
          </section>

          <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
            <section className="card overflow-hidden" aria-label="Class levels by sub-strand">
              <div className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-b border-rule">
                <h2 className="text-[16px] font-bold">Levels by sub-strand</h2>
                <div className="ml-auto flex items-center gap-1 text-[13px]">
                  <span className="text-ink-3 mr-1">Sort</span>
                  {(['attention', 'name'] as const).map((s) => (
                    <button key={s} onClick={() => setSort(s)} className={clsx('h-8 px-2.5 rounded-lg font-semibold', sort === s ? 'bg-pen-wash text-pen' : 'text-ink-2 hover:bg-paper')}>
                      {s === 'attention' ? 'Needs help first' : 'Name'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-[14px] border-collapse">
                  <thead>
                    <tr className="text-left text-ink-2">
                      <th className="font-semibold px-5 py-2.5 sticky left-0 bg-sheet">Learner</th>
                      {subs.map(({ subStrand }) => (
                        <th key={subStrand.code} className="font-semibold px-1 py-2.5 text-center w-[64px]" title={subStrand.title}>
                          {subStrand.code}
                        </th>
                      ))}
                      <th className="font-semibold px-4 py-2.5 text-right whitespace-nowrap">Last coded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => {
                      const d = daysSince(r.lastActive)
                      return (
                        <tr key={r.id} className="border-t border-rule hover:bg-paper/70 cursor-pointer" onClick={() => setOpen(r)}>
                          <td className="px-5 py-2 sticky left-0 bg-inherit">
                            <button className="text-left font-medium hover:text-pen" onClick={(e) => { e.stopPropagation(); setOpen(r) }}>
                              {r.name}
                            </button>
                            <span className="block text-[12px] text-ink-3 font-mono">{r.admissionNo}</span>
                          </td>
                          {subs.map(({ subStrand }) => {
                            const c = r.cells.find((x) => x.subStrand === subStrand.code)
                            return (
                              <td key={subStrand.code} className="px-1 py-1.5 text-center">
                                <span
                                  className={clsx('inline-grid place-items-center w-[52px] h-9 rounded-lg text-[13px] font-bold', c?.level ? cellTone[c.level] : 'border border-dashed border-rule-strong text-ink-3 font-normal')}
                                  title={c?.level ? `${subStrand.title}: ${LEVELS[c.level].name}, average ${c.average}%, ${c.attempted}/${c.total} attempted` : `${subStrand.title}: not started`}
                                >
                                  {c?.level ?? '·'}
                                </span>
                              </td>
                            )
                          })}
                          <td className={clsx('px-4 py-2 text-right whitespace-nowrap tabular-nums', d != null && d >= 7 ? 'text-margin font-semibold' : 'text-ink-2')}>
                            {d == null ? 'Never' : d === 0 ? 'Today' : d === 1 ? 'Yesterday' : `${d} days ago`}
                          </td>
                        </tr>
                      )
                    })}
                    {rows.length === 0 && (
                      <tr>
                        <td colSpan={subs.length + 2} className="px-5 py-10 text-center text-ink-3">
                          No learners yet. Share the class code {data.current?.joinCode} with your class.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <Legend />
            </section>

            <aside className="space-y-4">
              <div className="card p-5">
                <h2 className="text-[15px] font-bold">Needs attention</h2>
                {needs.length === 0 ? (
                  <p className="mt-2 text-[14px] text-ink-2">Everyone is coding and no one is below expectations.</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {needs.map((r) => {
                      const be = r.cells.filter((c) => c.level === 'BE').map((c) => c.subStrand)
                      const d = daysSince(r.lastActive)
                      return (
                        <li key={r.id}>
                          <button className="text-left w-full group" onClick={() => setOpen(r)}>
                            <span className="block text-[14px] font-semibold group-hover:text-pen">{r.name}</span>
                            <span className="block text-[13px] text-ink-2">
                              {be.length > 0 && `Below expectations in ${be.join(', ')}`}
                              {be.length > 0 && d != null && d >= 7 && '. '}
                              {d != null && d >= 7 && `No coding for ${d} days`}
                            </span>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
              <div className="card p-5 text-[13.5px] text-ink-2 leading-relaxed">
                <h2 className="text-[15px] font-bold text-ink">How levels are worked out</h2>
                <p className="mt-2">
                  EE needs an average of 80% or more and a passed challenge exercise. ME is 65% or more, AE is 40% or more. Fewer than half the exercises attempted is BE. Relying on hints for most passes holds a learner at AE.
                </p>
              </div>
            </aside>
          </div>
        </>
      )}

      {open && <LearnerDrawer row={open} onClose={() => setOpen(null)} connected={!data.sample} />}
    </AppShell>
  )
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="card px-5 py-4">
      <p className="text-[13.5px] text-ink-2 font-medium">{label}</p>
      <p className="mt-1 text-[28px] font-bold leading-tight">{value}</p>
      <p className="mt-0.5 text-[12.5px] text-ink-3">{note}</p>
    </div>
  )
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3 border-t border-rule text-[12.5px] text-ink-2">
      {(Object.keys(LEVELS) as CbcLevel[]).map((l) => (
        <span key={l} className="flex items-center gap-1.5">
          <span className={clsx('size-3 rounded-[4px]', cellTone[l].split(' ')[0])} />
          {l} {LEVELS[l].short}
        </span>
      ))}
      <span className="flex items-center gap-1.5">
        <span className="size-3 rounded-[4px] border border-dashed border-rule-strong" /> Not started
      </span>
    </div>
  )
}

function LearnerDrawer({ row, onClose, connected }: { row: LearnerRow; onClose: () => void; connected: boolean }) {
  const subs = labSubStrands()
  const d = daysSince(row.lastActive)
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={row.name}>
      <button className="absolute inset-0 bg-ink/25 backdrop-blur-[1px]" onClick={onClose} aria-label="Close" />
      <div className="absolute right-0 inset-y-0 w-full max-w-[440px] bg-sheet border-l border-rule shadow-2xl flex flex-col">
        <div className="flex items-start gap-3 px-6 pt-6 pb-4 border-b border-rule">
          <div className="flex-1">
            <h2 className="text-[22px] font-bold leading-tight">{row.name}</h2>
            <p className="text-[13.5px] text-ink-3 mt-0.5">
              Admission no. <span className="font-mono">{row.admissionNo}</span>. Last coded {d == null ? 'never' : d === 0 ? 'today' : `${d} day${d === 1 ? '' : 's'} ago`}.
            </p>
          </div>
          <button className="btn btn-ghost h-9 px-2" onClick={onClose} aria-label="Close" autoFocus>
            <X size={18} aria-hidden />
          </button>
        </div>
        <ul className="flex-1 overflow-y-auto divide-y divide-rule">
          {subs.map(({ subStrand }) => {
            const c = row.cells.find((x) => x.subStrand === subStrand.code)
            return (
              <li key={subStrand.code} className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[13px] text-ink-3 w-8">{subStrand.code}</span>
                  <span className="flex-1 font-semibold text-[14.5px]">{subStrand.title}</span>
                  <LevelBadge level={c?.level ?? null} full />
                </div>
                {c?.level && (
                  <p className="ml-11 mt-1 text-[13px] text-ink-2">
                    Average best score {c.average}%. Attempted {c.attempted} of {c.total} exercises.
                  </p>
                )}
              </li>
            )
          })}
          {connected && (
            <li className="px-6 py-5">
              <RecentWork learnerId={row.id} />
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}

interface Submission {
  id: string
  exercise_code: string
  code: string
  score: number
  submitted_at: string
}

/** A learner's latest submissions, with the teacher's comments. */
function RecentWork({ learnerId }: { learnerId: string }) {
  const [subs, setSubs] = useState<Submission[] | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [comments, setComments] = useState<Record<string, { line: number | null; body: string }[]>>({})
  const [draft, setDraft] = useState({ line: '', body: '' })

  useEffect(() => {
    supabase!
      .from('submissions')
      .select('id, exercise_code, code, score, submitted_at')
      .eq('learner_id', learnerId)
      .order('submitted_at', { ascending: false })
      .limit(10)
      .then(({ data }) => setSubs(data ?? []))
  }, [learnerId])

  async function openSub(id: string) {
    setOpenId(openId === id ? null : id)
    if (!comments[id]) {
      const { data } = await supabase!.from('code_comments').select('line, body').eq('submission_id', id).order('created_at')
      setComments((c) => ({ ...c, [id]: data ?? [] }))
    }
  }

  async function addComment(e: FormEvent) {
    e.preventDefault()
    if (!openId || !draft.body.trim()) return
    const { data: me } = await supabase!.auth.getUser()
    const line = draft.line ? Number(draft.line) : null
    const { error } = await supabase!.from('code_comments').insert({ submission_id: openId, line, body: draft.body.trim(), author_id: me.user!.id })
    if (!error) {
      setComments((c) => ({ ...c, [openId]: [...(c[openId] ?? []), { line, body: draft.body.trim() }] }))
      setDraft({ line: '', body: '' })
    }
  }

  if (!subs) return <p className="text-[13.5px] text-ink-3">Loading recent work…</p>
  return (
    <div>
      <h3 className="text-[14px] font-bold mb-2">Recent submissions</h3>
      {subs.length === 0 && <p className="text-[13.5px] text-ink-3">No submissions yet.</p>}
      <ul className="space-y-2">
        {subs.map((s) => (
          <li key={s.id} className="rounded-xl border border-rule overflow-hidden">
            <button className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-paper" onClick={() => openSub(s.id)} aria-expanded={openId === s.id}>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium truncate">{findExercise(s.exercise_code)?.exercise.title ?? s.exercise_code}</span>
                <span className="block text-[12px] text-ink-3">{new Date(s.submitted_at).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })}</span>
              </span>
              <span className={clsx('text-[13.5px] font-bold tabular-nums', Number(s.score) >= 100 ? 'text-tick' : 'text-margin')}>{Number(s.score)}%</span>
            </button>
            {openId === s.id && (
              <div className="border-t border-rule">
                <CodeEditor value={s.code} readOnly label="Submitted code" className="max-h-72 overflow-auto bg-sheet" />
                <ul className="px-3.5 py-2 space-y-1.5 border-t border-rule">
                  {(comments[s.id] ?? []).map((c, i) => (
                    <li key={i} className="hand text-[20px] leading-tight text-margin">
                      {c.line ? `Line ${c.line}: ` : ''}
                      {c.body}
                    </li>
                  ))}
                </ul>
                <form onSubmit={addComment} className="flex gap-2 p-3 border-t border-rule">
                  <input className="field h-9 w-16 text-[13px]" placeholder="Line" inputMode="numeric" value={draft.line} onChange={(e) => setDraft({ ...draft, line: e.target.value.replace(/\D/g, '') })} aria-label="Line number (optional)" />
                  <input className="field h-9 flex-1 text-[13.5px]" placeholder="Comment for the learner" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} aria-label="Comment" />
                  <button className="btn btn-pen h-9 px-3 text-[13.5px]">Add</button>
                </form>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function NewClass({ onClose, create }: { onClose: () => void; create: (name: string) => Promise<void> }) {
  const [name, setName] = useState('10 ')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      await create(name)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="card p-5 mb-6 flex flex-wrap items-end gap-3">
      <label className="flex-1 min-w-[220px]">
        <span className="block text-[13.5px] font-semibold mb-1.5">Class name</span>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 10 Blue" required autoFocus />
      </label>
      <button className="btn btn-pen h-11" disabled={busy}>
        Create class
      </button>
      <button type="button" className="btn btn-ghost h-11" onClick={onClose}>
        Cancel
      </button>
      {error && <p role="alert" className="w-full text-[14px] text-margin">{error}</p>}
    </form>
  )
}
