import {strict as assert} from 'node:assert'
import {existsSync,writeFileSync} from 'node:fs'
import {at,read,sha,verifyLock} from './lock.mjs'
import {networks,search,jobFor,inspect,orders,prices,rules,schedule,ledger} from "./rail.mjs"
const utc=()=>new Date().toISOString()
const encode=x=>JSON.stringify(x)+'\n'
const load=f=>JSON.parse(read(f))
const save=(name,x)=>writeFileSync(at(name),encode(x),{flag:'wx',flush:true})
function observe(seal){
 const maps=Object.entries(networks).map(([id,raw])=>{
   const edges=raw.split(' '),steps=search(edges)
   return {id,edges,steps,best:steps.at(-1).time}
 })
 const jobs=maps.flatMap(m=>['F','T'].map(t=>jobFor(m,t)))
 const queues=orders.flatMap(order=>prices.flatMap(b=>rules.map(rule=>schedule(jobs,order,b,rule))))
 const forward=(r,b)=>queues.find(q=>q.order==='forward'&&q.rule===r&&q.b===b)
 const errors=jobs.reduce((sum,j,i)=>sum+j.runs.filter(r=>r.verdict==='wrong'&&
   inspect(maps[Math.floor(i/2)].steps,j.id.at(-1),r.rule).certified).length,0)
 const observed={
   P1:maps.slice(0,2).map((m,i)=>[m.steps[0].time,jobs[2*i].sufficient,jobs[2*i+1].sufficient,m.best]),
   P2:rules.map(r=>Object.values(ledger(jobs,forward(r,1),60).count)),
   P3:rules.map(r=>forward(r,1).finish.at(-1)),
   P4:prices.map(b=>forward('enough',b).finish.at(-1)),
   P5:['weak-T','clear-T'].map(id=>jobs.find(j=>j.id===id).runs.slice(2).map(r=>r.costs[3][1])),
   P6:[errors,maps.filter((m,i)=>jobs[2*i+1].runs[3].stop<m.steps.length).length]
 }
 return {seal,maps,jobs,queues,observed}
}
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
const result=observe(seal)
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
if(errors.length){console.error(JSON.stringify(errors));process.exitCode=1}
