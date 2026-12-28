import {readFileSync, mkdtempSync, mkdirSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'

const args = process.argv.slice(2)
assert(args.length === 1 && ['--record','--check'].includes(args[0]),'Use --record or --check')
const here = fileURLToPath(new URL('.',import.meta.url))
const read = file => readFileSync(resolve(here,file))
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const edition = JSON.parse(read('edition.json'))
function validate(name, expected) {
  const manifest = read(name)
  assert.equal(sha(manifest),expected,'Seal mismatch '+name)
  for (const entry of manifest.toString().trimEnd().split('\n')) {
    const [hash,file] = entry.split('  ')
    assert.equal(sha(read(file)),edition[file]?.[hash] ?? hash,'Changed input '+file)
  }
}
validate('forecast.sha256','58f16085af9aa01c15be18f8bb6fde634933f38225539c7a1f2edb85749f4f43')
const seal = read('freeze.lock').toString().trim()
validate('freeze.sha256',seal)
const {grid,inputLine} = await import('./grid.mjs')
const {score,verdicts} = await import('./score.mjs')
const {pin,diagnose,emit} = await import('../S06.3-the-cost-of-distinct-decisions/toolchain.mjs')
const {erase} = await import('../S06.3-the-cost-of-distinct-decisions/erase.mjs')

// All three runtimes consume exactly the same text, one history per line.
const folder = mkdtempSync(join(tmpdir(),'cape-s14-'))
const exec = (name,args) => execFileSync(name,args,{cwd:folder,encoding:'utf8',
  timeout:120000,maxBuffer:32*1024*1024})
const tmp = (file,body) => writeFileSync(join(folder,file),body)
assert(process.env.KOKA, 'Set KOKA to the Koka 3.2.9 executable')
const koka = resolve(process.env.KOKA)
const tools = JSON.parse(read('../S07-the-cost-of-operational-guarantees/compiler.json'))
pin()
assert.equal(sha(readFileSync(koka)), tools.kokaBinary)
assert(exec(koka,['--version']).includes(tools.kokaVersion))
assert(exec('/usr/bin/clang',['--version']).includes(tools.clang))
const source = read('replay.ts').toString()
assert.deepEqual(diagnose(source),[])
const js = erase(source), ts = emit(source)
assert.equal(emit(js,true),ts,'Different normalized programs')
tmp('replay.kk',read('replay.kk'))
const native = join(folder,'replay')
exec(koka,['--console=raw','-v0','-c','-o',native,'replay.kk'])
const cases = grid()
const fileLines = lines => lines.join('\n')+'\n'
const inputs = fileLines(cases.map(inputLine))
tmp('cases.txt',inputs)
const files = {'cases.txt':inputs,'traces/erased.mjs':js,'traces/compiled.mjs':ts}
const languages = ['js','ts','kk']
const trace = {}
for (const lang of languages) {
  let text
  if (lang === 'kk') text = exec(native,[])
  else {
    tmp(lang+'.mjs',lang === 'js' ? js : ts)
    tmp('main.mjs',"import {readFileSync} from 'node:fs'\nimport {replay} from './"+lang+
      ".mjs'\nfor (const line of readFileSync('cases.txt','utf8').trimEnd().split('\\n')) console.log(replay(line))\n")
    text = exec(process.execPath,['main.mjs'])
  }
  files['traces/'+lang+'.txt'] = text
  assert(text.endsWith('\n'))
  trace[lang] = text.slice(0,-1).split('\n')
  assert.equal(trace[lang].length,cases.length)
}
const diffs = cases.map((_,i) => i).filter(i => languages.some(lang => trace[lang][i] !== trace.js[i]))
if (diffs.length) {
  const i = diffs[0]
  for (const lang of languages) tmp(lang+'.txt',files['traces/'+lang+'.txt'])
  console.error('Disagreement',cases[i],languages.map(lang => trace[lang][i]),'raw traces at',folder)
  throw Error(diffs.length+' histories disagree. Interpretation suspended.')
}
const metrics = score(cases,trace.js)
const forecasts = verdicts(JSON.parse(read('predictions.json')),metrics,diffs.length,cases,trace.js)
const results = {seal,languages,...metrics,forecasts}
files['results.json'] = JSON.stringify(results)+'\n'
files['data.js'] = 'window.S14='+JSON.stringify({...results,inputs:cases.map(inputLine),traces:trace.js})+';\n'
if (args[0] === '--record') mkdirSync(join(here,'traces'),{recursive:true})
for (const [name,body] of Object.entries(files)) {
  if (args[0] === '--check') assert(read(name).equals(Buffer.from(body)),'Rebuild differs for '+name)
  else writeFileSync(join(here,name),body,{flag:'wx'})
}
console.log(args[0],cases.length,'cases per language,',trace.js.reduce((s,line) => s + line.split(' ').length,0),
  'slots each,',metrics.tables.length,'inspection tables')
console.log('Forecast misses',forecasts.filter(f => JSON.stringify(f.expected) !== JSON.stringify(f.actual)))
console.log('Results SHA-256',sha(files['results.json']))
