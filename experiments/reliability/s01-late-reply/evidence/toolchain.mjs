import {readFileSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'

export const local = name => fileURLToPath(new URL(name, import.meta.url))
export const read = name => readFileSync(local(name), 'utf8')
export const hash = data => createHash('sha256').update(data).digest('hex')
const setting = process.env.S01_TYPESCRIPT || process.env.S063_TYPESCRIPT
const root = setting && resolve(setting)
const lib = root && join(root, 'lib')
export function identify() {
  assert(root, 'Set S063_TYPESCRIPT to the TypeScript package directory')
  const defs = readdirSync(lib).filter(f => /^lib.*\.d\.ts$/.test(f)).sort()
  return {
    node: process.version,
    typescript: JSON.parse(readFileSync(join(root,'package.json'))).version,
    compiler: hash(readFileSync(join(lib,'typescript.js'))),
    declarations: hash(defs.map(f=>f+' '+hash(readFileSync(join(lib,f)))).join('\n'))
  }
}

export function compile() {
  const installed = identify()
  assert.deepEqual(installed, JSON.parse(read('compiler.json')), 'Use the frozen Node and TypeScript versions')
  const ts = createRequire(import.meta.url)(join(lib,'typescript.js'))
  const options = {target: ts.ScriptTarget.ES2024, module: ts.ModuleKind.ESNext, strict: true,
    types: [], lib: ['lib.es2024.d.ts'], noEmitOnError: true, erasableSyntaxOnly: true}
  const program = name => ts.createProgram([local(name)], options)
  const codes = p => ts.getPreEmitDiagnostics(p).map(d => d.code)
  const good = program('fixture.ts')
  const strict = codes(good)
  const malformed = codes(program('bad-shape.ts'))
  let emitted
  good.emit(undefined, (name, text) => { if (name.endsWith('.js')) emitted = text })
  assert.ok(emitted, 'Valid fixture must emit. Diagnostics '+JSON.stringify(strict))
  // Use the same printer for a syntax comparison only. Execute the original JS bytes.
  const normalized = ts.transpileModule(read('fixture.mjs'), {compilerOptions: {...options,
    allowJs: true, noEmitOnError: false}, fileName:'fixture.js'}).outputText
  const sameProgram = emitted === normalized
  assert.ok(sameProgram, 'Runtime control invalid. Resolve the mismatch before collecting traces.')
  return {emitted, compiler:{strict, malformed, sameProgram}}
}
