import test from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify,auditTrace} from './verify.mjs'

const q=model.defaults
test('Exhaustive independent checks against all three policies',()=>{
  const s=model.sweep()
  assert.deepEqual(verify(model,s),{settings:576,pairedSchedules:83928,verifiedTraces:251784})
  s.data[0][9][2]=0
  assert.throws(()=>verify(model,s))
})
test('First reversal and tie under a single failure',()=>{
  const boundaries=[]
  for(let n=1;n<=4;n++) {
    const {rows:r}=model.study({n,k:1,price:1,setup:1})
    boundaries.push(r.serial.worst-r.inspect.worst)
    assert.equal(r.inspect.worst,r.keyed.worst)
  }
  assert.deepEqual(boundaries,[-2,-1,0,1])
})
test('Interrupted prefixes and final lost receipts have different inspection costs',()=>{
  assert.deepEqual(model.schedules(1,2),[[],[0],[0,0],[0,1],[1]])
  assert.equal(model.run(q,'inspect',[0,1,8]).cost,10)
  assert.equal(model.run(q,'inspect',[0,1,7]).cost,11)
  assert.equal(model.run(q,'keyed',[0,1,8]).cost,6)
  assert.equal(model.run(q,'keyed',[0,1,7]).cost,6)
  const {rows,events}=model.study(q)
  assert.equal(events.length,210)
  assert.equal(rows.inspect.costs.filter(x=>x<=9).length,54)
  assert.equal(rows.inspect.costs.filter(x=>x<=10).length,90)
})
test('Conceal partial progress. Blind retries duplicate a seal',()=>{
  const result=model.run(q,'inspect',[1],true)
  assert.equal(result.safe,false)
  assert.equal(result.trace.at(-1).seals,'112345678')
  assert.equal(model.run(q,'keyed',[1]).safe,true)
  assert.throws(()=>auditTrace(q,'inspect',[1],result))
})
test('Reject illegal histories, out-of-domain prices, and invented policies',()=>{
  for(const e of [[1,0],[8,8],[9],[0,0,0,0],[1.5],[-2]])assert.throws(()=>model.run(q,'inspect',e))
  assert.throws(()=>model.study({...q,price:0}))
  assert.throws(()=>model.run(q,'guess',[]))
})
test('Independent audit catches corrupted hidden state even if total is correct',()=>{
  for(const [key,bad] of Object.entries({note:'changed',seals:'21',reply:'ok',spent:99})) {
    const out=model.run(q,'inspect',[2])
    out.trace[0][key]=bad
    assert.throws(()=>auditTrace(q,'inspect',[2],out),/intermediate/)
  }
})
