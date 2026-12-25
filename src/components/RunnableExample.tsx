import { useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import { CodeEditor } from './CodeEditor'
import { python, TimeoutError } from '../runner/runner'
import { explain } from '../lib/explain'
import type { RunResult } from '../grading/harness'

/** A lesson example learners can edit and run in place. */
export function RunnableExample({ code: original }: { code: string }) {
  const [code, setCode] = useState(original)
  const [result, setResult] = useState<RunResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState<string | null>(null)
  const needsInput = /input\(/.test(code)
  const [stdin, setStdin] = useState('Amina\n')

  async function run() {
    setBusy(true)
    setFailure(null)
    try {
      setResult(await python.run(code, stdin))
    } catch (e) {
      setResult(null)
      setFailure(e instanceof TimeoutError ? e.message : 'Python could not start. Check your connection and reload the page.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <figure className="not-prose my-5 rounded-xl border border-rule bg-sheet overflow-hidden shadow-[var(--shadow-lift)]">
      <CodeEditor value={code} onChange={setCode} onRun={run} label="Example code" />
      <div className="flex flex-wrap items-center gap-2 border-t border-rule bg-paper/60 px-3 py-2">
        <button className="btn btn-pen h-8 px-3 text-[13.5px]" onClick={run} disabled={busy}>
          <Play size={14} aria-hidden /> {busy ? 'Running' : 'Run'}
        </button>
        {code !== original && (
          <button className="btn btn-ghost h-8 px-2.5 text-[13px]" onClick={() => { setCode(original); setResult(null) }}>
            <RotateCcw size={13} aria-hidden /> Reset
          </button>
        )}
        {needsInput && (
          <label className="ml-auto flex items-start gap-2 text-[12.5px] text-ink-2">
            <span className="pt-1.5">Input</span>
            <textarea
              className="field h-auto min-h-8 w-40 py-1 font-mono text-[13px] leading-5 resize-y"
              rows={1}
              value={stdin.replace(/\n$/, '')}
              onChange={(e) => setStdin(e.target.value + '\n')}
              aria-label="Program input, one line per input() call"
            />
          </label>
        )}
      </div>
      {(result || failure) && (
        <figcaption className="border-t border-rule bg-[#0f1630] px-4 py-3 font-mono text-[13px] leading-6 text-[#e6ebff] whitespace-pre-wrap" aria-live="polite">
          {failure && <span className="text-[#ffb4ad]">{failure}</span>}
          {result && (result.display || (!result.error && <span className="text-[#8f9bc4]">(no output)</span>))}
          {result?.error && (
            <>
              <span className="text-[#ffb4ad]">
                {result.error.type}: {result.error.message}
                {result.error.line ? ` (line ${result.error.line})` : ''}
              </span>
              {explain(result.error) && <span className="block font-sans text-[13px] text-[#c9d2f5] mt-1">{explain(result.error)}</span>}
            </>
          )}
        </figcaption>
      )}
    </figure>
  )
}
