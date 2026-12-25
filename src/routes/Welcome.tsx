import { lazy, Suspense, useState, type FormEvent } from 'react'
import clsx from 'clsx'
import { Logo, Mark } from '../components/ui'
import { useSession } from '../lib/session'
import { connected } from '../lib/supabase'
import { allExercises } from '../content'

const WelcomeDemo = lazy(() => import('../components/WelcomeDemo'))

export function Welcome() {
  return (
    <div className="min-h-dvh flex flex-col welcome-page">
      <header className="h-16 flex items-center px-5 sm:px-8">
        <Logo />
      </header>
      <main className="flex-1 grid lg:grid-cols-[1.1fr_1fr] gap-10 lg:gap-16 items-center max-w-[1180px] w-full mx-auto px-5 sm:px-8 pb-16 pt-4 lg:pt-0">
        <section>
          <h1 className="text-[40px] sm:text-[54px] leading-[1.02] font-bold tracking-[-0.035em] max-w-[13ch]">Write real Python. Get marked in seconds.</h1>
          <p className="mt-5 text-[17px] leading-relaxed text-ink-2 max-w-[48ch]">
            A coding lab for Grade 10 Computer Science, built on the KICD Software Development strand. {allExercises().length} exercises, each checked the moment you submit,
            with your CBC level updated as you go.
          </p>
          <div className="mt-12">
            <Suspense fallback={<MarkedSheet />}>
              <WelcomeDemo />
            </Suspense>
          </div>
        </section>
        <section aria-label="Sign in">{connected ? <ConnectedSignIn /> : <PracticeStart />}</section>
      </main>
      <footer className="px-5 sm:px-8 py-6 text-[13px] text-ink-3 max-w-[1180px] w-full mx-auto">
        Works on lab computers and phones, and keeps working when the internet drops.
      </footer>
    </div>
  )
}

