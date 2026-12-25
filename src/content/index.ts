import { grade10 } from './grade10'
import type { Exercise, Grade, Strand, SubStrand, Unit } from './types'

export * from './types'

export const grade11: Grade = {
  level: 11,
  title: 'Grade 11',
  status: 'planned',
  strands: [],
}

export const grades: Grade[] = [grade10, grade11]

export interface ExerciseRef {
  exercise: Exercise
  unit: Unit
  subStrand: SubStrand
  strand: Strand
  grade: Grade
  /** position among all exercises of the sub-strand */
  index: number
}

const index = new Map<string, ExerciseRef>()
const subIndex = new Map<string, { subStrand: SubStrand; strand: Strand; grade: Grade }>()

for (const grade of grades) {
  for (const strand of grade.strands) {
    for (const subStrand of strand.subStrands) {
      subIndex.set(subKey(grade.level, subStrand.code), { subStrand, strand, grade })
      let i = 0
      for (const unit of subStrand.units) {
        for (const exercise of unit.exercises) {
          index.set(exercise.code, { exercise, unit, subStrand, strand, grade, index: i++ })
        }
      }
    }
  }
}

export function subKey(level: number, code: string) {
  return `${level}-${code}`
}

export function allExercises(): Exercise[] {
  return [...index.values()].map((r) => r.exercise)
}

export function findExercise(code: string) {
  return index.get(code)
}

export function findSubStrand(level: number, code: string) {
  return subIndex.get(subKey(level, code))
}

export function exercisesOf(sub: SubStrand): Exercise[] {
  return sub.units.flatMap((u) => u.exercises)
}

export function labSubStrands(grade: Grade = grade10) {
  return grade.strands.flatMap((s) => s.subStrands.filter((ss) => ss.mode === 'lab').map((ss) => ({ strand: s, subStrand: ss })))
}

/** The exercise after this one in curriculum order, if any. */
export function nextExercise(code: string): Exercise | undefined {
  const list = allExercises()
  const i = list.findIndex((e) => e.code === code)
  return i >= 0 ? list[i + 1] : undefined
}

export { grade10 }
