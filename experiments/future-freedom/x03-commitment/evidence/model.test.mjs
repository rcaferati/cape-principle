import test from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

function outcome(...params) {
  const {results}=model.solve(...params)
  return model.modes.map(m=>results[m].count)
}
test('an identical fixed goal curve hides a late-brief gap',()=>{
  assert.deepEqual(outcome(2,0),[2,2,2])
  assert.deepEqual(outcome(2,1),[1,2,2])
  for (let b=1;b<=6;b++)assert.equal(outcome(b,0)[0],outcome(b,0)[1])
})
test('waiting, reversal, and a costly common step',()=>{
  assert.deepEqual(outcome(3,1,4),[2,0,2])
  assert.deepEqual(model.solve(3,1,4).results.early.choices,['start'])
  assert.deepEqual(outcome(2,1,1,0),[2,2,2])
  assert.deepEqual(outcome(2,1,2),[1,0,1])
  assert.deepEqual(outcome(1),[0,0,0])
  assert.throws(()=>model.solve(2,1,0),RangeError)
})
test('an optional extra strategy can be ignored',()=>{
  for(const {results:r} of model.sweep())assert.equal(r.hybrid.count,Math.max(r.early.count,r.shared.count))
})
test('checker catches invalid routes and a clairvoyant controller',()=>{
  const rows=model.sweep()
  assert.equal(verify(rows).settings,192)
  const ex=rows.find(x=>x.budget===2 && x.reveal===1 && x.turn===null)
  ex.results.early.count=2
  assert.throws(()=>verify(rows))
  ex.results.early.count=1
  ex.results.early.moves[0].paths[0].steps[0].action='Prepare B'
  assert.throws(()=>verify(rows))
  ex.results.early.moves[0].paths[0].steps[0].action='Prepare A'
  ex.results.early.moves[0].paths[0].steps[1].to='doneB'
  assert.throws(()=>verify(rows))
})
