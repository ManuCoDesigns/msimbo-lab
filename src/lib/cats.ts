import { useCallback, useEffect, useState } from 'react'
import { allExercises } from '../content'
import { SAMPLE_NAMES } from './classData'
import { supabase } from './supabase'

export type CatStatus = 'draft' | 'open' | 'closed'

export interface Cat {
  id: string
  classId: string
  title: string
  exercises: string[]
  durationMin: number
  status: CatStatus
  openedAt: string | null
  closedAt: string | null
  createdAt: string
}

export interface CatResultRow {
  id: string
  name: string
  adm: string | null
  startedAt: string | null
  endsAt: string | null
  finishedAt: string | null
  leftPage: number
  best: Record<string, number>
  submits: number
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toCat = (r: any): Cat => ({
  id: r.id,
  classId: r.class_id,
  title: r.title,
  exercises: r.exercise_codes,
  durationMin: r.duration_min,
  status: r.status,
  openedAt: r.opened_at,
  closedAt: r.closed_at,
  createdAt: r.created_at,
})

/** A CAT's total: the average of the best score on each question (unanswered counts as 0). */
export function catTotal(best: Record<string, number>, exercises: string[]) {
  if (!exercises.length) return 0
  return Math.round(exercises.reduce((sum, e) => sum + Number(best[e] ?? 0), 0) / exercises.length)
}

/** Where a learner is in a sitting. */
export function sittingState(r: Pick<CatResultRow, 'startedAt' | 'endsAt' | 'finishedAt'>, now: number): 'not-started' | 'sitting' | 'finished' {
  if (!r.startedAt) return 'not-started'
  if (r.finishedAt || (r.endsAt && now >= new Date(r.endsAt).getTime())) return 'finished'
  return 'sitting'
}

export function mmss(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(s / 60)
  return `${m}:${String(s % 60).padStart(2, '0')}`
}

// ---------- Sample CAT for practice mode ----------

export const SAMPLE_CAT: Cat = {
  id: 'sample-cat',
  classId: 'sample',
  title: 'CAT 1: Control Structures',
  exercises: allExercises().filter((e) => e.code.startsWith('CS10.3.4')).slice(0, 3).map((e) => e.code),
  durationMin: 40,
  status: 'closed',
  openedAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
  closedAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
  createdAt: new Date(Date.now() - 26 * 3600_000).toISOString(),
}

function sampleResults(): CatResultRow[] {
  let seed = 11
  const rand = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
  const start = new Date(SAMPLE_CAT.openedAt!).getTime()
  return SAMPLE_NAMES.map((name, i) => {
    const absent = i % 11 === 5
    const ability = 0.35 + rand() * 0.65
    const best: Record<string, number> = {}
    SAMPLE_CAT.exercises.forEach((e, q) => {
      const r = rand()
      if (r < ability - q * 0.12) best[e] = 100
      else if (r < ability + 0.2) best[e] = [33, 50, 67][Math.floor(rand() * 3)]
    })
    const started = start + Math.floor(rand() * 4) * 60_000
    return {
      id: `s${i}`,
      name,
      adm: String(4501 + i * 3),
      startedAt: absent ? null : new Date(started).toISOString(),
      endsAt: absent ? null : new Date(started + SAMPLE_CAT.durationMin * 60_000).toISOString(),
      finishedAt: absent ? null : new Date(started + (22 + Math.floor(rand() * 18)) * 60_000).toISOString(),
      leftPage: absent ? 0 : rand() > 0.85 ? 1 + Math.floor(rand() * 3) : 0,
      best: absent ? {} : best,
      submits: absent ? 0 : Object.keys(best).length + Math.floor(rand() * 4),
    }
  })
}

// ---------- Teacher ----------

export function useCats(classId: string | null, sample: boolean) {
  const [cats, setCats] = useState<Cat[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!classId) return
    if (sample) return setCats([SAMPLE_CAT])
    let cancelled = false
    supabase!
      .from('cats')
      .select('*')
      .eq('class_id', classId)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) setError(error.message)
        else setCats((data ?? []).map(toCat))
      })
    return () => {
      cancelled = true
    }
  }, [classId, sample, tick])

  const create = useCallback(
    async (c: { title: string; exercises: string[]; durationMin: number; open: boolean }) => {
      const { data, error } = await supabase!
        .from('cats')
        .insert({ class_id: classId, title: c.title.trim(), exercise_codes: c.exercises, duration_min: c.durationMin, status: c.open ? 'open' : 'draft' })
        .select('*')
        .single()
      if (error) throw new Error(error.message)
      setTick((t) => t + 1)
      return toCat(data)
    },
    [classId],
  )

  return { cats, error, create, reload: () => setTick((t) => t + 1) }
}

