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
validate('forecast.sha256','9f76b761d25812220b3f47791e3f8b6330a98b375a9bb2f18b8017668a20ce75')
const seal = read('freeze.lock').toString().trim()
validate('freeze.sha256',seal)
const {grid,inputLine,testPreflight} = await import('./grid.mjs')
const {score,verdicts} = await import('./score.mjs')
const {pin,diagnose,emit} = await import('../S06.3-the-cost-of-distinct-decisions/toolchain.mjs')
const {erase} = await import('../S06.3-the-cost-of-distinct-decisions/erase.mjs')

// All three runtimes consume exactly the same text, one public table per line.
const folder = mkdtempSync(join(tmpdir(),'cape-s13-'))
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
const s12=resolve(here,'../S12-the-local-change')
const archive=read('../S12-the-local-change/results.json')
assert.equal(sha(archive),'9e1e0ec7f749095662b7af4f129aab8e323186af141df33536e82ea116806534')
console.log(exec('python3',['-B',join(s12,'verify.py')]).trim())
const {worlds}=JSON.parse(archive)
testPreflight(worlds)
const {cases,conflicts}=grid(worlds)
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
  console.error('Disagreement, line',i+1,'raw tables at',folder)
  throw Error(diffs.length+' tables disagree. Interpretation suspended.')
}
const audit={conflicts,wrong:0,differences:diffs.length}
const metrics = score(cases,trace.js,audit)
const forecasts = verdicts(JSON.parse(read('predictions.json')),metrics,audit)
const results = {seal,languages,...metrics,forecasts}
files['results.json'] = JSON.stringify(results)+'\n'
files['data.js'] = 'window.S13='+JSON.stringify(results)+';\n'
if (args[0] === '--record') mkdirSync(join(here,'traces'),{recursive:true})
for (const [name,body] of Object.entries(files)) {
  if (args[0] === '--check') assert(read(name).equals(Buffer.from(body)),'Rebuild differs for '+name)
  else writeFileSync(join(here,name),body,{flag:'wx'})
}
console.log(args[0],cases.length,'cases per language,',trace.js.reduce((s,line) => s + line.length/2,0),
  'states each,',metrics.tables.reduce((s,t)=>s+t.labels.length,0),'configuration replays')
console.log('Forecast misses',forecasts.filter(f => f.expected !== f.actual))
console.log('Results SHA-256',sha(files['results.json']))
