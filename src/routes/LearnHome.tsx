import { Link } from '@tanstack/react-router'
import { ArrowRight, Flame } from 'lucide-react'
import { AppShell } from '../components/AppShell'
import { LevelBadge, Meter } from '../components/ui'
import { allExercises, exercisesOf, findExercise, labSubStrands } from '../content'
import { computeLevel } from '../lib/cbc'
import { grade10 } from '../content'
import { quizCode } from '../content/quizzes'
import { streak, useProgress } from '../lib/progress'
import { useSession } from '../lib/session'

export function LearnHome() {
  const { profile } = useSession()
  const state = useProgress()
  const list = allExercises()
  const passed = list.filter((e) => (state.attempts[e.code]?.bestScore ?? 0) >= 100).length
  // Next: an exercise already started but not passed, else the first not passed.
  const started = list.find((e) => state.attempts[e.code] && (state.attempts[e.code].bestScore ?? 0) < 100 && (state.attempts[e.code].runs > 0 || state.attempts[e.code].submits > 0))
  const next = started ?? list.find((e) => (state.attempts[e.code]?.bestScore ?? 0) < 100)
  const nextRef = next && findExercise(next.code)
  const days = streak(state.days)
  const firstName = profile?.fullName.split(' ')[0] ?? ''

  return (
    <AppShell>
      <header className="mb-8">
        <h1 className="text-[30px] sm:text-[34px] font-bold leading-tight">Habari, {firstName}.</h1>
        <p className="mt-2 text-[15.5px] text-ink-2">
          {passed === 0 ? 'Start with your first program. It takes about two minutes.' : `You have passed ${passed} of ${list.length} exercises in Software Development.`}
        </p>
      </header>

      {nextRef ? (
        <Link
          to="/learn/x/$code"
          params={{ code: nextRef.exercise.code }}
          className="group block ruled-soft rounded-[var(--radius-card)] border border-rule shadow-[var(--shadow-lift)] pl-[60px] pr-6 py-6 sm:py-7 hover:border-pen transition-colors"
        >
          <p className="text-[13.5px] font-semibold text-pen">
            {started ? 'Continue where you left off' : passed === 0 ? 'Your first exercise' : 'Up next'}
          </p>
          <h2 className="mt-1 text-[24px] sm:text-[28px] font-bold leading-tight">{nextRef.exercise.title}</h2>
          <p className="mt-1 text-[14.5px] text-ink-2">
            {nextRef.subStrand.code} {nextRef.subStrand.title}: {nextRef.unit.title}
          </p>
          <span className="btn btn-pen mt-5 group-hover:bg-pen-deep">
            {started ? 'Continue' : 'Start'} <ArrowRight size={16} aria-hidden />
          </span>
        </Link>
      ) : (
        <div className="ruled-soft rounded-[var(--radius-card)] border border-rule pl-[60px] pr-6 py-7">
          <p className="hand text-[34px] text-tick leading-none">All done. Excellent work!</p>
          <p className="mt-2 text-ink-2">You have passed every Grade 10 exercise. Try improving your hints-free record or help a classmate.</p>
        </div>
      )}

      <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_280px]">
        <div>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-[18px] font-bold">3.0 Software Development</h2>
            <Link to="/learn/map" className="text-[14px] font-semibold text-pen hover:underline">
              Full curriculum
            </Link>
          </div>
          <ul className="card divide-y divide-rule">
            {labSubStrands().map(({ subStrand }) => {
              const exs = exercisesOf(subStrand)
              const done = exs.filter((e) => (state.attempts[e.code]?.bestScore ?? 0) >= 100).length
              const lvl = computeLevel(exs, state.attempts)
              return (
                <li key={subStrand.code}>
                  <Link to="/learn/s/$sub" params={{ sub: subStrand.code }} className="flex items-center gap-4 px-4 sm:px-5 py-4 hover:bg-paper/70 transition-colors">
                    <span className="font-mono text-[13px] text-ink-3 w-8 shrink-0">{subStrand.code}</span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-semibold text-[15px] truncate">{subStrand.title}</span>
                      <span className="flex items-center gap-3 mt-1.5">
                        <Meter value={(done / exs.length) * 100} tone={done === exs.length ? 'tick' : 'pen'} className="w-28 sm:w-40" label={`${subStrand.title} progress`} />
                        <span className="text-[12.5px] text-ink-3 tabular-nums">
                          {done}/{exs.length}
                        </span>
                      </span>
                    </span>
                    <LevelBadge level={lvl.level} inProgress={lvl.inProgress} />
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-2 text-[14px] font-semibold">
              <Flame size={17} className={days > 0 ? 'text-margin' : 'text-ink-3'} aria-hidden /> Coding streak
            </div>
            <p className="mt-2 text-[15px]">
              <span className="text-[26px] font-bold tabular-nums">{days}</span> {days === 1 ? 'day' : 'days'}
            </p>
            <p className="mt-1 text-[13px] text-ink-3">{days > 0 ? 'Code today to keep it going.' : 'Run any code today to start one.'}</p>
          </div>
          <Link to="/learn/map" className="card p-5 block hover:border-pen transition-colors">
            <h3 className="text-[14px] font-semibold">Theory quizzes</h3>
            {(() => {
              const subs = grade10.strands.flatMap((s) => s.subStrands.filter((x) => x.mode === 'theory'))
              const done = subs.filter((x) => (state.attempts[quizCode(x.code)]?.submits ?? 0) > 0).length
              return (
                <>
                  <p className="mt-2 text-[15px]">
                    <span className="text-[26px] font-bold tabular-nums">{done}</span> of {subs.length} done
                  </p>
                  <p className="mt-1 text-[13px] text-ink-3">Computer foundations and networking: short notes and a quiz each.</p>
                </>
              )
            })()}
          </Link>
          <div className="card p-5">
            <h3 className="text-[14px] font-semibold">How marking works</h3>
            <ul className="mt-2.5 space-y-2 text-[13.5px] text-ink-2 leading-snug">
              <li><b className="text-ink">Run</b> tries your program with the Program input.</li>
              <li><b className="text-ink">Submit</b> checks it against the tests and records your score.</li>
              <li>Your CBC level for each sub-strand updates from your best scores.</li>
            </ul>
          </div>
        </aside>
      </section>
    </AppShell>
  )
}
