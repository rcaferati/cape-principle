import {strict as assert} from 'node:assert'
import {existsSync,writeFileSync} from 'node:fs'
import {at,read,sha,verifyLock} from './lock.mjs'
import {range,total,atelier,afterFirst,finishCost,orders,testStocks,trial,pricing} from './silk.mjs'
const utc=()=>new Date().toISOString()
const encode=x=>JSON.stringify(x)+'\n'
const load=f=>JSON.parse(read(f))
const save=(name,x)=>writeFileSync(at(name),encode(x),{flag:'wx',flush:true})
function observe(seal) {
  const cases=range(9).flatMap(i=>range(4).map(j=>atelier(10+i,1+j)))
  const search=testStocks.flatMap(s=>[2,3,4].flatMap(k=>orders(8,k).map(o=>trial(s,o))))
  const fees=range(4)
  const prices=fees.flatMap(s=>fees.flatMap(t=>fees.flatMap(p=>[0,1].map(c=>pricing(s,t,p,c)))))
  let kept=true,atTwoCuts=0,firstStarts=0
  const totals=new Set()
  for(const {L,b,first} of cases) {
    firstStarts+=first.length
    for(const row of first) {
      if(total(row.stock)+2!==L)kept=false
      for(const end of row.ends) {
        if(total(end.stock)+2+b!==L)kept=false
        for(const g of end.menu) {
          const n=2+end.stock.length-1+finishCost(end.stock,g)
          totals.add(n)
          if(n<=2)atTwoCuts++
        }
      }
    }
  }
  const plays=[[4,6],[2,8],[10]].map(s=>afterFirst(s,2,[2,4]))
  const cuts={settings:cases.length,firstStarts,allRoutesConserveSilk:kept,successfulCutCounts:[...totals].sort(),atTwoCuts,
    headlineEndCounts:plays.map(row=>row.ends.length)}
  const choice={headlineStaged:plays.map(r=>r.union.length),headlineDeferred:plays.map(r=>r.joint),
    balancedWitnesses:plays[0].ends.filter(e=>e.menu.length).map(e=>e.stock),
    allMenusOpen:cases.every(({coverage,L,b})=>coverage.every(n=>n===Math.floor((L-2-b)/2)))}
  const solved=row=>row.visits[3][0]!==null
  const planning={trials:search.length,feasibleByParts:[2,3,4].map(k=>search.filter(r=>r.order.length===k&&solved(r)).length),
    feasible:search.filter(solved).length,intactByFive:range(4).map(i=>search.filter(r=>r.stock.length===1&&r.visits[i][0]!=null&&r.visits[i][0]<=5).length),
    threeFiveOn1133:search.find(r=>r.stock.join()==='3,5'&&r.order.join()==='1,1,3,3').visits.map(([v])=>v!==null),
    fullSearchWithin31:search.every(r=>r.visits[3][1]<=31)}
  const sample=(s,t,p,c)=>prices.find(r=>s===r.s&&t===r.t&&p===r.p&&c===r.cap).thresholds
  const price={settings:prices.length,free:sample(0,0,0,1),storageOnly:sample(3,0,0,1),mixed:sample(2,1,1,1),closedFree:sample(0,0,0,0),
    closedNeverDeferred:prices.filter(r=>!r.cap).every(r=>r.thresholds[2]===null),
    noForesightPremium:prices.every(r=>r.thresholds[0]===r.thresholds[1])}
  return {seal,cases,search,prices,observed:{cuts,choice,planning,price}}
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
