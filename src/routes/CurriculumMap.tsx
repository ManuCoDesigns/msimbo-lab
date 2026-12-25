import { Link } from '@tanstack/react-router'
import clsx from 'clsx'
import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { AppShell } from '../components/AppShell'
import { LevelBadge, Meter, PageHeader } from '../components/ui'
import { exercisesOf, grades } from '../content'
import { computeLevel, theoryLevel } from '../lib/cbc'
import { quizCode } from '../content/quizzes'
import { useProgress } from '../lib/progress'

export function CurriculumMap() {
  const state = useProgress()
  const [level, setLevel] = useState<10 | 11>(10)
  const grade = grades.find((g) => g.level === level)!

  return (
    <AppShell>
      <PageHeader title="Curriculum" lead="Every exercise in the lab is tied to a sub-strand of the KICD Senior School Computer Science design.">
        <div role="tablist" className="grid grid-cols-2 p-1 rounded-xl bg-sheet border border-rule">
          {grades.map((g) => (
            <button key={g.level} role="tab" aria-selected={level === g.level} onClick={() => setLevel(g.level)} className={clsx('h-9 px-5 rounded-[9px] text-[14px] font-semibold', level === g.level ? 'bg-pen text-white' : 'text-ink-2 hover:text-ink')}>
              {g.title}
            </button>
          ))}
        </div>
      </PageHeader>

      {grade.status === 'planned' ? (
        <div className="ruled rounded-[var(--radius-card)] border border-rule pl-[60px] pr-6 py-8">
          <h2 className="text-[20px] font-bold">Grade 11 arrives with the 2027 rollout</h2>
          <p className="mt-2 text-ink-2 max-w-[60ch]">
            Grade 11 starts nationally in January 2027. Its units will be added here once the KICD Grade 11 Computer Science design is mapped. Your Grade 10 progress carries over.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {grade.strands.map((strand) => (
            <section key={strand.code} aria-labelledby={`strand-${strand.code}`}>
              <div className="flex items-baseline gap-3 mb-3">
                <span className="font-mono text-[14px] text-ink-3">{strand.code}</span>
                <div>
                  <h2 id={`strand-${strand.code}`} className="text-[20px] font-bold">{strand.title}</h2>
                  <p className="text-[14px] text-ink-2">{strand.summary}</p>
                </div>
              </div>
              <ul className="card divide-y divide-rule">
                {strand.subStrands.map((ss) => {
                  if (ss.mode === 'theory') {
                    const a = state.attempts[quizCode(ss.code)]
                    return (
                      <li key={ss.code}>
                        <Link to="/learn/s/$sub" params={{ sub: ss.code }} className="flex items-center gap-4 px-5 py-4 hover:bg-paper/70 transition-colors">
                          <span className="font-mono text-[13px] text-ink-3 w-8 shrink-0">{ss.code}</span>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-[15px]">{ss.title}</p>
                            <p className="text-[13px] text-ink-3 mt-0.5">{a?.submits ? `Notes and quiz. Best score ${a.bestScore}%.` : 'Notes and a 5-question quiz'}</p>
                          </div>
                          <LevelBadge level={a?.submits ? theoryLevel(a.bestScore) : null} />
                          <ChevronRight size={18} className="text-ink-3 shrink-0" aria-hidden />
                        </Link>
                      </li>
                    )
                  }
                  const exs = exercisesOf(ss)
                  const done = exs.filter((e) => (state.attempts[e.code]?.bestScore ?? 0) >= 100).length
                  const lvl = computeLevel(exs, state.attempts)
                  return (
                    <li key={ss.code}>
                      <Link to="/learn/s/$sub" params={{ sub: ss.code }} className="flex items-center gap-4 px-5 py-4 hover:bg-paper/70 transition-colors">
                        <span className="font-mono text-[13px] text-ink-3 w-8 shrink-0">{ss.code}</span>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-[15px]">{ss.title}</p>
                          <div className="flex items-center gap-3 mt-1.5">
                            <Meter value={(done / exs.length) * 100} tone={done === exs.length ? 'tick' : 'pen'} className="w-32 sm:w-48" label={`${ss.title} progress`} />
                            <span className="text-[12.5px] text-ink-3 tabular-nums">
                              {done} of {exs.length} passed
                            </span>
                          </div>
                        </div>
                        <LevelBadge level={lvl.level} inProgress={lvl.inProgress} />
                        <ChevronRight size={18} className="text-ink-3 shrink-0" aria-hidden />
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </AppShell>
  )
}
