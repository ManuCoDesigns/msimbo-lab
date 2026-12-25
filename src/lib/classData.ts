import { useCallback, useEffect, useState } from 'react'
import { labSubStrands } from '../content'
import type { CbcLevel } from './cbc'
import { supabase } from './supabase'
import type { Profile } from './session'

export interface ClassInfo {
  id: string
  name: string
  joinCode: string
  gradeLevel: number
}

export interface Cell {
  subStrand: string // '3.4'
  level: CbcLevel | null
  average: number
  attempted: number
  total: number
}

export interface LearnerRow {
  id: string
  name: string
  admissionNo: string
  lastActive: string | null
  cells: Cell[]
}

export interface ClassData {
  sample: boolean
  loading: boolean
  error: string | null
  classes: ClassInfo[]
  current: ClassInfo | null
  rows: LearnerRow[]
  select(id: string): void
  createClass(name: string): Promise<void>
  reload(): void
}

// ---------- Sample class for practice mode ----------

export const SAMPLE_NAMES = [
  'Amina Chebet', 'Brian Kiprotich', 'Cynthia Wanjiru', 'Dennis Otieno', 'Esther Langat', 'Faith Njeri', 'George Mutai', 'Hellen Akinyi',
  'Ian Kibet', 'Joy Cherono', 'Kevin Omondi', 'Lilian Wambui', 'Moses Rotich', 'Naomi Atieno', 'Oscar Ngetich', 'Purity Jeptoo',
  'Quincy Mwangi', 'Rose Chepkirui', 'Samuel Koech', 'Tabitha Achieng', 'Victor Kiplagat', 'Winnie Nyambura', 'Yvonne Chelangat', 'Zack Ouma',
]

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

function levelFor(avg: number, attempted: number, total: number): CbcLevel | null {
  if (attempted === 0) return null
  if (attempted * 2 < total || avg < 40) return 'BE'
  if (avg >= 80) return 'EE'
  if (avg >= 65) return 'ME'
  return 'AE'
}

export function sampleClass(): { info: ClassInfo; rows: LearnerRow[] } {
  const subs = labSubStrands()
  const r = rng(20261212)
  const now = Date.now()
  const rows = SAMPLE_NAMES.map((name, i) => {
    // Most learners have finished the early sub-strands and are part-way through a later one.
    const ability = 0.5 + r() * 0.5
    const pace = 3 + Math.floor(r() * 4) // sub-strands reached (3 to 6)
    const cells: Cell[] = subs.map(({ subStrand }, si) => {
      const total = subStrand.units.reduce((n, u) => n + u.exercises.length, 0)
      if (si >= pace) return { subStrand: subStrand.code, level: null, average: 0, attempted: 0, total }
      const current = si === pace - 1
      const attempted = current ? Math.ceil(total * (0.5 + r() * 0.5)) : total - (r() < 0.2 ? 1 : 0)
      const onAttempted = Math.max(15, Math.min(100, ability * 100 - si * 3 + (r() - 0.45) * 26))
      const avg = Math.round((onAttempted * attempted) / total)
      return { subStrand: subStrand.code, level: levelFor(avg, attempted, total), average: avg, attempted, total }
    })
    return {
      id: `sample-${i}`,
      name,
      admissionNo: String(4500 + i * 3 + 1),
      lastActive: new Date(now - Math.floor(r() * (i % 7 === 3 ? 14 : 4)) * 86_400_000 - Math.floor(r() * 36e5 * 8)).toISOString(),
      cells,
    }
  })
  return { info: { id: 'sample', name: '10 Blue (sample class)', joinCode: 'K7Q2XA', gradeLevel: 10 }, rows }
}

// ---------- Hook ----------

const CLASS_KEY = 'msimbo:v1:class'

export function useClassData(profile: Profile | null): ClassData {
  const sample = !supabase || profile?.mode !== 'connected'
  const [classes, setClasses] = useState<ClassInfo[]>([])
  // The class picked last stays picked across the teacher pages.
  const [currentId, setCurrentIdRaw] = useState<string | null>(() => {
    try {
      return localStorage.getItem(CLASS_KEY)
    } catch {
      return null
    }
  })
  const setCurrentId = useCallback((next: string | null | ((id: string | null) => string | null)) => {
    setCurrentIdRaw((prev) => {
      const id = typeof next === 'function' ? next(prev) : next
      try {
        if (id && id !== 'sample') localStorage.setItem(CLASS_KEY, id)
      } catch {
        /* storage unavailable */
      }
      return id
    })
  }, [])
  const [rows, setRows] = useState<LearnerRow[]>([])
  const [loading, setLoading] = useState(!sample)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (sample) {
      const s = sampleClass()
      setClasses([s.info])
      setCurrentId('sample')
      setRows(s.rows)
      setLoading(false)
      return
    }
    let cancelled = false
    ;(async () => {
      setLoading(true)
      setError(null)
      const { data, error } = await supabase!.from('classes').select('id, name, join_code, grade_level').order('created_at')
      if (cancelled) return
      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }
      const list = (data ?? []).map((c) => ({ id: c.id, name: c.name, joinCode: c.join_code, gradeLevel: c.grade_level }))
      setClasses(list)
      setCurrentId((id) => (id && list.some((c) => c.id === id) ? id : (list[0]?.id ?? null)))
      setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [sample, tick])

  useEffect(() => {
    if (sample || !currentId) return
    let cancelled = false
    ;(async () => {
      const { data, error } = await supabase!.rpc('class_overview', { p_class: currentId })
      if (cancelled) return
      if (error) {
        setError(error.message)
        return
      }
      const byLearner = new Map<string, LearnerRow>()
      for (const r of data ?? []) {
        const row: LearnerRow = byLearner.get(r.learner_id) ?? { id: r.learner_id, name: r.full_name || 'Unnamed learner', admissionNo: r.admission_no ?? '', lastActive: r.last_active, cells: [] }
        row.cells.push({ subStrand: String(r.sub_strand_id).split('-')[1], level: r.level, average: Number(r.average), attempted: r.attempted, total: r.total })
        byLearner.set(r.learner_id, row)
      }
      setRows([...byLearner.values()])
    })()
    return () => {
      cancelled = true
    }
  }, [sample, currentId, tick])

  const createClass = useCallback(
    async (name: string) => {
      if (sample) throw new Error('Connect your school to create real classes.')
      const { data: me } = await supabase!.auth.getUser()
      const { error } = await supabase!.from('classes').insert({ name: name.trim(), grade_level: 10, teacher_id: me.user!.id, school_id: profile!.schoolId })
      if (error) throw new Error(error.message)
      setTick((t) => t + 1)
    },
    [sample, profile],
  )

  return {
    sample,
    loading,
    error,
    classes,
    current: classes.find((c) => c.id === currentId) ?? null,
    rows,
    select: setCurrentId,
    createClass,
    reload: () => setTick((t) => t + 1),
  }
}

export function daysSince(iso: string | null) {
  if (!iso) return null
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
}
