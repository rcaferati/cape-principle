// Offline audit of the derived replay. Read data as inert JSON and use the
// separately bundled 10A graph for distances and the action interpreter.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import solver from '../../../expression/10a-interfaces/evidence/model.js'
import summarize from './model.js'

const raw=readFileSync(new URL('data.js',import.meta.url),'utf8')
const prefix='window.CapeReplay='
assert(raw.startsWith(prefix) && raw.endsWith(';\n'))
const data=JSON.parse(raw.slice(prefix.length,-2))
assert.equal(raw,prefix+JSON.stringify(data)+';\n')
const fields=(obj,...keys)=>assert.deepEqual(Object.keys(obj).sort(),keys.sort())
fields(data,'orders','totals','reasoningOnly')
const {orders}=data
assert.equal(orders.length,400)
assert.equal(new Set(orders.map(o=>o.target)).size,400)

const graph=new Map(solver.experiment(8).rows.map(r=>[r.target,r]))
function replay(steps) {
  let state='ABCDEFGH'
  assert(Array.isArray(steps) && steps.length<=5)
  for(const step of steps){
    assert(Array.isArray(step) && step.length===3)
    const [op,i,j]=step
    assert(['SWAP','MOVE'].includes(op) && Number.isInteger(i) && Number.isInteger(j))
    state=solver.apply(state,{kind:op.toLowerCase(),from:i-1,to:j-1})
  }
  return state
}

const arms=['baseline','confirmed']
const counts={baseline:{},confirmed:{}}
let overlap=0,solvedThenCapped=0,abstainedThenCapped=0,lateSuccesses=0
for (const o of orders) {
  const truth=graph.get(o.target)
  assert(truth && truth.move>4 && truth.swap>4 && [4,5].includes(truth.both))
  assert.equal(replay(o.optimal),o.target)
  assert.equal(o.optimal.length,truth.both)
  const feasible=truth.both===4
  fields(o,'target','optimal','recognize',...feasible?arms:[])
  const allowed=feasible?['hit','miss','incomplete']:['correct-no','false-alarm','incomplete']
  assert(allowed.includes(o.recognize))
  if(!feasible)continue
  for(const arm of arms){
    fields(o[arm],'actions','outcome')
    const {actions,outcome}=o[arm]
    if(actions===null) assert(['false-abstain','incomplete'].includes(outcome))
    else {
      const reached=replay(actions)===o.target
      assert.equal(outcome,actions.length>4?'over-budget':reached?'pass':'wrong')
      if(actions.length>4 && reached)lateSuccesses++
    }
    counts[arm][outcome]=(counts[arm][outcome]||0)+1
  }
  if(o.baseline.outcome==='pass' && o.recognize==='hit')overlap++
  if(o.confirmed.outcome==='incomplete'){
    if(o.baseline.outcome==='pass')solvedThenCapped++
    if(o.baseline.outcome==='false-abstain')abstainedThenCapped++
  }
}
assert.deepEqual(counts,{
  baseline:{pass:69,'false-abstain':98,wrong:15,'over-budget':2,incomplete:16},
  confirmed:{pass:52,'false-abstain':35,wrong:29,'over-budget':4,incomplete:80}
})
assert.deepEqual([overlap,solvedThenCapped,abstainedThenCapped,lateSuccesses],[30,20,47,4])

// The expected estimates and intervals were independently obtained by the
// original Python audit. Recompute them from only the reduced dataset.
const {metrics,predictions}=summarize(orders)
assert.deepEqual(metrics,{
  hits:69,misses:127,falseAlarms:12,correctNos:184,hitRate:34.5,falseAlarmRate:6,
  accuracy:63.25,accuracyInterval:[59.5,67],baseline:69,confirmed:52,
  gained:21,lost:38,both:31,neither:110,delta:-8.5,interval:[-16,-1],decision:'below-threshold'
})
assert.deepEqual(predictions.map(p=>[p.id,p.value,p.verdict]),[
  ['P1',-8.5,'missed'],['P2',63.25,'held'],['P3',63,'held']
])
// The original audit supplied the token counts. Check request counts against the recorded outcomes.
assert.deepEqual(data.totals,[
  {mode:'recognize',requests:400,inputs:43765,outputs:580453},
  {mode:'baseline',requests:200,inputs:28887,outputs:298717},
  {mode:'confirmed',requests:200,inputs:29087,outputs:331566}
])
for (const {mode,requests} of data.totals)
  assert.equal(requests,orders.filter(order=>Object.hasOwn(order,mode)).length)
assert.equal(data.reasoningOnly,79)
assert.equal(createHash('sha256').update(raw).digest('hex'),'61b2ce544d097b4f81ab61a2d3440ac36014ea19c799fbfd7c549c3494adab6d')
console.log('10E replay verified · 400 orders, 800 outcomes, 200 planning pairs, 10,000 resamples, 3 predictions')
