import {existsSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {at,read,verifyLock,sha} from './lock.mjs'
import {arms,ensemble,ordered,total,score,exampleWord,interaction,outcomes,candidates,curve} from './conductor.mjs'

const mapArms=fn=>Object.fromEntries(arms.map(k=>[k,fn(k)]))
const encode=x=>JSON.stringify(x,null,2)+'\n'
const save=(name,obj)=>writeFileSync(at(name),encode(obj),{flag:'wx',flush:true})
const load=name=>JSON.parse(read(name))
const utc=()=>new Date().toISOString()
const metrics=['possible','reliable']
const blank=()=>({possible:new Uint8Array(total).fill(255),reliable:new Uint8Array(total).fill(255)})
function collect(word,k,costs) {
  const finals=outcomes(word,ordered(k))
  let stable=true
  for (const id of finals) {
    if (id!==finals[0]) stable=false
    if (costs.possible[id]>word.length) costs.possible[id]=word.length
  }
  if (stable && costs.reliable[finals[0]]>word.length) costs.reliable[finals[0]]=word.length
  return {stable,deliveries:finals.length}
}
function exhaustive(k) {
  const prices=blank(), vocab=ensemble(k)?28:24
  let programs=0,deliveries=0,stable=0
  function visit(word) {
    const result=collect(word,k,prices)
    programs++
    deliveries+=result.deliveries
    if (result.stable) stable++
    if (word.length<3) for (let cmd=0;cmd<vocab;cmd++) visit([...word,cmd])
  }
  visit([])
  return {prices,counts:{programs,deliveries,stable,
    possible:prices.possible.slice(1).filter(n=>n<=3).length,
    reliable:prices.reliable.slice(1).filter(n=>n<=3).length}}
}
function observe(seal) {
  const raw={},costs=mapArms(blank)
  for (const k of arms) {
    const {counts,prices}=exhaustive(k)
    raw[k]=counts
    for (let i=0;i<total;i++) {
      for (const word of candidates(score(i),ensemble(k))) collect(word,k,costs[k])
    }
    for (const metric of metrics) {
      for (let i=0;i<total;i++) {
        const d=costs[k][metric][i]
        assert.ok(d<=6)
        assert.equal(d<=3?d:255,prices[metric][i],'Unreduced discrepancy '+k+' '+metric+' '+score(i))
      }
    }
  }
  const digests=mapArms(k=>({possible:sha(costs[k].possible),reliable:sha(costs[k].reliable)}))
  const curves=mapArms(k=>({possible:curve(costs,k,0,'mandatory','possible'),reliable:curve(costs,k)}))
  const fees={}
  for (const policy of ['mandatory','optional']) {
    fees[policy]=[0,1,2,3].map(s=>{
      const counts=arms.map(k=>curve(costs,k,s,policy))
      return Array.from({length:7},(_,b)=>counts.map(row=>row[b]))
    })
  }
  const example=Object.fromEntries(['B','D'].map(k=>[k,outcomes(exampleWord,ordered(k)).map(score)]))
  return {costs,result:{seal,raw,digests,curves,fees,example}}
}
function compare(expected,result,costs) {
  const errors=[]
  const check=(name,actual,predicted)=>{
    if (JSON.stringify(actual)!==JSON.stringify(predicted)) errors.push({name,actual,predicted})
  }
  const possible=arms.map(k=>result.raw[k].possible)
  const reliable=arms.map(k=>result.raw[k].reliable)
  check('forecast',{budget:3,targets:total-1,possible,reliable,
    gap:possible.map((v,j)=>v-reliable[j]),interaction:interaction(reliable),example:result.example,
    fees:{mandatory:result.fees.mandatory.map(row=>row[3]),optional:result.fees.optional.map(row=>row[3])}},expected)
  for (let i=0;i<total;i++) {
    const text=score(i),h=text.replaceAll('0','').length
    const f=Math.max(...['1','2','3'].map(v=>text.split(v).length-1))
    const p=Math.min(h,7-f)
    check('possible '+text,arms.map(k=>costs[k].possible[i]),[h,p,h,p])
    check('reliable '+text,arms.map(k=>costs[k].reliable[i]),[h,f===6?1:h,h,p])
  }
  return errors
}
const mode=process.argv[2]
assert.ok(['--record','--check'].includes(mode),'Pass --record once or --check for read-only replay')
const first=mode==='--record'
const {seal,utc:frozen}=verifyLock()
if (first) {
  for (const file of ['run-start.json','results.json','receipt.json']) assert.ok(!existsSync(at(file)),'Existing '+file)
  const start={utc:utc(),seal}
  assert.ok(start.utc>frozen)
  save('run-start.json',start)
}
const start=load('run-start.json')
assert.ok(start.seal===seal && start.utc>frozen)
const {costs,result}=observe(seal)
assert.equal(verifyLock().seal,seal)
if (first) save('results.json',result)
assert.equal(read('results.json'),encode(result))
const errors=compare(load('predictions.json'),result,costs)
const receipt={seal,started:start.utc,ended:utc(),results:sha(encode(result)),errors}
if (first) save('receipt.json',receipt)
const recorded=load('receipt.json')
assert.ok(recorded.ended>=start.utc)
assert.deepEqual(recorded,{...receipt,ended:recorded.ended})
console.table(result.raw)
console.log('Conductor ·',errors.length,'discrepancies with the forecast and per-target laws.')
if (errors.length) { console.error(errors.slice(0,4)); process.exitCode=1 }