export function useCatResults(catId: string, sample: boolean) {
  const [cat, setCat] = useState<Cat | null>(null)
  const [rows, setRows] = useState<CatResultRow[] | null>(null)
  const [skew, setSkew] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (sample) {
      setCat(SAMPLE_CAT)
      setRows(sampleResults())
      return
    }
    let cancelled = false
    const load = async () => {
      const sent = Date.now()
      const [c, r] = await Promise.all([supabase!.from('cats').select('*').eq('id', catId).single(), supabase!.rpc('cat_results', { p_cat: catId })])
      if (cancelled) return
      if (c.error || r.error) return setError((c.error ?? r.error)!.message)
      setError(null)
      setCat(toCat(c.data))
      setSkew(new Date(r.data.now).getTime() - (sent + Date.now()) / 2)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setRows((r.data.learners ?? []).map((l: any) => ({
        id: l.id,
        name: l.name || 'Unnamed learner',
        adm: l.adm,
        startedAt: l.started_at,
        endsAt: l.ends_at,
        finishedAt: l.finished_at,
        leftPage: l.left_page ?? 0,
        best: Object.fromEntries(Object.entries(l.best ?? {}).map(([k, v]) => [k, Number(v)])),
        submits: l.submits ?? 0,
      })))
    }
    load()
    let t: number | undefined
    const soon = () => {
      window.clearTimeout(t)
      t = window.setTimeout(load, 700)
    }
    const channel = supabase!
      .channel(`cat-${catId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'cat_sittings', filter: `cat_id=eq.${catId}` }, soon)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'submissions', filter: `cat_id=eq.${catId}` }, soon)
      .subscribe()
    const poll = window.setInterval(load, 15_000)
    return () => {
      cancelled = true
      window.clearTimeout(t)
      window.clearInterval(poll)
      supabase!.removeChannel(channel)
    }
  }, [catId, sample, tick])

  const setStatus = useCallback(
    async (status: CatStatus) => {
      const { error } = await supabase!.from('cats').update({ status }).eq('id', catId)
      if (error) throw new Error(error.message)
      setTick((t) => t + 1)
    },
    [catId],
  )

  const remove = useCallback(async () => {
    const { error } = await supabase!.from('cats').delete().eq('id', catId)
    if (error) throw new Error(error.message)
  }, [catId])

  return { cat, rows, skew, error, setStatus, remove }
}

// ---------- Learner ----------

/** Open CATs for the learner's classes, and whether they've started or finished each. */
export function useMyOpenCats(enabled: boolean) {
  const [cats, setCats] = useState<(Cat & { startedAt: string | null; endsAt: string | null; finishedAt: string | null })[]>([])
  useEffect(() => {
    if (!enabled || !supabase) return
    let cancelled = false
    ;(async () => {
      const { data } = await supabase.from('cats').select('*').eq('status', 'open').order('opened_at', { ascending: false })
      const list = (data ?? []).map(toCat)
      if (!list.length) return !cancelled && setCats([])
      const { data: s } = await supabase.from('cat_sittings').select('cat_id, started_at, ends_at, finished_at').in('cat_id', list.map((c) => c.id))
      if (cancelled) return
      const by = new Map((s ?? []).map((x) => [x.cat_id, x]))
      setCats(list.map((c) => ({ ...c, startedAt: by.get(c.id)?.started_at ?? null, endsAt: by.get(c.id)?.ends_at ?? null, finishedAt: by.get(c.id)?.finished_at ?? null })))
    })()
    return () => {
      cancelled = true
    }
  }, [enabled])
  return cats
}
