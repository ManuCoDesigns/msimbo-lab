import { Link, useParams } from '@tanstack/react-router'
import clsx from 'clsx'
import { ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { Markdown } from '../components/Markdown'
import { LevelBadge, Mark } from '../components/ui'
import { exercisesOf, findSubStrand } from '../content'
import { computeLevel, LEVELS, theoryLevel } from '../lib/cbc'
import { progress } from '../lib/progress'
import { quizCode, theory } from '../content/quizzes'
import { Quiz } from '../components/Quiz'
import type { Strand, SubStrand } from '../content/types'
import { useProgress } from '../lib/progress'
import { NotFound } from './NotFound'

export function SubStrandPage() {
  const { sub } = useParams({ from: '/learn/s/$sub' })
  const found = findSubStrand(10, sub)
  const state = useProgress()
  const [unitId, setUnitId] = useState(found?.subStrand.units[0]?.id)
  if (!found) return <NotFound />
  if (found.subStrand.mode === 'theory') return <TheoryPage subStrand={found.subStrand} strand={found.strand} />
  const { subStrand, strand } = found
  const unit = subStrand.units.find((u) => u.id === unitId) ?? subStrand.units[0]
  const lvl = computeLevel(exercisesOf(subStrand), state.attempts)

  return (
    <AppShell wide>
      <Link to="/learn/map" className="btn btn-ghost -ml-3 h-9 px-2.5 text-[14px] mb-3">
        <ChevronLeft size={17} aria-hidden /> {strand.code} {strand.title}
      </Link>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px] items-start">
        <div className="min-w-0">
          <header className="mb-6">
            <p className="font-mono text-[14px] text-ink-3">Sub-strand {subStrand.code}</p>
            <h1 className="text-[30px] sm:text-[34px] font-bold leading-tight mt-1">{subStrand.title}</h1>
            <div className="mt-4 rounded-xl border border-rule bg-sheet px-5 py-4">
              <p className="text-[13.5px] font-semibold text-ink-2">By the end of this sub-strand you should be able to:</p>
              <ul className="mt-2 space-y-1.5 text-[14.5px]">
                {subStrand.outcomes.map((o) => (
                  <li key={o} className="flex gap-2.5">
                    <span className="mt-[9px] size-1.5 rounded-full bg-pen shrink-0" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>
          </header>

          {subStrand.units.length > 1 && (
            <div role="tablist" className="flex gap-5 border-b border-rule mb-6">
              {subStrand.units.map((u) => (
                <button key={u.id} role="tab" aria-selected={u.id === unit.id} onClick={() => setUnitId(u.id)} className={clsx('pb-2.5 -mb-px text-[15px] font-semibold border-b-2', u.id === unit.id ? 'border-pen text-ink' : 'border-transparent text-ink-3 hover:text-ink')}>
                  {u.title}
                </button>
              ))}
            </div>
          )}
          <article className="card px-5 sm:px-8 py-7">
            {subStrand.units.length === 1 && <h2 className="text-[22px] font-bold mb-4">{unit.title}</h2>}
            <Markdown runnable>{unit.lesson}</Markdown>
          </article>
        </div>

        <aside className="lg:sticky lg:top-8 space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold">Your level</h2>
              <LevelBadge level={lvl.level} inProgress={lvl.inProgress} full />
            </div>
            <p className="mt-2 text-[13.5px] text-ink-2">
              {lvl.inProgress
                ? `You've tried ${lvl.attempted} of ${lvl.total} exercises. Try at least ${Math.ceil(lvl.total / 2)} to get a level.`
                : lvl.level
                  ? `${LEVELS[lvl.level].meaning}. Average best score ${lvl.average}%.`
                  : 'Submit an exercise to get your first level.'}
            </p>
          </div>
          {subStrand.units.map((u) => (
            <div key={u.id} className="card overflow-hidden">
              <h3 className="px-5 pt-4 pb-2 text-[13.5px] font-semibold text-ink-2">{u.title}</h3>
              <ol className="pb-2">
                {u.exercises.map((e) => {
                  const a = state.attempts[e.code]
                  const passed = (a?.bestScore ?? 0) >= 100
                  return (
                    <li key={e.code}>
                      <Link to="/learn/x/$code" params={{ code: e.code }} className="flex items-center gap-3 px-5 py-2.5 hover:bg-paper/70">
                        <span className="w-5 grid place-items-center shrink-0">
                          {passed ? <Mark ok size={19} /> : a?.submits ? <span className="text-[11px] font-bold text-ae tabular-nums">{Math.round(a.bestScore)}</span> : <span className="size-2 rounded-full border-2 border-rule-strong" />}
                        </span>
                        <span className="flex-1 text-[14.5px] font-medium">{e.title}</span>
                        {e.difficulty === 'challenge' && <span className="text-[11.5px] font-semibold text-ae bg-amber-wash rounded-full px-2 py-0.5">Challenge</span>}
                      </Link>
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}
        </aside>
      </div>
    </AppShell>
  )
}

function TheoryPage({ subStrand, strand }: { subStrand: SubStrand; strand: Strand }) {
  const state = useProgress()
  const content = theory[subStrand.code]
  if (!content) return <NotFound />
  const code = quizCode(subStrand.code)
  const best = state.attempts[code]?.bestScore ?? 0
  const tried = (state.attempts[code]?.submits ?? 0) > 0
  const lvl = tried ? theoryLevel(best) : null
  const siblings = strand.subStrands
  const pos = siblings.findIndex((s) => s.code === subStrand.code)
  const next = siblings[pos + 1]

  return (
    <AppShell wide>
      <Link to="/learn/map" className="btn btn-ghost -ml-3 h-9 px-2.5 text-[14px] mb-3">
        <ChevronLeft size={17} aria-hidden /> {strand.code} {strand.title}
      </Link>
      <div className="grid gap-8 lg:grid-cols-[1fr_320px] items-start">
        <div className="min-w-0">
          <header className="mb-6">
            <p className="font-mono text-[14px] text-ink-3">Sub-strand {subStrand.code}</p>
            <h1 className="text-[30px] sm:text-[34px] font-bold leading-tight mt-1">{subStrand.title}</h1>
          </header>
          <article className="card px-5 sm:px-8 py-7">
            <h2 className="text-[20px] font-bold mb-4">Key notes</h2>
            <Markdown>{content.notes}</Markdown>
          </article>
          <section className="mt-8" aria-labelledby="quiz-title">
            <h2 id="quiz-title" className="text-[20px] font-bold">Check your understanding</h2>
            <p className="mt-1 mb-4 text-[14.5px] text-ink-2">{content.questions.length} questions. Your best score sets your level for this sub-strand.</p>
            <Quiz key={subStrand.code} questions={content.questions} best={best} onMarked={(score, answers) => progress.recordQuiz(code, `10-${subStrand.code}`, score, answers)} />
          </section>
        </div>
        <aside className="lg:sticky lg:top-8 space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold">Your level</h2>
              <LevelBadge level={lvl} full />
            </div>
            <p className="mt-2 text-[13.5px] text-ink-2">{lvl ? `${LEVELS[lvl].meaning}. Best quiz score ${best}%.` : 'Mark the quiz to get your level.'}</p>
          </div>
          <div className="card p-5">
            <h2 className="text-[15px] font-bold">Learning outcomes</h2>
            <ul className="mt-2 space-y-1.5 text-[14px]">
              {subStrand.outcomes.map((o) => (
                <li key={o} className="flex gap-2.5">
                  <span className="mt-[8px] size-1.5 rounded-full bg-pen shrink-0" />
                  {o}
                </li>
              ))}
            </ul>
          </div>
          {next && (
            <Link to="/learn/s/$sub" params={{ sub: next.code }} className="card p-5 block hover:border-pen transition-colors">
              <span className="text-[13px] text-ink-3">Next</span>
              <span className="block font-semibold text-[15px] mt-0.5">
                {next.code} {next.title}
              </span>
            </Link>
          )}
        </aside>
      </div>
    </AppShell>
  )
}
