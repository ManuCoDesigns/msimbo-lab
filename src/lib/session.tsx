import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { connected, learnerEmail, supabase } from './supabase'

export type Role = 'learner' | 'teacher' | 'admin' | 'author'

export interface Profile {
  id: string
  fullName: string
  role: Role
  schoolId: string | null
  admissionNo: string | null
  mode: 'practice' | 'connected'
  /** A teacher who signed up but has not yet created or joined a school. */
  pendingStaff?: boolean
}

interface SessionApi {
  profile: Profile | null
  loading: boolean
  /** Practice mode: no account, progress stays on this device. */
  startPractice(fullName: string, role: 'learner' | 'teacher'): void
  signInLearner(classCode: string, admissionNo: string, pin: string): Promise<void>
  signUpLearner(classCode: string, fullName: string, admissionNo: string, pin: string): Promise<void>
  signInStaff(email: string, password: string): Promise<void>
  signUpStaff(fullName: string, email: string, password: string): Promise<void>
  signOut(): Promise<void>
  refresh(): Promise<void>
}

const PRACTICE_KEY = 'msimbo:v1:practice-profile'
const Ctx = createContext<SessionApi | null>(null)

function readPractice(): Profile | null {
  try {
    const raw = localStorage.getItem(PRACTICE_KEY)
    return raw ? (JSON.parse(raw) as Profile) : null
  } catch {
    return null
  }
}

async function loadProfile(): Promise<Profile | null> {
  if (!supabase) return null
  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) return null
  const { data, error } = await supabase.from('profiles').select('id, full_name, role, school_id, admission_no').eq('id', auth.user.id).single()
  if (error || !data) return null
  const pendingStaff = data.role === 'learner' && !data.school_id && auth.user.user_metadata?.intent === 'staff'
  return { id: data.id, fullName: data.full_name, role: data.role, schoolId: data.school_id, admissionNo: data.admission_no, mode: 'connected', pendingStaff }
}

function friendly(err: unknown): Error {
  const msg = err instanceof Error ? err.message : String(err)
  if (/Invalid login credentials/i.test(msg)) return new Error('Those details don’t match an account. Check the class code, admission number and PIN.')
  if (/already registered/i.test(msg)) return new Error('An account with these details already exists. Sign in instead.')
  if (/Password should be at least/i.test(msg)) return new Error('The PIN or password must be at least 6 characters.')
  return new Error(msg)
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(() => (connected ? null : readPractice()))
  const [loading, setLoading] = useState(connected)

  const refresh = useCallback(async () => {
    if (!connected) {
      setProfile(readPractice())
      return
    }
    setProfile((await loadProfile()) ?? readPractice())
  }, [])

  useEffect(() => {
    if (!supabase) return
    refresh().finally(() => setLoading(false))
    const { data } = supabase.auth.onAuthStateChange(() => {
      refresh()
    })
    return () => data.subscription.unsubscribe()
  }, [refresh])

  const api = useMemo<SessionApi>(
    () => ({
      profile,
      loading,
      startPractice(fullName, role) {
        const p: Profile = {
          id: `practice-${role}`,
          fullName: fullName.trim() || (role === 'learner' ? 'Learner' : 'Teacher'),
          role,
          schoolId: null,
          admissionNo: null,
          mode: 'practice',
        }
        try {
          localStorage.setItem(PRACTICE_KEY, JSON.stringify(p))
        } catch {
          /* storage blocked: this visit still works, it just won't be remembered */
        }
        setProfile(p)
      },
      async signInLearner(classCode, admissionNo, pin) {
        if (!supabase) throw new Error('Accounts are not set up on this server yet. Use practice mode.')
        const { error } = await supabase.auth.signInWithPassword({ email: learnerEmail(classCode, admissionNo), password: pin })
        if (error) throw friendly(error)
        await refresh()
      },
      async signUpLearner(classCode, fullName, admissionNo, pin) {
        if (!supabase) throw new Error('Accounts are not set up on this server yet. Use practice mode.')
        const { error } = await supabase.auth.signUp({
          email: learnerEmail(classCode, admissionNo),
          password: pin,
          options: { data: { full_name: fullName.trim(), admission_no: admissionNo.trim() } },
        })
        if (error) throw friendly(error)
        const { error: joinErr } = await supabase.rpc('join_class', { p_join_code: classCode })
        if (joinErr) throw friendly(joinErr)
        await refresh()
      },
      async signInStaff(email, password) {
        if (!supabase) throw new Error('Accounts are not set up on this server yet. Use practice mode.')
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw friendly(error)
        await refresh()
      },
      async signUpStaff(fullName, email, password) {
        if (!supabase) throw new Error('Accounts are not set up on this server yet. Use practice mode.')
        const { error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName.trim(), intent: 'staff' } } })
        if (error) throw friendly(error)
        await refresh()
      },
      async signOut() {
        try {
          localStorage.removeItem(PRACTICE_KEY)
        } catch {
          /* ignore */
        }
        if (supabase) await supabase.auth.signOut()
        setProfile(null)
      },
      refresh,
    }),
    [profile, loading, refresh],
  )

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useSession() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useSession must be inside SessionProvider')
  return ctx
}

export const isStaff = (p: Profile | null) => !!p && p.role !== 'learner'
