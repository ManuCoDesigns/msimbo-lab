export type TestKind = 'io' | 'function' | 'assert'

/** A test the learner can see. Hidden tests live outside the app bundle (content-private/). */
export interface TestCase {
  id: string
  kind: TestKind
  /** Short description shown to the learner, e.g. "A mark of 85 gives A". */
  label: string
  /** Lines fed to input() while the program runs (any kind). */
  stdin?: string
  /** function: a Python expression evaluated after the program runs, e.g. "area(3, 4)". */
  call?: string
  /** io: exact expected output. function: a Python literal compared with ==. */
  expected?: string
  /** assert: Python statements run after the program; passes if no exception. */
  check?: string
  hidden?: boolean
  weight?: number
}

export type Difficulty = 'core' | 'challenge'

export interface Exercise {
  /** Curriculum code, e.g. CS10.3.4-E01 */
  code: string
  title: string
  difficulty: Difficulty
  /** Markdown task description */
  prompt: string
  starter: string
  /** Pre-filled program input for the Run button */
  sampleInput?: string
  hints: string[]
  tests: TestCase[]
}

export interface Unit {
  id: string
  title: string
  /** Markdown. ```python blocks become runnable examples. */
  lesson: string
  exercises: Exercise[]
}

export interface SubStrand {
  /** e.g. "3.4" */
  code: string
  title: string
  /** lab = coding exercises; theory = notes + quizzes (v1.1) */
  mode: 'lab' | 'theory'
  outcomes: string[]
  units: Unit[]
}

export interface Strand {
  code: string
  title: string
  summary: string
  subStrands: SubStrand[]
}

export interface Grade {
  level: 10 | 11
  title: string
  status: 'available' | 'planned'
  strands: Strand[]
}

/** Private side of an exercise: never shipped to learners. */
export interface PrivateExercise {
  code: string
  solution: string
  hiddenTests: TestCase[]
}
