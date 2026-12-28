import {test} from 'node:test'
import assert from 'node:assert/strict'
import m from './model.js'
import {verify,verifyCase} from './verify.mjs'

const result=p=>m.study({...m.defaults,...p})
const peak=s=>m.modes.map(m=>Math.max(...s.solutions[m].plans.map(p=>p.total)))
test('manual leads at zero rollback, history for recent changes, snapshots for a distant request',()=>{
  const s=result({})
  const at=t=>m.modes.map(m=>s.solutions[m].plans[t].total)
  assert.deepEqual(at(8),[9,11,10])
  assert.deepEqual(at(5),[12,13,11])
  assert.deepEqual(at(0),[17,12,16])
  assert.deepEqual(at(4),[13,12,12])
})
test('more snapshots can raise the ceiling on required calls',()=>{
  assert.deepEqual(peak(result({every:8})),[17,14,16])
  assert.deepEqual(peak(result({every:2})),[17,15,16])
  assert.deepEqual(peak(result({every:2,price:2})),[17,19,16])
})
test('an intervening note changes admission, even when the requested tiles match',()=>{
  for(const [writer,flags] of [[0,[true,true]],[4,[false,true]],[6,[false,false]]]) {
    const s=result({writer})
    assert.deepEqual(s.saved.map(v=>v.safe),flags)
  }
  assert.deepEqual(peak(result({writer:6})),[17,19,16])
  assert.deepEqual(peak(result({writer:6,scoped:true})),[17,14,16])
  assert.equal(result({writer:6,scoped:true}).solutions.checkpoints.plans[0].steps[0].note,1)
})
test('invalid lengths and prices are rejected',()=>{
  for(const p of [{n:0},{writer:9},{every:1},{price:-1},{depth:0}])assert.throws(()=>result(p),RangeError)
})
test('graph traversal and independent snapshots cover every parameter combination',()=>{
  assert.deepEqual(verify(m),{configs:9216,plans:152064})
})
test('detect stale note or illegal intermediate tile state even on a correct final read',()=>{
  for(const field of ['note','state']) {
    const s=result({writer:6,scoped:true})
    s.solutions.checkpoints.plans[0].steps[0][field]=field==='note'?0:'ABCDEFGH'
    assert.throws(()=>verifyCase(s.q,s))
  }
  const snap=m.sweep()
  snap.rows[0].manual[0]++
  assert.throws(()=>verify(m,snap))
})
