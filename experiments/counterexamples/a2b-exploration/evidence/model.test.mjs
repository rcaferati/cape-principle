import assert from 'node:assert/strict'
import test from 'node:test'
import m from './model.js'
import {verify,auditTrace,auditPlanned} from './verify.mjs'

const varied=m.summarize('varied')
const arms=varied.policies
const reference=['0134',0,6,'greedy','hidden']

test('all varied-map histories, schedule guarantees and paired comparisons agree with the independent observer',()=>{
  const audit=verify(m,varied)
  assert.deepEqual([audit.verifiedTraces,audit.verifiedMoves,audit.pairedComparisons],[36864,368640,92160])
  assert.deepEqual(audit.postHoc.deliberateWinsByTurn.greedy,[96,96,112,112,128,112,128,128])
})
test('a gain in expected coverage can cost a guarantee',()=>{
  assert.deepEqual(m.arms.map(a=>arms.greedy.byArm[a].wins),[768,912,768,768,912,912])
  assert.deepEqual(m.arms.map(a=>arms.greedy.byArm[a].guaranteed),[96,32,96,64,32,32])
  assert.deepEqual(arms.greedy.pairs['exact/hidden'],{
    left:80,right:224,both:688,neither:544,firstLeft:['0134',1,6],firstRight:['0134',0,6]})
})
test('a single change in branch priority reverses the result on the same map and turn',()=>{
  function delivered(i){
    return m.arms.slice(0,4).map(arm=>m.run('0134',i,6,'greedy',arm).success)
  }
  assert.deepEqual(delivered(0),[false,true,false,true])
  assert.deepEqual(delivered(1),[true,false,true,false])
})
test('visible and hidden trips have equal charges and availability of receipts',()=>{
  for(const a of m.arms){
    const r=m.run('0134',0,6,'greedy',a)
    assert.deepEqual(r.costs,{practice:8,delivery:2,evaluations:30,offers:4,previews:8,receipts:4,memory:4})
    assert.equal(r.rounds[4].receipt,undefined)
    assert(r.rounds[4].steps.every(s=>s.signal===null&&s.command===s.landed))
    assert.equal(r.rounds.flatMap(v=>v.steps).filter(s=>s.signal===1).length,+(a==='announced'||a==='ignore'))
  }
})
test('hidden turns do not leak into earlier decisions, even on different unseen maps',()=>{
  const a=m.run('0134',0,7,'greedy','hidden'),b=m.run('0143',0,8,'greedy','hidden')
  assert.deepEqual(a.rounds.slice(0,2),b.rounds.slice(0,2))
  assert.deepEqual(a.rounds[2].steps,b.rounds[2].steps)
  assert.notEqual(a.rounds[2].receipt,b.rounds[2].receipt)
})
test('voluntary exploration activates only after disappointment and cannot reclaim a missed opportunity',()=>{
  const selected=m.run('0134',0,6,'greedy','voluntary')
  assert.deepEqual(selected.rounds.map(v=>v.opted),[false,true,true,false,false])
  assert.equal(selected.misses,1)
  assert.equal(m.run('0134',0,1,'greedy','voluntary').misses,0)
  assert.equal(m.run('0134',0,8,'greedy','voluntary').misses,0)
})
test('the sign reverses for a scout, learning disabled erases it, and optimal delivery remains perfect',()=>{
  assert.deepEqual([arms.scout.byArm.exact.wins,arms.scout.byArm.hidden.wins],[1536,1344])
  for(const a of m.arms){
    assert.equal(arms.frozen.byArm[a].wins,384)
    assert.equal(arms.optimal.byArm[a].guaranteed,192)
  }
  const {policies}=m.summarize('sparse')
  for(const a of m.arms)for(const p of ['greedy','scout'])assert.equal(policies[p].byArm[a].wins,256)
})
test('an invalid identity, cost, leaked forecast, unearned score or damaged route is rejected',()=>{
  for(const mutate of [
    t=>t.rounds[1].id=0,
    t=>t.costs.practice--,
    t=>t.rounds[0].steps[0].signal=1,
    t=>t.rounds[0].futurePayoff=4,
    t=>t.success=false,
    t=>t.rounds[2].steps[1].command=1
  ]){
    const r=m.run(...reference)
    mutate(r)
    assert.throws(()=>auditTrace(r,...reference))
  }
  const plan=m.plannedRun(...reference.slice(0,4))
  plan.rounds[2].steps[1].command=0
  assert.throws(()=>auditPlanned(plan,m.run(...reference)))
})
test('invalid maps, orders, unrecognized programs and out-of-range turns fail before scoring',()=>{
  for(const [idx,value] of [[0,'4444'],[0,'0?14'],[1,9],[2,0],[2,9],[3,'future'],[4,'peek']]){
    const args=reference.slice()
    args[idx]=value
    assert.throws(()=>m.run(...args),RangeError)
  }
})
