import clsx from 'clsx'
import { RotateCcw, Send } from 'lucide-react'
import { useState } from 'react'
import { Mark } from './ui'
import type { QuizQuestion } from '../content/quizzes'

interface Props {
  questions: QuizQuestion[]
  best: number
  onMarked: (score: number, answers: number[]) => void
}

/** Multiple-choice quiz marked on the spot, with the reason for each answer. */
export function Quiz({ questions, best, onMarked }: Props) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null))
  const [marked, setMarked] = useState(false)
  const unanswered = answers.filter((a) => a === null).length
  const correct = answers.filter((a, i) => a === questions[i].answer).length

  function mark() {
    setMarked(true)
    onMarked(Math.round((correct / questions.length) * 100), answers.map((a) => a ?? -1))
  }

  function retry() {
    setAnswers(questions.map(() => null))
    setMarked(false)
  }

  return (
    <div>
      <ol className="space-y-5">
        {questions.map((q, qi) => {
          const chosen = answers[qi]
          const right = chosen === q.answer
          return (
            <li key={q.id} className={clsx('rounded-xl border bg-sheet px-5 py-4', marked ? (right ? 'border-tick/30' : 'border-margin/30') : 'border-rule')}>
              <fieldset disabled={marked}>
                <legend className="flex gap-3 text-[15.5px] font-semibold leading-snug">
                  <span className="text-ink-3 tabular-nums">{qi + 1}.</span>
                  <span className="flex-1">{q.prompt}</span>
                  {marked && <Mark ok={right} size={22} animate={right} />}
                </legend>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const isAnswer = oi === q.answer
                    const isChosen = chosen === oi
                    return (
                      <label
                        key={oi}
                        className={clsx(
                          'flex items-center gap-3 rounded-lg border px-3.5 min-h-11 py-2 text-[14.5px] cursor-pointer transition-colors',
                          !marked && (isChosen ? 'border-pen bg-pen-wash' : 'border-rule hover:border-rule-strong'),
                          marked && isAnswer && 'border-tick bg-tick-wash',
                          marked && isChosen && !isAnswer && 'border-margin bg-cross-wash',
                          marked && !isAnswer && !isChosen && 'border-rule opacity-60',
                          marked && 'cursor-default',
                        )}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          className="accent-[var(--color-pen)] size-4 shrink-0"
                          checked={isChosen}
                          onChange={() => setAnswers(answers.map((a, i) => (i === qi ? oi : a)))}
                        />
                        <span>{opt}</span>
                      </label>
                    )
                  })}
                </div>
                {marked && (
                  <p className={clsx('mt-3 text-[14px] leading-snug', right ? 'text-ink-2' : 'text-ink')}>
                    {!right && (
                      <span className="font-semibold text-margin">
                        {chosen === null ? 'Not answered. ' : 'Not quite. '}
                      </span>
                    )}
                    {q.explain}
                  </p>
                )}
              </fieldset>
            </li>
          )
        })}
      </ol>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {marked ? (
          <>
            <span className={clsx('hand text-[40px] leading-none rotate-[-4deg]', correct === questions.length ? 'text-tick' : 'text-margin')}>
              {correct}/{questions.length}
            </span>
            <span className={clsx('hand text-[24px]', correct === questions.length ? 'text-tick' : 'text-margin')}>
              {correct === questions.length ? 'Full marks!' : correct >= questions.length * 0.6 ? 'Good. Read the corrections.' : 'Read the notes and try again.'}
            </span>
            <button className="btn btn-line ml-auto" onClick={retry}>
              <RotateCcw size={15} aria-hidden /> Try again
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-pen" onClick={mark}>
              <Send size={15} aria-hidden /> Mark my answers
            </button>
            <span className="text-[13px] text-ink-3">
              {unanswered > 0 ? `${unanswered} question${unanswered === 1 ? '' : 's'} not answered yet.` : 'All answered.'}
              {best > 0 && ` Your best so far: ${best}%.`}
            </span>
          </>
        )}
      </div>
    </div>
  )
}