/** The signature moment: a page from an exercise book, marked by the teacher's pen. */
function MarkedSheet() {
  const lines = [
    { code: 'mark = int(input("Mark: "))', tone: 'text-ink' },
    { code: 'if mark >= 80:', tone: 'text-ink' },
    { code: '    print("A")', tone: 'text-ink' },
    { code: 'elif mark >= 65:', tone: 'text-ink' },
    { code: '    print("B")', tone: 'text-ink' },
  ]
  const checks = ['85 is an A', '72 is a B', '120 is invalid']
  return (
    <div className="relative max-w-[520px]" aria-hidden="true">
      <div className="ruled rounded-[14px] border border-rule shadow-[var(--shadow-lift)] pl-[54px] pr-6 pt-[13px] pb-4 font-mono text-[13.5px] leading-[28px]">
        {lines.map((l, i) => (
          <div key={i} className={clsx('whitespace-pre', l.tone)}>
            {highlight(l.code)}
          </div>
        ))}
        <div className="mt-[28px] font-sans text-[14px] text-ink-2 leading-[28px]">
          {checks.map((c, i) => (
            <div key={c} className="flex items-center gap-2">
              <Mark ok={i < 2} size={20} animate />
              <span className={i < 2 ? '' : 'text-ink-3'}>{c}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="absolute -right-2 sm:-right-6 bottom-6 rotate-[-6deg] text-center">
        <span className="hand block text-[42px] leading-none text-margin">2/3</span>
        <span className="hand block text-[22px] text-margin">nearly! check 100+</span>
      </div>
    </div>
  )
}

function highlight(code: string) {
  return code.split(/(\b(?:if|elif|else|int|input|print)\b|"[^"]*"|\d+)/).map((part, i) => {
    if (/^(if|elif|else)$/.test(part)) return <span key={i} className="text-pen font-semibold">{part}</span>
    if (/^(int|input|print)$/.test(part)) return <span key={i} className="text-[#7a2fb8]">{part}</span>
    if (/^"/.test(part)) return <span key={i} className="text-[#1e7a4f]">{part}</span>
    if (/^\d+$/.test(part)) return <span key={i} className="text-[#b4530a]">{part}</span>
    return part
  })
}

function PracticeStart() {
  const { startPractice } = useSession()
  const [name, setName] = useState('')
  function submit(e: FormEvent) {
    e.preventDefault()
    startPractice(name, 'learner')
  }
  return (
    <div className="card p-6 sm:p-8 shadow-[var(--shadow-lift)] max-w-[440px] lg:ml-auto w-full">
      <h2 className="text-[22px] font-bold">Start coding</h2>
      <p className="mt-1.5 text-[14.5px] text-ink-2">No account needed. Your work is saved on this device.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block">
          <span className="block text-[13.5px] font-semibold mb-1.5">Your name</span>
          <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Amina Chebet" autoComplete="name" autoFocus />
        </label>
        <button className="btn btn-pen w-full h-11">Open the lab</button>
      </form>
      <div className="mt-6 pt-5 border-t border-rule">
        <p className="text-[14px] text-ink-2">Teaching Computer Science?</p>
        <button className="btn btn-line w-full mt-2.5" onClick={() => startPractice(name || 'Teacher', 'teacher')}>
          Open the teacher view
        </button>
        <p className="mt-2 text-[12.5px] text-ink-3">Shows a sample Grade 10 class until your school connects accounts.</p>
      </div>
    </div>
  )
}

function ConnectedSignIn() {
  const s = useSession()
  const [tab, setTab] = useState<'learner' | 'staff'>('learner')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ classCode: '', admissionNo: '', pin: '', fullName: '', email: '', password: '' })
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      if (tab === 'learner') {
        if (creating) await s.signUpLearner(f.classCode, f.fullName, f.admissionNo, f.pin)
        else await s.signInLearner(f.classCode, f.admissionNo, f.pin)
      } else {
        if (creating) await s.signUpStaff(f.fullName, f.email, f.password)
        else await s.signInStaff(f.email, f.password)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card p-6 sm:p-8 shadow-[var(--shadow-lift)] max-w-[440px] lg:ml-auto w-full">
      <div role="tablist" className="grid grid-cols-2 p-1 rounded-xl bg-paper border border-rule mb-6">
        {(['learner', 'staff'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => { setTab(t); setError(null) }}
            className={clsx('h-9 rounded-[9px] text-[14px] font-semibold transition-colors', tab === t ? 'bg-sheet text-ink shadow-sm' : 'text-ink-3 hover:text-ink')}
          >
            {t === 'learner' ? 'Learner' : 'Teacher'}
          </button>
        ))}
      </div>
      <h2 className="text-[22px] font-bold">{creating ? 'Create your account' : 'Sign in'}</h2>
      <form onSubmit={submit} className="mt-5 space-y-4">
        {creating && <Field label="Full name" value={f.fullName} onChange={set('fullName')} autoComplete="name" required />}
        {tab === 'learner' ? (
          <>
            <Field label="Class code" hint="Your teacher gives you this, e.g. K7Q2XA" value={f.classCode} onChange={set('classCode')} required className="uppercase tracking-widest font-mono" />
            <Field label="Admission number" value={f.admissionNo} onChange={set('admissionNo')} inputMode="numeric" required />
            <Field label="PIN" hint={creating ? 'Choose 6 or more digits you will remember' : undefined} type="password" inputMode="numeric" value={f.pin} onChange={set('pin')} minLength={6} required />
          </>
        ) : (
          <>
            <Field label="Email" type="email" value={f.email} onChange={set('email')} autoComplete="email" required />
            <Field label="Password" type="password" value={f.password} onChange={set('password')} autoComplete={creating ? 'new-password' : 'current-password'} minLength={8} required />
          </>
        )}
        {error && <p role="alert" className="text-[14px] text-margin bg-cross-wash rounded-lg px-3 py-2">{error}</p>}
        <button className="btn btn-pen w-full h-11" disabled={busy}>
          {busy ? 'Please wait…' : creating ? 'Create account' : 'Sign in'}
        </button>
      </form>
      <button className="mt-4 text-[14px] text-pen font-semibold hover:underline" onClick={() => { setCreating(!creating); setError(null) }}>
        {creating ? 'I already have an account' : tab === 'learner' ? 'First time here? Create your account' : 'New teacher? Create an account'}
      </button>
      <div className="mt-6 pt-5 border-t border-rule">
        <button className="btn btn-ghost -ml-3" onClick={() => s.startPractice('', 'learner')}>
          Practise without an account
        </button>
      </div>
    </div>
  )
}

function Field({ label, hint, className, ...input }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="block text-[13.5px] font-semibold mb-1.5">{label}</span>
      <input className={clsx('field', className)} {...input} />
      {hint && <span className="block mt-1 text-[12.5px] text-ink-3">{hint}</span>}
    </label>
  )
}
