import { useState, type FormEvent } from 'react'
import { Logo } from '../components/ui'
import { useSession } from '../lib/session'
import { supabase } from '../lib/supabase'

/** First sign-in for a teacher: create a school, or join one with its staff code. */
export function StaffSetup() {
  const { profile, refresh, signOut } = useSession()
  const [mode, setMode] = useState<'join' | 'create'>('join')
  const [code, setCode] = useState('')
  const [school, setSchool] = useState('')
  const [county, setCounty] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!supabase) return
    setBusy(true)
    setError(null)
    const { error } = mode === 'join'
      ? await supabase.rpc('join_school_as_teacher', { p_staff_code: code })
      : await supabase.rpc('register_school', { p_name: school, p_county: county })
    setBusy(false)
    if (error) setError(error.message)
    else await refresh()
  }

  return (
    <div className="min-h-dvh grid place-items-center px-5 py-10">
      <div className="w-full max-w-[460px]">
        <Logo className="mb-8" />
        <div className="card p-7 shadow-[var(--shadow-lift)]">
          <h1 className="text-[24px] font-bold">Welcome, {profile?.fullName.split(' ')[0]}</h1>
          <p className="mt-1.5 text-[14.5px] text-ink-2">Link your account to your school to create classes.</p>
          <div className="mt-6 space-y-2">
            {([['join', 'My school already uses Msimbo Lab'], ['create', 'Set up my school']] as const).map(([v, label]) => (
              <label key={v} className="flex items-center gap-3 rounded-xl border border-rule px-4 h-12 cursor-pointer has-[:checked]:border-pen has-[:checked]:bg-pen-wash">
                <input type="radio" name="mode" checked={mode === v} onChange={() => setMode(v)} className="accent-[var(--color-pen)]" />
                <span className="text-[14.5px] font-medium">{label}</span>
              </label>
            ))}
          </div>
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'join' ? (
              <label className="block">
                <span className="block text-[13.5px] font-semibold mb-1.5">Staff code</span>
                <input className="field font-mono uppercase tracking-widest" value={code} onChange={(e) => setCode(e.target.value)} required />
                <span className="block mt-1 text-[12.5px] text-ink-3">Your school admin can see it under My class.</span>
              </label>
            ) : (
              <>
                <label className="block">
                  <span className="block text-[13.5px] font-semibold mb-1.5">School name</span>
                  <input className="field" value={school} onChange={(e) => setSchool(e.target.value)} placeholder="e.g. St. Mary's Bomet" required />
                </label>
                <label className="block">
                  <span className="block text-[13.5px] font-semibold mb-1.5">County</span>
                  <input className="field" value={county} onChange={(e) => setCounty(e.target.value)} placeholder="e.g. Bomet" />
                </label>
                <p className="text-[12.5px] text-ink-3">You become the school admin and can invite other teachers with a staff code.</p>
              </>
            )}
            {error && <p role="alert" className="text-[14px] text-margin bg-cross-wash rounded-lg px-3 py-2">{error}</p>}
            <button className="btn btn-pen w-full h-11" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'join' ? 'Join school' : 'Create school'}
            </button>
          </form>
        </div>
        <button className="btn btn-ghost mt-4 -ml-3" onClick={() => signOut()}>
          Sign out
        </button>
      </div>
    </div>
  )
}
