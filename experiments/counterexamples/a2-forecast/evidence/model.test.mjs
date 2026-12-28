import assert from 'node:assert/strict'
import test from 'node:test'
import {audit,verify} from './verify.mjs'
import m from './model.js'

test('the designed trap and its favorable control reverse the sign',()=>{
  assert.deepEqual(m.compare(m.lure,1).pair,[0,4,0,4])
  assert.deepEqual(m.compare(m.aligned,1).pair,[0,0,4,4])
  assert.deepEqual(m.compare(m.lure,2).pair,[0,0,0,8])
  assert.deepEqual(m.compare(m.aligned,2).pair,[0,0,4,4])
})
test('exhaustive oracle and replay, including masked observations',()=>{
  const rows=m.sweep()
  assert.deepEqual(verify(m,rows),{tables:625,traces:30000})
  const [fast,deep]=m.summarize(rows)
  assert.deepEqual(fast.signs,[100,425,100])
  assert.deepEqual(deep.signs,[32,593,0])
  assert.deepEqual(deep.pair,[3200,0,128,1672])
  for(const row of rows)assert(row.oracle[0]>=row.oracle[1])
})
test('order and label changes preserve the knowledge boundary',()=>{
  const args=[m.aligned,2,'late']
  assert.deepEqual(m.run(...args,0).pre,m.run(...args,1).pre)
  assert.equal(m.run(...args,1,1,0).pre.choice,'B')
  assert.equal(m.run(...args,1,1,1).pre.choice,'A')
  assert.throws(()=>m.run([1,2,3,5],1,'early',1),RangeError)
})
for(const [label,change] of Object.entries({
  destination:t=>t.pre.choice='B',charge:t=>t.costs.moves--,
  leak:t=>t.pre.forecast=1,archive:t=>t.states[1].archive='broken'
}))test('reject altered '+label,()=>{
  const args=[m.lure,1,'late',1]
  const t=m.run(...args)
  change(t)
  assert.throws(()=>audit(t,...args))
})
