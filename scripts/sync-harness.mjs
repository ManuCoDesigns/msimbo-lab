// Copies the grading harness into the edge function's shared folder so browser, server
// and CI always grade with the same Python code.
import { readFileSync, writeFileSync } from 'node:fs'
const src = readFileSync(new URL('../src/grading/harness.ts', import.meta.url), 'utf8')
writeFileSync(new URL('../supabase/functions/_shared/harness.ts', import.meta.url), '// Generated from src/grading/harness.ts by scripts/sync-harness.mjs. Do not edit.\n' + src)
console.log('Harness synced to supabase/functions/_shared/harness.ts')
