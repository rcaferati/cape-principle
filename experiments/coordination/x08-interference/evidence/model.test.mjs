import test from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import {auditTrace,verify} from './verify.mjs'

const {run,modes,defaults:q,orderings}=model
const interleaved='ABABABABABAB',aFirst='AAAAAABBBBBB',bFirst='BBBBBBAAAAAA'
test('both individual counts can rise while the set of joint successes strictly shrinks',()=>{
  const {paired,counts}=model.study(q)
  const [l,c]=[counts.lock[6],counts.cas[6]]
  assert.deepEqual(l.slice(2,7),[501,501,140,0,0])
  assert.deepEqual(c.slice(2,7),[512,512,100,0,0])
  assert.deepEqual(paired[6],[784,40,0,100])
  assert.equal(run(q,'lock','AABABBBAAABB')[6].joint,1)
  assert.equal(run(q,'cas','AABABBBAAABB')[6].joint,0)
  const gap=bonus=>100*(c[2]+c[3]-l[2]-l[3])+bonus*(c[4]-l[4])
  assert.deepEqual([gap(0),gap(55),gap(100)],[2200,0,-1800])
})
test('All legal schedules, all controllers, every deadline against slot formulas',()=>{
  const s=model.sweep()
  assert.deepEqual(verify(model,s),{settings:54,orders:924,traces:199584,verifiedTurns:2395008})
  s.data[0].paired[0][0]--
  assert.throws(()=>verify(model,s))
})
test('At the smallest joint deadline a fully serialized prefix works everywhere',()=>{
  for(const mode of modes) {
    for(const who of ['A','B']) {
      const code=who==='A'?aFirst:bFirst
      const t=run(q,mode,code)
      assert.equal(t[2][who],3)
      assert.equal(t[2].joint,0)
      assert.equal(t[8].joint,1)
    }
    assert.equal(run(q,mode,'AAABBBAAABBB')[5].joint,1)
  }
  const s=model.study(q)
  for(const mode of modes)assert.ok(s.counts[mode].slice(0,5).every(a=>a[4]===0))
})
test('One committed draft can erase another even when edits agree on a shared color',()=>{
  for(const edit of ['disjoint','agree']) {
    const a=run({...q,edit},'draft',interleaved)
    assert.equal(a[4].keptA,1)
    assert.equal(a[5].keptA,0)
    assert.equal(a[5].keptB,1)
    assert.equal(a[5].erased,1)
    assert.equal(run({...q,edit},'patch',interleaved)[5].joint,1)
  }
  for(const m of modes) {
    const r=run({...q,edit:'conflict'},m,interleaved).at(-1)
    assert.equal(r.joint,0)
    assert.equal(r.lost,1)
    assert.equal(r.erased,Number(m==='draft'))
  }
})
test('The lock and conditional publication trade wins even at the same deadline',()=>{
  const c=model.study(q),at8=c.paired[7]
  assert.deepEqual(at8,[608,96,32,188])
  assert.deepEqual(c.paired[9],[128,112,222,462])
  assert.deepEqual(c.counts.lock[7],[597,597,597,597,284,0,0,924,924,0])
  assert.equal(c.counts.cas[7][4],220)
  assert.equal(model.study({...q,refresh:0}).counts.cas[7][4],580)
  for(const [code,L,C] of [['AABAABBBAABB',1,0],['AABBBAAAABBB',0,1]]) {
    assert.equal(run(q,'lock',code)[7].joint,L)
    assert.equal(run(q,'cas',code)[7].joint,C)
  }
})
test('A lock can help one editor across schedules while reducing team completion',()=>{
  const settings={...q,A:3,B:2},code='AAAABBBBAABB'
  const {counts,paired}=model.study(settings)
  assert.deepEqual(counts.lock[11].slice(2,5),[553,543,172])
  assert.deepEqual(counts.cas[11].slice(2,5),[280,924,280])
  assert.deepEqual(paired[11],[581,63,171,109])
  const L=run(settings,'lock',code)[11],C=run(settings,'cas',code)[11]
  assert.deepEqual([L.keptA,L.keptB,L.waitB],[1,0,4])
  assert.deepEqual([C.keptA,C.keptB,C.recovery],[0,1,2])
})
test('An earlier publication cannot be harmed by field-scoped updates to a disjoint objective',()=>{
  for(const code of orderings)for(const r of run(q,'patch',code)) {
    assert.equal(r.lost,0)
    assert.equal(r.erased,0)
  }
})
test('Mirroring priority swaps individual outcomes including waits',()=>{
  const rev=interleaved.slice(1)+'A'
  for(const m of modes) {
    const a=run({ ...q,A:3 },m,interleaved),b=run({...q,B:3},m,rev)
    a.forEach((v,i)=>assert.deepEqual([v.keptA,v.keptB,v.waitA,v.waitB,v.joint],
      [b[i].keptB,b[i].keptA,b[i].waitB,b[i].waitA,b[i].joint]))
  }
})
test('Reject invalid calendars and corrupted public or private states',()=>{
  assert.throws(()=>run(q,'lock','AABB'))
  assert.throws(()=>run({...q,B:0},'lock',aFirst))
  assert.throws(()=>run(q,'magical',aFirst))
  for(const [field,value] of Object.entries({doc:'---?',owner:'B',draftA:'err',op:'wait',joint:1,waitA:1,rev:9})) {
    const trace=run(q,'cas',interleaved)
    trace[4][field]=value
    assert.throws(()=>auditTrace(q,'cas',interleaved,trace),/Invalid/)
  }
})
