import { Link } from '@tanstack/react-router'
import { AppShell } from '../components/AppShell'
import { LevelBadge, Mark, Meter, PageHeader } from '../components/ui'
import { exercisesOf, findExercise, labSubStrands } from '../content'
import { computeLevel, LEVELS } from '../lib/cbc'
import { useProgress } from '../lib/progress'
import { useSession } from '../lib/session'

export function ProgressPage() {
  const { profile } = useSession()
  const state = useProgress()
  const subs = labSubStrands()
  const recent = Object.entries(state.attempts)
    .flatMap(([code, a]) => a.history.map((h) => ({ code, ...h })))
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 12)

  return (
    <AppShell>
      <PageHeader
        title="My progress"
        lead={profile?.mode === 'practice' ? 'Practice mode: these levels are worked out from your visible checks and saved on this device.' : 'Levels come from your official scores, including hidden checks.'}
      />

      <section className="card overflow-hidden">
        <div className="hidden sm:grid grid-cols-[48px_1fr_180px_150px] gap-4 px-5 py-3 border-b border-rule text-[13px] font-semibold text-ink-2">
          <span>Code</span>
          <span>Sub-strand</span>
          <span>Exercises passed</span>
          <span className="text-right">CBC level</span>
        </div>
        <ul className="divide-y divide-rule">
          {subs.map(({ subStrand }) => {
            const exs = exercisesOf(subStrand)
            const lvl = computeLevel(exs, state.attempts)
            return (
              <li key={subStrand.code} className="grid grid-cols-[40px_1fr_auto] sm:grid-cols-[48px_1fr_180px_150px] gap-x-4 gap-y-2 items-center px-5 py-4">
                <span className="font-mono text-[13px] text-ink-3">{subStrand.code}</span>
                <div className="min-w-0">
                  <Link to="/learn/s/$sub" params={{ sub: subStrand.code }} className="font-semibold text-[15px] hover:text-pen">
                    {subStrand.title}
                  </Link>
                  <p className="text-[13px] text-ink-3 mt-0.5">{lvl.inProgress ? `${lvl.attempted} of ${lvl.total} tried. Try at least half to get a level.` : lvl.level ? `${LEVELS[lvl.level].meaning}. Average ${lvl.average}%.` : 'Not started yet.'}</p>
                </div>
                <div className="col-start-2 sm:col-start-auto flex items-center gap-3">
                  <Meter value={(lvl.passed / lvl.total) * 100} tone={lvl.passed === lvl.total ? 'tick' : 'pen'} className="flex-1" label={`${subStrand.title} exercises passed`} />
                  <span className="text-[13px] tabular-nums text-ink-2 w-10">
                    {lvl.passed}/{lvl.total}
                  </span>
                </div>
                <div className="row-start-1 col-start-3 sm:row-start-auto sm:col-start-auto text-right">
                  <LevelBadge level={lvl.level} inProgress={lvl.inProgress} full />
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-[18px] font-bold mb-3">Recent submissions</h2>
        {recent.length === 0 ? (
          <p className="text-ink-2 text-[15px]">
            Nothing yet. <Link to="/learn" className="text-pen font-semibold hover:underline">Start an exercise</Link> and press Submit to see your scores here.
          </p>
        ) : (
          <ul className="card divide-y divide-rule">
            {recent.map((r) => {
              const ref = findExercise(r.code)
              return (
                <li key={r.code + r.at}>
                  <Link to="/learn/x/$code" params={{ code: r.code }} className="flex items-center gap-3 px-5 py-3 hover:bg-paper/70">
                    <Mark ok={r.score >= 100} size={20} />
                    <span className="flex-1 min-w-0">
                      <span className="block font-medium text-[14.5px] truncate">{ref?.exercise.title ?? r.code}</span>
                      <span className="block text-[12.5px] text-ink-3">
                        {ref?.subStrand.code} {ref?.subStrand.title}, {new Date(r.at).toLocaleString('en-KE', { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </span>
                    <span className="text-[14px] font-semibold tabular-nums">{r.score}%</span>
                    {!r.official && <span className="hidden sm:inline text-[11.5px] text-ink-3">practice</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </AppShell>
  )
}
