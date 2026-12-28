import {readFileSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,join,basename} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'

export const local = name => fileURLToPath(new URL(name, import.meta.url))
export const read = name => readFileSync(local(name), 'utf8')
export const hash = data => createHash('sha256').update(data).digest('hex')
const setting = process.env.S05_TYPESCRIPT || process.env.S063_TYPESCRIPT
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
  const modules = JSON.parse(read('modules.json'))
  const virtual = new Map(Object.entries(modules).map(([name,{ts}])=>[local(name+'.ts'),ts]))
  const host = ts.createCompilerHost(options)
  const fromDisk = host.getSourceFile.bind(host)
  host.getSourceFile = (file,version,...rest) => virtual.has(file)
    ? ts.createSourceFile(file,virtual.get(file),version,true)
    : fromDisk(file,version,...rest)
  const good = ts.createProgram([local('fixture.ts'),...virtual.keys()],options,host)
  const bad = ts.createProgram([local('bad-shape.ts')],options)
  const codes = program => ts.getPreEmitDiagnostics(program).map(d=>d.code)
  const strict = codes(good), malformed = codes(bad)
  const emitted = new Map()
  good.emit(undefined, (file,text) => {
    if (file.endsWith('.js')) emitted.set(basename(file,'.js'),text)
  })
  assert.equal(emitted.size,virtual.size+1,'Expected a complete emit, diagnostics '+JSON.stringify(strict))
  const original = new Map([['fixture',read('fixture.mjs')],
    ...Object.entries(modules).map(([key,pair])=>[key,pair.js])])
  for (const [key,js] of original) {
    const normalized = ts.transpileModule(js,{compilerOptions:{...options,allowJs:true,noEmitOnError:false},
      fileName:key+'.js'}).outputText
    assert.equal(normalized,emitted.get(key),'Unmatched program '+key)
  }
  return {original,emitted,compiler:{strict,malformed,sameProgram:true,modules:virtual.size}}
}
