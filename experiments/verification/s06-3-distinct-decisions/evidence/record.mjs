import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {freeze,seal} from './lock.mjs'
import {local,pin,read,hash} from './toolchain.mjs'
import {objectives,suite} from './design.mjs'
import {compile,encoding,tokenizer} from './program.mjs'
import {replay,influenceChecks} from './replay.mjs'
import {policyMasks,solve,summarize} from './metrics.mjs'

async function study(){
  freeze()
  pin()
  const {a,b,build}=await compile()
  const modules=[a,b]
  const influence=influenceChecks(modules)
  const histories=suite()
  assert.equal(histories.length,375)
  assert.equal(new Set(histories.map(h=>JSON.stringify(h))).size,375)
  for(const h of histories)assert.equal(new Set(h.events.map(e=>e.w)).size,5)
  const enc=tokenizer()
  const rows=[]
  try{
    for(const id of objectives()){
      const d=encoding(id,'distributed',enc),g=encoding(id,'guarded',enc)
      assert.equal(d.entries,g.entries)
      assert.deepEqual(d.plan,g.plan)
      const obs=replay(d.plan,modules,histories)
      const policy=policyMasks(obs)
      const distributed={...d.counts,...solve(obs.mask.slice(0,35))}
      const guarded={...g.counts,...solve(policy),auditMin:solve([...policy,...obs.mask.slice(35)]).min}
      assert([distributed.min,guarded.min,guarded.auditMin].every(Number.isInteger))
      rows.push({id,entries:d.entries,...obs,distributed,guarded})
      if(rows.length%500===0)console.log(rows.length,'assignments replayed')
    }
  }finally{enc.free()}
  const {overall,byCount}=summarize(rows)
  const forecasts=JSON.parse(read('predictions.json'))
  assert.deepEqual(forecasts.map(f=>f.name),Object.keys(overall))
  const verdicts=forecasts.map(f=>{
    const observed=overall[f.name]
    assert(Number.isFinite(observed))
    return {...f,observed,match:observed>=f.lo&&observed<=f.hi}
  })
  return {seal,forecastSeal:hash(read('forecast.sha256')),build,influence,
    schedules:hash(JSON.stringify(histories)),byCount,verdicts,rows}
}
const mode=process.argv[2]
assert(['--collect','--check'].includes(mode),'Use --collect once or --check to replay')
const archive=await study()
const raw=JSON.stringify(archive)+'\n'
if(mode==='--collect')writeFileSync(local('results.json'),raw,{flag:'wx'})
else assert.equal(hash(read('results.json')),hash(raw),'Full replay mismatch')
console.log('results.json',hash(raw))
console.log(execFileSync('python3',['-B',local('verify.py')],{encoding:'utf8'}).trim())
console.table(archive.verdicts.map(({label,...v})=>v))
