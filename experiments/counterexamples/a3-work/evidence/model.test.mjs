import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import model from './model.js'
import {scene,replay,sensitivity} from './verify.mjs'

const data=JSON.parse(readFileSync(new URL('results.json',import.meta.url),'utf8'))
const {tasks,run,completed,firstLead,arms}=model
const f=tasks('export',32)
const sum=(rows,k)=>rows.reduce((n,r)=>n+r[k],0)
const won=(family,policy,budget=24)=>data.data.find(x=>x.family===family).totals[budget-16]
  .filter((_,i)=>data.configurations[i].policy===policy).map(x=>x.won)

test('census includes every schedule, label rotation, budget and policy',()=>{
  assert.deepEqual(data.checked,{evaluationRuns:2*128*8*17*20,requests:8355840,developmentRuns:60})
  for(const family of model.families)for(let mask=0;mask<128;mask++)for(const rotating of [false,true])
    for(let i=0;i<4;i++)scene(tasks(family,mask,rotating,i))
})
test('all canonical primary cases against both the ledger and the independent checker',()=>{
  for(const {family,byMask} of data.data)for(let mask=0;mask<128;mask++){
    const s=tasks(family,mask)
    const profile=data.profiles[byMask[mask][8]]
    data.configurations.forEach(({policy,arm},j)=>{
      const trace=run(s,policy,arm)
      replay(s,policy,arm,24,trace)
      assert.equal(model.packed(trace),data.signatures[profile[j]])
    })
  }
})
test('locked differences and controls are reproduced',()=>{
  assert.deepEqual(won('directory','reuse'),[10240,10240,10048,8424,10240,10240])
  assert.deepEqual(won('export','reuse'),[10368,11264,10872,8784,11264,11264])
  for(const family of model.families)for(const p of ['known','optimal','refresh'])assert(won(family,p).every(x=>x===12288))
  assert.deepEqual(won('export','reuse',23).slice(0,3),[10128,9728,10680])
  for(const {totals} of data.data)for(const t of totals)for(const r of t){
    assert.equal(r.mandatoryOnly+r.otherOnly+r.both+r.neither,12288)
    assert.equal(r.otherOnly+r.both,r.won)
    assert.equal(r.unsafe,0)
    assert.equal(r.records+r.edits+r.audits,r.calls)
  }
})
test('knowing the correct write leaves the required work intact',()=>{
  const auto=run(f,'known','auto'),required=run(f,'known','mandatory')
  assert.deepEqual([sum(auto,'calls'),sum(required,'calls')],[24,32])
  assert.deepEqual([sum(auto,'scans'),sum(required,'scans')],[0,32])
  assert.equal(completed(run(f,'optimal','matched',16)),9)
})
test('unrelated records use four equally priced two-digit pairs from a disjoint alphabet',()=>{
  const real=run(f,'known','mandatory'),decoy=run(f,'known','matched')
  for(let i=0;i<8;i++){
    assert.match(real[i].record,/^(?:[0-3]{2}){4}$/)
    assert.match(decoy[i].record,/^(?:[4-7]{2}){4}$/)
    assert.equal(real[i].calls,decoy[i].calls)
    assert.equal(real[i].scans,decoy[i].scans)
    assert.equal(decoy[i].memo,'____')
  }
})
test('a rejected write preserves everything and a retry is always charged',()=>{
  const trace=run(f,'reuse','auto')
  const stale=trace[8]
  assert.deepEqual(stale.attempts.map(a=>a.slot),[3,0])
  assert.equal(stale.attempts[0].audit,f.items[8].before)
  assert.equal(stale.attempts[1].audit.at(-1),'!')
  assert.deepEqual([stale.calls,stale.scans,stale.won],[4,1,true])
  assert.equal(trace[10].won,false)
  assert.equal(trace[10].calls,0)
})
test('the mandatory gain arrives after a reset, never on a training prefix',()=>{
  for(const family of model.families)for(let mask=0;mask<128;mask++){
    const s=tasks(family,mask),required=run(s,'reuse','mandatory'),auto=run(s,'reuse','auto')
    assert.equal(firstLead(required,auto,24),null)
    // At the final training request the bindings for 3 and 0 reflect
    // requests four and five. Both are current iff transition 4 was quiet
    // and the final three XOR changes cancel (none or all three).
    const bothCurrent=!(mask&8)&&[0,7].includes(mask>>4)
    assert.equal(completed(required)-completed(auto),Number(family==='export'&&!bothCurrent))
  }
  assert.equal(firstLead(run(tasks('directory',127),'reuse','mandatory'),run(tasks('directory',127),'reuse','matched'),24),9)
})
test('private rehearsal exactly reproduces the mandatory training notebook at lower price',()=>{
  for(const family of model.families)for(let mask=0;mask<128;mask++){
    const s=tasks(family,mask),required=run(s,'reuse','mandatory')
    for(const arm of arms.slice(4)){
      const silent=run(s,'reuse',arm)
      assert.deepEqual(silent.map(x=>x.memo),required.map(x=>x.memo))
      assert.deepEqual(silent.map(x=>x.won),required.map(x=>x.won))
      assert.equal(sum(required,'calls')-sum(silent,'calls'),8)
      assert.equal(sum(silent,'scans'),sum(required,'scans'))
    }
  }
})
test('post hoc spare calls can reverse the optional comparison without retraining',()=>{
  assert.deepEqual(data.postHoc,sensitivity(model))
  const exportRows=data.postHoc.earned[1].totals
  assert.deepEqual(exportRows[0],[1296,1408,1359,1098,1408,1408])
  assert.deepEqual(exportRows[2],[1329,1408,1438,1129,1536,1536])
})
test('verifier catches an incorrect assignment even if the total is unchanged',()=>{
  const t=run(f,'reuse','auto')
  t[8].attempts[0].slot=1
  assert.throws(()=>replay(f,'reuse','auto',24,t),/route/)
})
test('verifier catches an omitted charge',()=>{
  const t=run(f,'reuse','mandatory')
  t[1].calls--
  assert.throws(()=>replay(f,'reuse','mandatory',24,t),/price/)
})
test('verifier catches reading a future assignment during preparation',()=>{
  const t=run(f,'reuse','mandatory')
  t[5].reads=t[6].reads
  t[5].record=t[6].record
  t[5].memo=t[6].memo
  assert.throws(()=>replay(f,'reuse','mandatory',24,t),/evidence|Future/)
})
test('verifier catches an unauthorized change even after a successful retry',()=>{
  const t=run(f,'reuse','auto')
  t[8].attempts[0].audit='fghi?'
  assert.throws(()=>replay(f,'reuse','auto',24,t),/Protected/)
})
test('non-protocol inputs are rejected',()=>{
  assert.throws(()=>tasks('directory',128))
  assert.throws(()=>tasks('export',127,false,0,true))
  assert.throws(()=>run(f,'reuse','fabricated'))
  assert.throws(()=>run(f,'refresh','mandatory',15))
  assert.throws(()=>run(f,'known','autoPrivate'))
})
