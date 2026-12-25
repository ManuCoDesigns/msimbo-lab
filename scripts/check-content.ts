/**
 * Runs every exercise's reference solution against its visible and hidden tests,
 * and checks that the starter code does NOT already pass. Fails CI on any problem.
 *   npm run check:content
 */
import { loadPyodide } from 'pyodide'
import { HARNESS_PY, type TestResult } from '../src/grading/harness'
import { allExercises } from '../src/content'
import { grade10Private as basePrivate } from '../content-private/grade10.private'
import { grade10ExtraPrivate } from '../content-private/grade10.extra.private'

const grade10Private = [...basePrivate, ...grade10ExtraPrivate]

const py = await loadPyodide()
py.runPython(HARNESS_PY)
const grade = py.globals.get('msimbo_grade')

const privateByCode = new Map(grade10Private.map((p) => [p.code, p]))
let failures = 0

for (const ex of allExercises()) {
  const priv = privateByCode.get(ex.code)
  if (!priv) {
    console.error(`✗ ${ex.code}: no reference solution in content-private`)
    failures++
    continue
  }
  const tests = [...ex.tests, ...priv.hiddenTests]
  const results: TestResult[] = JSON.parse(grade(priv.solution, JSON.stringify(tests)))
  const bad = results.filter((r) => !r.passed)
  if (bad.length) {
    failures++
    console.error(`✗ ${ex.code} ${ex.title}`)
    for (const b of bad) console.error('   ', b.id, JSON.stringify({ got: b.got, expected: b.expected, error: b.error?.message }))
  } else {
    const starter: TestResult[] = JSON.parse(grade(ex.starter, JSON.stringify(tests)))
    if (starter.every((r) => r.passed)) {
      failures++
      console.error(`✗ ${ex.code}: the starter code already passes every test`)
    } else {
      console.log(`✓ ${ex.code} ${ex.title} (${tests.length} tests)`)
    }
  }
}

for (const p of grade10Private) {
  if (!allExercises().some((e) => e.code === p.code)) {
    failures++
    console.error(`✗ ${p.code}: private entry has no matching exercise`)
  }
}

if (failures) {
  console.error(`\n${failures} problem(s) found.`)
  process.exit(1)
}
console.log('\nAll exercises check out.')
