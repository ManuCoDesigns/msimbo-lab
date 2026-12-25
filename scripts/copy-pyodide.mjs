// Copies the Pyodide runtime into public/pyodide so the lab works offline and on school LANs
// without depending on a CDN. Runs before dev and build.
import { cpSync, mkdirSync, existsSync } from 'node:fs'
const src = new URL('../node_modules/pyodide/', import.meta.url)
const dest = new URL('../public/pyodide/', import.meta.url)
mkdirSync(dest, { recursive: true })
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  if (!existsSync(new URL(f, src))) throw new Error(`Missing pyodide/${f}. Run npm install.`)
  cpSync(new URL(f, src), new URL(f, dest))
}
console.log('Pyodide copied to public/pyodide')
