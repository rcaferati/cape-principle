import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'

const raw=name=>readFileSync(new URL(name,import.meta.url))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const edition=JSON.parse(raw('edition.json'))
function checkManifest(name,digest){
  const buffer=raw(name)
  assert.equal(sha(buffer),digest,'Changed commitment '+name)
  for(const line of buffer.toString().trimEnd().split('\n')){
    const [id,path]=line.split('  ')
    assert.equal(sha(raw(path)),edition[path]?.[id] ?? id,'Changed input '+path)
  }
}
const args=process.argv.slice(2)
assert(!args.length||args.length===1&&args[0]==='--check','Usage: node run.mjs [--check]')
const seal=raw('freeze.lock').toString().trim()
checkManifest('forecast.sha256','b96056b8abe410c3f89108ea24d88dbdb1e46f6090200d6471c321ad38a628cb')
checkManifest('freeze.sha256',seal)
const {grid}=await import('./grid.mjs')
const {run,save}=await import('./runtime.mjs')
const {score,verdicts}=await import('./score.mjs')
const bank=grid()
const {files,records:probes,actions}=await run(bank.lines)
const metrics=score(bank,actions)
const forecasts=verdicts(JSON.parse(raw('predictions.json')),probes,metrics)
const data={seal,probes,...metrics,forecasts}
files['results.json']=JSON.stringify(data,null,2)+'\n'
files['data.js']='window.S07='+JSON.stringify(data)+';\n'
save(files,args[0]==='--check')
console.log(args.length?'Reproduced':'Recorded',probes.length,'compiler probes and',
  bank.lines.length,'histories per language. Forecast misses:',
  forecasts.filter(f=>f.expected!==f.actual).map(f=>f.id))
console.log('Results SHA-256',sha(files['results.json']))
