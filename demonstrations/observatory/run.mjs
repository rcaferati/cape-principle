import {strict as assert} from 'node:assert'
import {existsSync,writeFileSync} from 'node:fs'
import {at,read,verifyLock,sha} from './lock.mjs'
import {skies,split,signal,summarize,allocations,plan,diagnose,workers,reports,resources,arms} from './observatory.mjs'
const utc=()=>new Date().toISOString()
const load=f=>JSON.parse(read(f))
const encode=x=>JSON.stringify(x,null,2)+'\n'
const save=(file,data)=>writeFileSync(at(file),encode(data),{flag:'wx',flush:true})
const each=(keys,fn)=>Object.fromEntries(keys.map(key=>[key,fn(key)]))
const range=n=>Array.from({length:n},(_,i)=>i)
const budgets=range(13)
const families=['paired','mixed']
function row(groups,k) {
  const agents=each(workers,w=>{
    const total={sum:0,waste:0,hist:[0,0,0,0,0]}
    for(const bin of groups) {
      const {x}=plan(bin,k,w)
      const obs=summarize(bin,x)
      total.sum+=obs.sum
      total.waste+=obs.waste
      obs.hist.forEach((v,i)=>total.hist[i]+=v)
    }
    return total
  })
  return {groups:groups.length,agents}
}
function lab(groups,k,cap,force) {
  if(force&&cap>k) return null
  return groups.reduce(([sum,n],group)=>{
    const r=diagnose(group,k,cap,force)
    return [sum+r.sum,n+r.scans]
  },[0,0])
}
function collect(seal) {
  const grid=each(families,f=>each(reports,r=>{
    const groups=split(skies(f),s=>signal(s,r))
    return budgets.map(k=>row(groups,k))
  }))
  const known=split(skies('mixed'),s=>signal(s,'ids'))
  const diagnosis=budgets.map(k=>({
    optional:range(3).map(cap=>lab(known,k,cap,false)),
    forced:range(3).map(cap=>lab(known,k,cap,true))
  }))
  const paired=skies('paired'),n=paired.length
  const look=(a,s=0)=>{
    const {slots,view}=resources(a,'ids',4,s)
    return grid.paired[view][slots].agents
  }
  const cycleMean=arms.map(a=>look(a).cycle.sum/n)
  const bestMean=arms.map(a=>look(a).optimal.sum/n)
  const primary={
    nights:n,allocations:allocations(4).length,
    blindPairHistogram:summarize(paired,[2,2,0,0]).hist,
    cycleMean,bestMean,gap:bestMean.map((v,i)=>v-cycleMean[i]),
    interaction:cycleMean[3]-cycleMean[2]-cycleMean[1]+cycleMean[0]
  }
  const required=range(5).map(s=>look('D',s).optimal)
  const floor=v=>v.hist.findIndex(t=>t>0)
  const blind=look('C').optimal
  const price={
    mandatoryMean:required.map(o=>o.sum/n),
    optionalMean:required.map(o=>Math.max(o.sum,blind.sum)/n),
    mandatoryFloor:required.map(floor),blindFloor:floor(blind)
  }
  const same=(f,a,b)=>JSON.stringify(grid[f][a])===JSON.stringify(grid[f][b])
  const information={
    pairedGroups:reports.map(r=>grid.paired[r][0].groups),
    mixedGroups:reports.map(r=>grid.mixed[r][0].groups),
    mixedAtTwoSums:reports.map(r=>grid.mixed[r][2].agents.optimal.sum),
    countEqualsNone:families.every(f=>same(f,'count','none')),
    historyEqualsExact:families.every(f=>same(f,'history','exact')),
    pairedIdsEqualExact:same('paired','ids','exact')
  }
  const at=[2,3,4,12]
  const reasoning={at,forcedSums:at.map(k=>diagnosis[k].forced.map(p=>p[0])),
    optionalPairsAtCapTwo:at.map(k=>diagnosis[k].optional[2])}
  const scores=row=>workers.map(w=>row[w].sum)
  const agents={pairedBlindAtFourSums:scores(look('A')),pairedAdaptiveAtFourSums:scores(look('D')),
    mixedExactAtSixSums:scores(grid.mixed.exact[6].agents)}
  return {seal,grid,diagnosis,observed:{primary,price,information,reasoning,agents}}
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
const result=collect(seal)
assert.equal(verifyLock().seal,seal)
if(first) save('results.json',result)
assert.equal(read('results.json'),encode(result))
const errors=[]
const predicted=load('predictions.json')
for(const name of new Set([...Object.keys(result.observed),...Object.keys(predicted)])) {
  try {assert.deepEqual(result.observed[name],predicted[name])}
  catch {errors.push({name,actual:result.observed[name],predicted:predicted[name]})}
}
const receipt={seal,started:start.utc,ended:utc(),results:sha(encode(result)),errors}
if(first) save('receipt.json',receipt)
const recorded=load('receipt.json')
assert.ok(recorded.ended>=start.utc)
assert.deepEqual(recorded,{...receipt,ended:recorded.ended})
console.log(JSON.stringify(result.observed,null,2))
console.log('Observatory ·',errors.length,'discrepancies')
if(errors.length) {console.error(errors);process.exitCode=1}
