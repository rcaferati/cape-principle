import {readFileSync, readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'

export const local = name => fileURLToPath(new URL(name, import.meta.url))
export const read = name => readFileSync(local(name), 'utf8')
export const hash = data => createHash('sha256').update(data).digest('hex')
assert(process.env.S063_TYPESCRIPT, 'Set S063_TYPESCRIPT to the TypeScript package directory')
const root = resolve(process.env.S063_TYPESCRIPT)
const lib = join(root, 'lib')
export function identify() {
  const defs = readdirSync(lib).filter(f => /^lib.*\.d\.ts$/.test(f)).sort()
  return {
    node: process.version,
    typescript: JSON.parse(readFileSync(join(root,'package.json'))).version,
    compiler: hash(readFileSync(join(lib,'typescript.js'))),
    declarations: hash(defs.map(f=>f+' '+hash(readFileSync(join(lib,f)))).join('\n'))
  }
}

pin()
export const ts=createRequire(import.meta.url)(join(lib,'typescript.js'))
export function pin(){
  assert.deepEqual(identify(),JSON.parse(read('compiler.json')))
}
export const options={target:ts.ScriptTarget.ES2024,module:ts.ModuleKind.ESNext,strict:true,
  erasableSyntaxOnly:true,types:[],lib:['lib.es2024.d.ts'],skipLibCheck:true}
export const emit=(s,js=false)=>ts.transpileModule(s,{compilerOptions:{...options,allowJs:js},fileName:js?'task.js':'task.ts'}).outputText
export function diagnose(s){
  const path=local('task.ts'),host=ts.createCompilerHost(options),prior=host.getSourceFile.bind(host)
  host.getSourceFile=(file,...rest)=>file===path?ts.createSourceFile(file,s,options.target,true):prior(file,...rest)
  return ts.getPreEmitDiagnostics(ts.createProgram([path],options,host))
    .map(d=>'TS'+d.code+' '+ts.flattenDiagnosticMessageText(d.messageText,' '))
}
