import assert from 'node:assert/strict'
import {existsSync, writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {freeze, seal} from './lock.mjs'
import {local, read, compile, hash} from './toolchain.mjs'
import {erase} from './derive.mjs'
import {cases} from './protocol.mjs'
import {measure, summarize, score} from './score.mjs'

export async function experiment() {
  freeze()
  assert.equal(erase(), read('fixture.mjs'))
  const {emitted, compiler} = compile()
  const js = await import('./fixture.mjs')
  const ts = await import('data:text/javascript;base64,'+Buffer.from(emitted).toString('base64'))
  assert.notEqual(js.run, ts.run)
  const {node, typescript} = JSON.parse(read('compiler.json'))
  const trials = []
  for (const entry of cases()) {
    const left = await js.run({...entry})
    const right = await ts.run({...entry})
    trials.push({...entry, js:left, ts:right, metrics:measure(entry,left)})
  }
  const data = {seal, versions:{node, typescript}, compiler, trials, totals:summarize(trials)}
  return {...data, verdicts:score(data, JSON.parse(read('predictions.json')))}
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const mode = process.argv[2] || '--check'
  assert.ok(['--write','--check'].includes(mode))
  const files = ['results.json','evidence.js']
  if (mode === '--write') for (const f of files) assert.ok(!existsSync(local(f)),'Already recorded '+f)
  const data = await experiment()
  const json = JSON.stringify(data)
  const outputs = [json+'\n', 'window.S01='+json+';\n']
  files.forEach((f,i) => {
    if (mode === '--write') writeFileSync(local(f), outputs[i], {flag:'wx'})
    else assert.equal(hash(read(f)), hash(outputs[i]), 'Replay mismatch in '+f)
  })
  console.table(data.totals)
  console.log({mode, seal, compiler:data.compiler, pairs:data.trials.length,
    misses:Object.keys(data.verdicts).filter(k=>!data.verdicts[k]), sha256:hash(outputs[0])})
}
