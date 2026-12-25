import { Link, useRouterState } from '@tanstack/react-router'
import clsx from 'clsx'
import { BookOpenText, ChartNoAxesColumn, House, LogOut, School, FileSpreadsheet, WifiOff, CloudUpload, Radio, Timer } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Logo } from './ui'
import { isStaff, useSession } from '../lib/session'
import { progress, useProgress } from '../lib/progress'
import { python, type RunnerStatus } from '../runner/runner'

const learnerNav = [
  { to: '/learn', label: 'Home', icon: House, exact: true },
  { to: '/learn/map', label: 'Curriculum', icon: BookOpenText },
  { to: '/progress', label: 'My progress', icon: ChartNoAxesColumn },
] as const

const staffNav = [
  { to: '/teach', label: 'My class', icon: School, exact: true },
  { to: '/teach/live', label: 'Live lesson', short: 'Live', icon: Radio },
  { to: '/teach/cats', label: 'CATs', icon: Timer },
  { to: '/teach/report', label: 'CBC report', short: 'Report', icon: FileSpreadsheet },
  { to: '/learn/map', label: 'Curriculum', icon: BookOpenText },
] as const

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

function usePythonStatus() {
  const [s, setS] = useState<RunnerStatus>(python.status)
  useEffect(() => {
    const unsubscribe = python.subscribe(setS)
    return () => {
      unsubscribe()
    }
  }, [])
  return s
}

export function AppShell({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const { profile, signOut } = useSession()
  const path = useRouterState({ select: (s) => s.location.pathname })
  const online = useOnline()
  useProgress()
  const queued = progress.queuedCount()
  const py = usePythonStatus()
  const nav = isStaff(profile) ? staffNav : learnerNav

  const active = (to: string, exact?: boolean) => (exact ? path === to : path === to || path.startsWith(to + '/'))

  return (
    <div className="min-h-dvh lg:pl-[232px] print:pl-0">
      {/* Desktop rail */}
      <aside className="hidden lg:flex print:!hidden fixed inset-y-0 left-0 w-[232px] flex-col border-r border-rule bg-sheet">
        <div className="h-16 flex items-center px-5">
          <Link to="/" aria-label="Msimbo Lab home">
            <Logo />
          </Link>
        </div>
        <nav className="px-3 pt-2 flex flex-col gap-0.5" aria-label="Main">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={clsx(
                'flex items-center gap-3 h-10 px-3 rounded-[10px] text-[14.5px] font-medium transition-colors',
                active(n.to, 'exact' in n && n.exact) ? 'bg-pen-wash text-pen' : 'text-ink-2 hover:bg-paper hover:text-ink',
              )}
            >
              <n.icon size={18} strokeWidth={2} aria-hidden />
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto p-4 space-y-3">
          <StatusLine online={online} queued={queued} py={py} />
          <div className="rounded-xl border border-rule p-3">
            <p className="text-[14px] font-semibold truncate">{profile?.fullName}</p>
            <p className="text-[12.5px] text-ink-3">
              <span className="capitalize">{profile?.role}</span>
              {profile?.mode === 'practice' && ', practice mode'}
            </p>
            <button className="btn btn-ghost h-8 px-2 -ml-2 mt-1 text-[13px]" onClick={() => signOut()}>
              <LogOut size={14} aria-hidden /> Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden print:hidden sticky top-0 z-30 h-14 flex items-center justify-between px-4 bg-sheet/90 backdrop-blur border-b border-rule">
        <Link to="/" aria-label="Msimbo Lab home">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {!online && <WifiOff size={16} className="text-ink-3" aria-label="Offline" />}
          <button className="btn btn-ghost h-9 px-2" onClick={() => signOut()} aria-label="Sign out">
            <LogOut size={17} aria-hidden />
          </button>
        </div>
      </header>

      <main className={clsx('mx-auto px-4 sm:px-6 lg:px-10 pt-6 lg:pt-10 pb-28 lg:pb-16 app-main', wide ? 'max-w-[1500px]' : 'max-w-[1120px]')}>{children}</main>

      {/* Mobile tab bar */}
      <nav style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }} className="lg:hidden print:hidden fixed bottom-0 inset-x-0 z-30 grid border-t border-rule bg-sheet/95 backdrop-blur pb-[env(safe-area-inset-bottom)]" aria-label="Main" data-bottom-nav>
        {nav.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className={clsx('flex flex-col items-center justify-center gap-0.5 h-16 text-[11.5px] font-medium', active(n.to, 'exact' in n && n.exact) ? 'text-pen' : 'text-ink-3')}
          >
            <n.icon size={20} aria-hidden />
            {'short' in n ? n.short : n.label}
          </Link>
        ))}
      </nav>
    </div>
  )
}

function StatusLine({ online, queued, py }: { online: boolean; queued: number; py: RunnerStatus }) {
  const pyText = { idle: 'Python loads when you run code', loading: 'Loading Python…', ready: 'Python ready', busy: 'Running…', failed: 'Python failed to load' }[py]
  return (
    <ul className="space-y-1.5 text-[12.5px] text-ink-2">
      <li className="flex items-center gap-2">
        <span className={clsx('size-2 rounded-full', py === 'ready' || py === 'busy' ? 'bg-tick' : py === 'failed' ? 'bg-margin' : 'bg-rule-strong', py === 'loading' && 'pulse-dot bg-pen')} />
        {pyText}
      </li>
      {!online && (
        <li className="flex items-center gap-2">
          <WifiOff size={13} aria-hidden /> Offline. You can keep coding.
        </li>
      )}
      {queued > 0 && (
        <li className="flex items-center gap-2">
          <CloudUpload size={13} aria-hidden /> {queued} submission{queued === 1 ? '' : 's'} waiting to send
        </li>
      )}
    </ul>
  )
}
