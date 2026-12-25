import clsx from 'clsx'
import type { ReactNode } from 'react'
import { LEVELS, type CbcLevel } from '../lib/cbc'

/** Wordmark: a margin line and "msimbo" written in ink. */
export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5 select-none', className)} aria-label="Msimbo Lab">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
        <rect x="1" y="1" width="28" height="28" rx="8" fill="#2346c8" />
        <path d="M9.5 1v28" stroke="#d9473f" strokeWidth="1.6" />
        <path d="M14 11l-3 4 3 4M18.5 11l3 4-3 4" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {!compact && (
        <span className="text-[19px] font-bold tracking-[-0.02em] text-ink">
          msimbo<span className="text-pen font-semibold"> lab</span>
        </span>
      )}
    </span>
  )
}

/** A teacher's mark: green tick or red cross, drawn as pen strokes. */
export function Mark({ ok, size = 22, animate, className }: { ok: boolean; size?: number; animate?: boolean; className?: string }) {
  return ok ? (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} role="img" aria-label="Passed">
      <path d="M4 13.5c2 1.6 3.6 3.3 5 5.5C11.8 12.6 15.5 8 20.5 4.5" fill="none" stroke="#1e8a57" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className={animate ? 'draw' : undefined} style={animate ? ({ '--len': 30 } as React.CSSProperties) : undefined} />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} role="img" aria-label="Not yet">
      <path d="M6 6.5c4 3.6 8 7.4 12 11.2M17.5 6c-3.6 4-7.4 8-11.2 12" fill="none" stroke="#d9473f" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

const levelTone: Record<CbcLevel, string> = {
  EE: 'text-ee bg-tick-wash border-ee/25',
  ME: 'text-me bg-pen-wash border-me/25',
  AE: 'text-ae bg-amber-wash border-ae/25',
  BE: 'text-be bg-cross-wash border-be/25',
}

export function LevelBadge({ level, full, className, inProgress }: { level: CbcLevel | null; full?: boolean; className?: string; inProgress?: boolean }) {
  if (inProgress)
    return (
      <span title="Attempt at least half the exercises to get a level" className={clsx('inline-flex items-center h-7 px-2.5 rounded-full border border-pen/25 bg-pen-wash/60 text-[12.5px] font-semibold text-pen', className)}>
        In progress
      </span>
    )
  if (!level)
    return (
      <span className={clsx('inline-flex items-center h-7 px-2.5 rounded-full border border-dashed border-rule-strong text-[12.5px] font-medium text-ink-3', className)}>
        Not started
      </span>
    )
  return (
    <span
      title={`${LEVELS[level].name}: ${LEVELS[level].meaning}`}
      className={clsx('inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full border text-[12.5px] font-semibold', levelTone[level], className)}
    >
      <span className="font-bold">{level}</span>
      {full && <span className="font-medium">{LEVELS[level].short}</span>}
    </span>
  )
}

export const levelFill: Record<CbcLevel, string> = {
  EE: 'bg-ee',
  ME: 'bg-me',
  AE: 'bg-ae',
  BE: 'bg-be',
}

export function Meter({ value, tone = 'pen', className, label }: { value: number; tone?: 'pen' | 'tick'; className?: string; label: string }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div className={clsx('h-1.5 rounded-full bg-rule/70 overflow-hidden', className)} role="progressbar" aria-label={label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={clsx('h-full rounded-full transition-[width] duration-500', tone === 'tick' ? 'bg-tick' : 'bg-pen')} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function PageHeader({ title, lead, children }: { title: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="text-[28px] sm:text-[32px] font-bold leading-tight">{title}</h1>
        {lead && <p className="mt-2 text-ink-2 text-[15.5px] max-w-[62ch]">{lead}</p>}
      </div>
      {children}
    </header>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="font-mono text-[11px] px-1.5 py-0.5 rounded border border-rule-strong bg-sheet text-ink-2">{children}</kbd>
}
