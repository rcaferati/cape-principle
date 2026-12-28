import test from 'node:test'
import assert from 'node:assert/strict'
import m from './model.js'
import {verify} from './verify.mjs'
import {measure} from './experiment.mjs'

test('all sweeps agree with independent single-command traversal',()=>{
  const data=measure()
  assert.equal(data.settings,234)
  assert.equal(data.verifiedDeliveryPaths,16146)
})
test('the cheapest first delivery loses to a branch at 16 and components at 20',()=>{
  const plans=Object.values(m.compare())
  assert.deepEqual(plans.map(x=>x[0].total),[3,3,9])
  assert.deepEqual(plans.map(x=>m.affordable(x,16)),[2,3,2])
  assert.deepEqual(plans.map(x=>m.affordable(x,20)),[3,3,4])
  assert.deepEqual(m.review(plans[0][2],16),{left:5,seen:[0,1,3],ready:[1,3]})
})
test('a single saved opposite copy can cover all eight',()=>{
  const p=m.compare().drafts.at(-1)
  const copies=p.steps.filter(x=>x.save)
  assert.equal(copies.length,1)
  assert.equal(copies[0].to ^ p.steps.at(-1).to,7)
  assert.deepEqual([p.prefix,p.reserve,p.total],[37,6,43])
  assert.equal(m.review(p,42).ready.length,5)
  assert.equal(m.review(p,43).ready.length,8)
})
test('cosmetic collapse and price controls',()=>{
  const {canvas,drafts,parts}=m.compare(4,1,3,0)
  for(const p of [canvas,drafts,parts])assert.deepEqual(p.map(q=>q.total),[3,7,11,14])
  assert.throws(()=>m.compare(5))
  assert.throws(()=>m.compare(8,3,0))
})
test('the antipodal bound is exact across prices and collapses without color at 3/3',()=>{
  for(const e of [1,2,3])for(const s of [1,2,3]){
    const {canvas,drafts}=m.compare(8,e,s,0)
    assert.equal(canvas[7].total,17+10*e)
    assert.equal(drafts[7].total,Math.min(17+10*e,18+8*e+s))
  }
  for(const n of [4,8]){
    const {canvas,drafts}=m.compare(n,3,3,6)
    assert.deepEqual(canvas.map((p,i)=>p.total-drafts[i].total),
      n===4?[0,0,0,0]:[0,0,0,0,0,0,0,2])
  }
})
test('a different recovery destination with unchanged totals is caught',()=>{
  const bad=structuredClone(m.compare())
  bad.drafts.at(-1).deliveries[0].to=5
  assert.throws(()=>verify(8,3,1,6,bad))
})
test('the checker rejects use of a nonexistent archive',()=>{
  const bad=structuredClone(m.compare())
  bad.drafts.at(-1).deliveries[1].open=0
  assert.throws(()=>verify(8,3,1,6,bad))
})
