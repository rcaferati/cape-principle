import {test} from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

const {layouts,compare,budgets,score}=model
const data=model.sweep()
test('every canonical placement and workload independently verified',()=>{
  assert.deepEqual(verify(model,data),{layouts:2520,settings:545,trials:1373400})
})
test('matched curves can conceal disjoint targets and opposite workload rankings',()=>{
  const {first,second,sets}=compare('EFGHABCD',2)
  assert.deepEqual(sets,{first:'ABCD',second:'EFGH',both:'',neither:''})
  const scores=w=>[score(first,w)/4,score(second,w)/4]
  assert.deepEqual(scores(50),[50,50])
  assert.deepEqual(scores(80),[80,20])
  assert.deepEqual(scores(20),[20,80])
  assert.deepEqual(scores('H'),[0,100])
  for(const row of data.rows.filter(x=>x.w===50)) assert.equal(row.tied,2520)
})
test('36 layouts hide behind all group weights at all budgets, only one matches each identity',()=>{
  const hidden=layouts.filter(layout=>budgets.every(b=>{
    const {first,second}=compare(layout,b)
    return score(first,80)===score(second,80)
  }))
  assert.equal(hidden.length,36)
  assert.ok(hidden.includes('CDABGHEF'))
  const match=hidden.filter(layout=>budgets.every(b=>{
    const {first,second}=compare(layout,b)
    return model.docs.every(d=>score(first,d)===score(second,d))
  }))
  assert.deepEqual(match,[model.original])
})
test('sharp gap bound under every group workload and reversal symmetry',()=>{
  for(const row of data.rows.filter(x=>typeof x.w==='number')) {
    const spread=Math.min(2*row.b,8-2*row.b)*Math.abs(2*row.w-100)
    assert.equal(row.max-row.min,spread)
    const reversed=data.rows.find(x=>x.w===100-row.w && x.b===row.b)
    assert.equal(row.ahead,reversed.behind)
    assert.equal(row.tied,reversed.tied)
  }
})
test('impossible layouts or budgets fail explicitly',()=>{
  assert.throws(()=>compare('AACDEFGH',1),RangeError)
  assert.throws(()=>compare('ABCDEFGH',1.5),RangeError)
  assert.throws(()=>score('AB',101),RangeError)
})
test('swapping document identities or altering overlap totals fails the check',()=>{
  const corrupt={...model,compare(layout,b){
    const x=compare(layout,b)
    if(b===1 && layout==='ABCDEFGH') x.sets.both='CD'
    return x
  }}
  assert.throws(()=>verify(corrupt,data),/reachable identities/)
  const changed=structuredClone(data)
  changed.overlap[0][0]--
  changed.overlap[0][1]++
  assert.throws(()=>verify(model,changed),/intersection/)
})
