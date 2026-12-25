import clsx from 'clsx'
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight, Footprints, RotateCcw } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import type { TraceResult } from '../grading/harness'
import { explain } from '../lib/explain'

interface Props {
  trace: TraceResult | null
  index: number
  setIndex: (i: number) => void
  onStart: () => void
  busy: boolean
  stale: boolean
  failure: string | null
}

/** Step-through view: the line about to run, what each variable holds, and the output so far. */
export function TracePanel({ trace, index, setIndex, onStart, busy, stale, failure }: Props) {
  if (!trace) {
    return (
      <div className="flex-1 grid place-items-center px-6 py-8 text-center">
        <div className="max-w-[46ch]">
          <Footprints size={26} className="mx-auto text-pen" aria-hidden />
          <h3 className="mt-2 text-[16px] font-bold">Watch your program run, one line at a time</h3>
          <p className="mt-1.5 text-[14px] text-ink-2">See which line runs next and what is stored in every variable. It's the quickest way to find out why a loop or an if doesn't do what you expect.</p>
          {failure && <p className="mt-3 text-[13.5px] text-margin">{failure}</p>}
          <button className="btn btn-pen mt-4" onClick={onStart} disabled={busy}>
            <Footprints size={16} aria-hidden /> {busy ? 'Recording…' : 'Step through my code'}
          </button>
          <p className="mt-2 text-[12px] text-ink-3">Uses the lines in Program input for input().</p>
        </div>
      </div>
    )
  }

  const steps = trace.steps
  const last = steps.length - 1
  const step = steps[Math.min(index, last)]
  const prev = index > 0 ? steps[index - 1] : null
  const atEnd = index >= last
  const output = atEnd ? trace.display : trace.display.slice(0, step?.out ?? 0)

  function onKey(e: KeyboardEvent) {
    if (e.key === 'ArrowRight') setIndex(Math.min(last, index + 1))
    else if (e.key === 'ArrowLeft') setIndex(Math.max(0, index - 1))
    else if (e.key === 'Home') setIndex(0)
    else if (e.key === 'End') setIndex(last)
    else return
    e.preventDefault()
  }

  if (!step) {
    return (
      <div className="flex-1 px-5 py-4 text-[14px]">
        {trace.error ? (
          <p className="text-margin">
            Python couldn't start your program: {trace.error.type}
            {trace.error.line ? ` on line ${trace.error.line}` : ''}. {explain(trace.error)}
          </p>
        ) : (
          <p className="text-ink-2">There is nothing to step through yet. Write some code first.</p>
        )}
        <button className="btn btn-line h-9 mt-3" onClick={onStart}>
          <RotateCcw size={14} aria-hidden /> Try again
        </button>
      </div>
    )
  }

  const varsShown = Object.entries(step.vars)
  const showGlobals = step.scope !== 'main program'
  const changed = (name: string, v: [string, string]) => prev && prev.scope === step.scope && prev.vars[name]?.[0] !== v[0]

  return (
    <div className="flex-1 min-h-0 flex flex-col" tabIndex={0} onKeyDown={onKey} aria-label="Step-through controls. Use the left and right arrow keys to move between steps.">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 border-b border-rule">
        <div className="flex items-center">
          <IconBtn label="First step" onClick={() => setIndex(0)} disabled={index === 0}><ChevronFirst size={17} /></IconBtn>
          <IconBtn label="Previous step" onClick={() => setIndex(index - 1)} disabled={index === 0}><ChevronLeft size={17} /></IconBtn>
          <span className="text-[13px] tabular-nums text-ink-2 w-[92px] text-center">
            Step {index + 1} of {steps.length}
          </span>
          <IconBtn label="Next step" onClick={() => setIndex(index + 1)} disabled={atEnd} primary><ChevronRight size={17} /></IconBtn>
          <IconBtn label="Last step" onClick={() => setIndex(last)} disabled={atEnd}><ChevronLast size={17} /></IconBtn>
        </div>
        <input
          type="range"
          min={0}
          max={last}
          value={index}
          onChange={(e) => setIndex(Number(e.target.value))}
          className="flex-1 min-w-[120px] accent-[var(--color-pen)]"
          aria-label="Choose a step"
        />
        <button className="btn btn-ghost h-8 px-2.5 text-[13px]" onClick={onStart} disabled={busy} title="Record again from the start">
          <RotateCcw size={14} aria-hidden /> Restart
        </button>
      </div>

      <p className={clsx('px-4 py-2 text-[13.5px] border-b border-rule', stale ? 'bg-amber-wash text-ae' : 'bg-pen-wash/50 text-ink')} aria-live="polite">
        {stale ? (
          'Your code has changed since this was recorded. Press Restart to step through the new version.'
        ) : step.event === 'return' ? (
          step.returned != null ? (
            <>
              <b>{step.scope}</b> finishes on line {step.line} and returns <code className="font-mono text-pen-deep">{step.returned}</code>.
            </>
          ) : (
            <>The program has finished.</>
          )
        ) : (
          <>
            Line <b>{step.line}</b> is about to run{step.scope !== 'main program' && <> inside <b>{step.scope}</b></>}.
          </>
        )}
        {atEnd && trace.truncated && ' Stopped after 500 steps. A loop may never end.'}
        {atEnd && trace.error && <span className="text-margin"> Then: {trace.error.type}{trace.error.line ? ` on line ${trace.error.line}` : ''}. {explain(trace.error)}</span>}
      </p>

      <div className="flex-1 min-h-0 grid sm:grid-cols-[1.1fr_1fr]">
        <div className="min-h-0 overflow-auto px-4 py-3">
          <h4 className="text-[12.5px] font-semibold text-ink-2 mb-1.5">{showGlobals ? `Variables inside ${step.scope}` : 'Variables'}</h4>
          <VarTable entries={varsShown} changed={changed} />
          {showGlobals && Object.keys(step.globals).length > 0 && (
            <>
              <h4 className="text-[12.5px] font-semibold text-ink-2 mt-4 mb-1.5">Main program variables</h4>
              <VarTable entries={Object.entries(step.globals)} changed={() => false} muted />
            </>
          )}
        </div>
        <div className="min-h-0 overflow-auto bg-[#0f1630] text-[#e6ebff] font-mono text-[13px] leading-6 px-4 py-3 whitespace-pre-wrap border-t sm:border-t-0 sm:border-l border-rule">
          <span className="block font-sans text-[11.5px] text-[#8f9bc4] mb-1">Output so far</span>
          {output || <span className="text-[#8f9bc4]">Nothing printed yet.</span>}
        </div>
      </div>
    </div>
  )
}

