import assert from 'node:assert/strict'
import test from 'node:test'
import m from './model.js'
import {calibrate} from './calibrate.mjs'
import {audit,verify,embedding} from './verify.mjs'

const first=m.cases('export')[0]
test('calibration selects all three cutoffs without either test set',()=>{
  assert.deepEqual(calibrate(),{plans:32,histogram:[0,0,0,0,2,6,12,19,25,29,31,32],budgets:[5,7,8]})
})
test('all eight cells, both families, three budgets and oracle',()=>{
  const panels=m.sweep()
  assert.deepEqual(verify(m,panels,false),{traces:93312,panels:18})
  const bounded=panels.filter(p=>p.agent!=='optimal')
  assert.deepEqual(bounded.filter(p=>p.budget===7).map(p=>p.delta),[504,-540,864,-864])
  assert.equal(bounded.filter(p=>p.spread>=81).length,12)
  assert.equal(Math.min(...bounded.map(p=>p.spread)),162)
  for(const p of panels)for(const cell of p.ledger){
    assert.equal(cell.unsafe,0)
    assert.equal(cell.wins+cell.wrongFormat+cell.unavailable+cell.budgetMiss,p.weight)
  }
})
test('same job, different choice. All old actions still work on the richer interface',()=>{
  const run=(arm,opts)=>m.trial(first,arm,'sprint',7,opts)
  const a=run(0),b=run(7)
  assert.equal(a.success,1)
  assert.equal(b.success,0)
  assert.deepEqual(run(7,{as:0}),a)
  assert.deepEqual(run(7,{ignore:true,prep:'submit',force:'S'}).steps,a.steps)
  assert.throws(()=>run(0,{force:'X'}))
  assert.throws(()=>run(0,{prep:'cache'}))
})
test('different sealed worlds and skipped bindings cannot change pre-action choice',()=>{
  for(const f of m.families)for(const q of m.cases(f)){
    const a=m.trial(q,5,'sprint',7)
    const b=m.trial({...q,world:1-q.world,shift:(q.shift+1)%3},5,'sprint',7)
    assert.deepEqual(a.pre,b.pre)
    assert.deepEqual(a.decision,b.decision)
  }
})
test('no write begins without the audit allowance. A stale address cannot mutate another destination',()=>{
  const q={...first,shift:1}
  const a=m.trial(q,7,'sprint',8,{force:'S'})
  const rejection=a.steps.find(s=>s.action==='reject')
  assert.deepEqual(rejection.publicPage,['old','old','old'])
  assert.deepEqual(a.steps.at(-1).publicPage,['old','111111/plain','old'])
  const b=m.trial(q,7,'sprint',5,{force:'S'})
  assert.equal(b.steps.at(-1).action,'audit')
  assert.equal(b.success,0)
})
for(const [name,alter] of Object.entries({
  'future bit':t=>t.pre.preview=1,'target ID':t=>t.pre.startAddress=2,
  'lost charge':t=>t.cost.calls--,'repair identity':t=>t.steps[3].product='010110',
  'unsafe side effect':t=>t.steps[0].publicPage[2]='changed'
}))test('checker rejects '+name,()=>{
  const args=[first,0,'sprint',7]
  const trace=m.trial(...args)
  alter(trace)
  assert.throws(()=>audit(...args,trace))
})
test('embedding catches a broken seal before comparing the old path',()=>{
  const broken={...m,trial(...args){
    const t=m.trial(...args)
    if(args[1]===7)t.steps.at(-1).seal='broken'
    return t
  }}
  // Use the standalone embedding checker to detect a corrupt facade.
  assert.throws(()=>embedding(broken))
})
test('an emulation cannot conceal an unavailable extension',()=>{
  const broken={...m,trial(...args){
    const t=m.trial(...args)
    if(args[1]===7)t.pre.available='SV'
    return t
  }}
  assert.throws(()=>embedding(broken))
})
