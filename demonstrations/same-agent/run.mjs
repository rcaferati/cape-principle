import {strict as assert} from 'node:assert'
import {existsSync,writeFileSync} from 'node:fs'
import {at,read,sha,verifyLock} from './lock.mjs'
import {experiment,score} from './model.mjs'
const utc=()=>new Date().toISOString()
const encode=x=>JSON.stringify(x)+'\n'
const load=f=>JSON.parse(read(f))
const save=(name,x)=>writeFileSync(at(name),encode(x),{flag:'wx',flush:true})
const mode=process.argv[2]
assert.ok(['--record','--check'].includes(mode),'Use --record once or --check for read-only replay.')
const {seal,utc:frozen}=verifyLock()
const first=mode==='--record'
if(first) {
  for(const name of ['run-start.json','results.json','receipt.json'])assert.ok(!existsSync(at(name)),'Already present '+name)
  const now=utc()
  assert.ok(now>frozen)
  save('run-start.json',{utc:now,seal})
}
const start=load('run-start.json')
assert.ok(start.seal===seal&&start.utc>frozen)
const jobs=experiment()
const result={seal,jobs,observed:score(jobs)}
assert.equal(verifyLock().seal,seal)
if(first)save('results.json',result)
assert.ok(read('results.json')===encode(result),'Recording differs from replay')
const predicted=load('predictions.json'),errors=[]
for(const name of new Set([...Object.keys(predicted),...Object.keys(result.observed)])){
  try {assert.deepEqual(result.observed[name],predicted[name])}
  catch {errors.push({name,actual:result.observed[name],predicted:predicted[name]})}
}
const receipt={seal,started:start.utc,ended:utc(),results:sha(encode(result)),errors}
if(first) save('receipt.json',receipt)
const stored=load('receipt.json')
assert.ok(stored.ended>=start.utc)
assert.deepEqual(stored,{...receipt,ended:stored.ended})
console.log(JSON.stringify(result.observed))
console.log('Forecast differences:',errors.length)
if(errors.length){console.log(JSON.stringify(errors))}