function VarTable({ entries, changed, muted }: { entries: [string, [string, string]][]; changed: (n: string, v: [string, string]) => boolean | null; muted?: boolean }) {
  if (!entries.length) return <p className="text-[13px] text-ink-3">No variables yet.</p>
  return (
    <table className="w-full text-[13px] border-collapse">
      <tbody>
        {entries.map(([name, v]) => (
          <tr key={name} className={clsx('border-b border-rule last:border-0', changed(name, v) && 'bg-amber-wash')}>
            <td className={clsx('py-1.5 pr-3 font-mono font-semibold align-top', muted ? 'text-ink-2' : 'text-ink')}>{name}</td>
            <td className="py-1.5 pr-3 font-mono break-all align-top">{v[0]}</td>
            <td className="py-1.5 text-[12px] text-ink-3 align-top text-right whitespace-nowrap">{v[1]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function IconBtn({ label, onClick, disabled, primary, children }: { label: string; onClick: () => void; disabled?: boolean; primary?: boolean; children: React.ReactNode }) {
  return (
    <button
      className={clsx('grid place-items-center size-8 rounded-lg transition-colors disabled:opacity-35', primary ? 'bg-pen text-white hover:bg-pen-deep' : 'text-ink-2 hover:bg-paper')}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
    >
      {children}
    </button>
  )
}
