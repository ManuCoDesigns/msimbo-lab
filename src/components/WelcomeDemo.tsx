import clsx from 'clsx'
import { RotateCcw, Send } from 'lucide-react'
import { useState } from 'react'
import { CodeEditor } from './CodeEditor'
import { Mark } from './ui'
import { python, TimeoutError, type RunnerStatus } from '../runner/runner'
import type { TestResult } from '../grading/harness'
import type { TestCase } from '../content/types'

const STARTER = `mark = int(input("Mark: "))
if mark >= 80:
    print("A")
elif mark >= 65:
    print("B")
else:
    print("C or below")
`

const TESTS: TestCase[] = [
  { id: 'a', kind: 'io', label: '85 is an A', stdin: '85', expected: 'A' },
  { id: 'b', kind: 'io', label: '72 is a B', stdin: '72', expected: 'B' },
  { id: 'c', kind: 'io', label: '120 is "Invalid mark"', stdin: '120', expected: 'Invalid mark' },
]

/** A real, editable exercise on the welcome page: the code is marked by the same grader as the lab. */
export default function WelcomeDemo() {
  const [code, setCode] = useState(STARTER)
  const [results, setResults] = useState<TestResult[] | null>(null)
  const [status, setStatus] = useState<RunnerStatus | 'marking'>('idle')
  const [failure, setFailure] = useState<string | null>(null)

  async function mark() {
    setFailure(null)
    setStatus(python.status === 'ready' ? 'marking' : 'loading')
    try {
      await python.warm()
      setStatus('marking')
      setResults(await python.grade(code, TESTS))
    } catch (e) {
      setFailure(e instanceof TimeoutError ? 'That ran too long and was stopped. Check for a loop.' : 'Python could not load. Check your connection and try again.')
    } finally {
      setStatus('ready')
    }
  }

  const passed = results?.filter((r) => r.passed).length ?? 0
  const all = !!results && passed === results.length
  const working = status === 'loading' || status === 'marking'

  return (
    <div className="relative max-w-[540px] pt-10 sm:pt-0">
      <div className="ruled rounded-[14px] border border-rule shadow-[var(--shadow-lift)] overflow-hidden">
        <div className="pl-[40px]">
          <CodeEditor value={code} onChange={(v) => { setCode(v); setResults(null) }} onSubmit={mark} onRun={mark} label="Try-it code: grade calculator" className="bg-transparent [&_.cm-gutters]:!border-r-0" />
        </div>
        <div className="pl-[54px] pr-5 pb-4 pt-1 flex flex-wrap items-center gap-3 border-t border-rule/70 bg-sheet/70">
          <button className="btn btn-pen h-9" onClick={mark} disabled={working}>
            <Send size={15} aria-hidden /> {status === 'loading' ? 'Loading Python…' : status === 'marking' ? 'Marking…' : 'Mark my code'}
          </button>
          {code !== STARTER && (
            <button className="btn btn-ghost h-9 px-2.5 text-[13px]" onClick={() => { setCode(STARTER); setResults(null) }}>
              <RotateCcw size={14} aria-hidden /> Start again
            </button>
          )}
          <span className="text-[12.5px] text-ink-3">Runs real Python in your browser.</span>
        </div>
        <ul className="pl-[54px] pr-5 pb-4 space-y-1.5 text-[14px] bg-sheet/70" aria-live="polite">
          {TESTS.map((t) => {
            const r = results?.find((x) => x.id === t.id)
            return (
              <li key={t.id} className="flex items-center gap-2">
                {r ? <Mark ok={r.passed} size={20} animate={r.passed} /> : <span className="size-5 grid place-items-center"><span className="size-1.5 rounded-full bg-rule-strong" /></span>}
                <span className={clsx(r && !r.passed ? 'text-ink' : r ? 'text-ink-2' : 'text-ink-3')}>{t.label}</span>
                {r && !r.passed && r.got != null && <span className="text-[12.5px] text-margin">printed “{r.got || 'nothing'}”</span>}
              </li>
            )
          })}
        </ul>
        {failure && <p className="pl-[54px] pr-5 pb-4 text-[13.5px] text-margin bg-sheet/70">{failure}</p>}
      </div>
      <div className="absolute right-1 sm:-right-8 -top-3 sm:-top-6 rotate-[-4deg] sm:rotate-[-6deg] text-right sm:text-center pointer-events-none" aria-hidden="true">
        {results ? (
          <>
            <span className={clsx('hand inline sm:block text-[34px] sm:text-[44px] leading-none', all ? 'text-tick' : 'text-margin')}>{passed}/{results.length}</span>
            <span className={clsx('hand inline sm:block ml-2 sm:ml-0 text-[20px] sm:text-[22px] sm:max-w-[160px]', all ? 'text-tick' : 'text-margin')}>{all ? 'Excellent!' : 'Fix it so 120 is invalid'}</span>
          </>
        ) : (
          <span className="hand block text-[22px] sm:text-[24px] text-pen whitespace-nowrap sm:whitespace-normal sm:max-w-[170px] leading-tight">Try it: press Mark my code</span>
        )}
      </div>
    </div>
  )
}
