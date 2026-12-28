import {test} from 'node:test'
import assert from 'node:assert/strict'
import {read,hash,pin} from './toolchain.mjs'
import {freeze,seal} from './lock.mjs'
import {suite,objectives} from './design.mjs'
import {compile,payload,expand,tokenizer} from './program.mjs'
import {play,compare} from './replay.mjs'
import {policyMasks,solve,covered,summarize} from './metrics.mjs'
const data=JSON.parse(read('results.json'))
const {rows}=data
const get=id=>rows.find(r=>r.id===id)

test('both commitments, results identity, complete distinct objectives and histories',()=>{
  freeze()
  pin()
  assert.equal(data.seal,seal)
  assert.equal(data.forecastSeal,hash(read('forecast.sha256')))
  assert.throws(()=>freeze(name=>read(name)+(name==='predictions.json'?' ':'')),/changed/i)
  assert.throws(()=>freeze(name=>read(name)+(name==='design.mjs'?' ':'') ),/changed/i)
  assert.deepEqual(rows.map(r=>r.id),[...objectives()])
  assert.equal(new Set(rows.map(r=>r.id)).size,1925)
  assert.equal(hash(JSON.stringify(suite())),data.schedules)
})
test('zero budget, impossible exposure, priority by size then numerical subset',()=>{
  assert.equal(solve([0,1]).min,null)
  assert.equal(solve([1,2,4]).best[0],0)
  assert.equal(solve([1,2,4]).best[1],1)
  assert.equal(solve([1,2,4]).best[2],3)
  assert.equal(solve([1|8,2|8,4|8]).best[3],8)
  assert.equal(solve([]).min,0)
})
test('freshness includes ties, stale login is rejected, every writer can publish and a later write can hide an error',async()=>{
  const {a,b}=await compile()
  const tests=suite()
  for(const code of [a,b]){
    const all=Array(5).fill(code.d0[4])
    const stale=Array(5).fill(code.g1[4])
    const ties=Array(5).fill(code.g3[4])
    assert.equal(play(all,tests[0]),31)
    assert.equal(play(all,tests[6]),0)
    assert.equal(play(stale,tests[6]),31)
    assert.equal(play(all,tests[8]),0)
    assert.equal(play(ties,tests[8]),31)
    const one=all.slice()
    one[0]=code.d0[0]
    const ok=play(all,tests[0]),bad=play(one,tests[0])
    assert.equal(bad,30) // same final writer and revision as 31
    assert.deepEqual(compare([ok],[bad],[tests[0]]),{mask:1,wrong:0,extra:0,missed:0})
  }
})
test('every writer assignment encodes the same logic in grouped and explicit form',()=>{
  const enc=tokenizer()
  try{
    for(const r of rows)for(const a of ['distributed','guarded']){
      const g=payload(r.id,a,true),e=payload(r.id,a,false)
      assert.deepEqual(expand(g),expand(e))
      assert.equal(Object.keys(JSON.parse(g)).length,r.entries)
      assert.equal(Object.keys(JSON.parse(e)).length,5)
      assert.equal(enc.encode_ordinary(g).length,r[a].grouped)
      assert.equal(enc.encode_ordinary(e).length,r[a].explicit)
    }
  }finally{enc.free()}
})
test('post-run · shorter guarded edits can require more exceptions',()=>{
  const enc=tokenizer()
  try{
    const counts={same:0,more:0}
    for(const {id,guarded,entries} of rows){
      const raw=payload(id,'guarded',false)
      const fields=JSON.parse(raw)
      const expected=expand(raw)
      const costs=new Map()
      for(const rule of new Set(Object.values(fields))){
        const overrides=Object.entries(fields).filter(([,value])=>value!==rule)
        const edit=JSON.stringify({all:rule,...Object.fromEntries(overrides)})
        assert.deepEqual(expand(edit),expected)
        costs.set(rule,{tokens:enc.encode_ordinary(edit).length,exceptions:overrides.length})
      }
      const original=costs.get(JSON.parse(payload(id,'guarded',true)).all)
      assert.deepEqual(original,{tokens:guarded.grouped,exceptions:entries-1})
      const [best]=[...costs.values()].sort((a,b)=>a.tokens-b.tokens||a.exceptions-b.exceptions)
      if(best.tokens<original.tokens){
        assert.ok(best.exceptions>=original.exceptions)
        counts[best.exceptions===original.exceptions?'same':'more']++
      }
      if(id==='MMMAA'){
        assert.equal(enc.encode_ordinary(raw).length,93)
        assert.deepEqual(original,{tokens:72,exceptions:2})
        assert.deepEqual(best,{tokens:61,exceptions:3})
      }
    }
    assert.deepEqual(counts,{same:630,more:10})
  }finally{enc.free()}
})
test('the closed set is visible on both suites and the full audit accounts for common checks',()=>{
  for(const r of rows){
    for(let j=0;j<38;j++){
      assert(r.mask[j]>0&&r.mask[j]<512)
      assert(r.wrong[j]>0&&r.wrong[j]<=366)
      assert.equal(r.wrong[j],r.extra[j]+r.missed[j])
    }
    const masks=policyMasks(r)
    assert.equal(masks.length,20)
    assert.equal(covered(masks,r.guarded.best[r.guarded.min]),20)
    assert.equal(covered(r.mask.slice(0,35),r.distributed.best[r.distributed.min]),35)
    assert.equal(r.guarded.auditMin,r.distributed.min)
    assert.equal(r.distributed.min,r.guarded.min+3)
  }
})
test('placement contrast and reversal hold in the archived data',()=>{
  const a=get('RRRFS'),b=get('RRFSR')
  assert.equal(a.guarded.grouped,b.guarded.grouped)
  assert.equal(a.distributed.grouped,b.distributed.grouped)
  assert.equal(a.guarded.min,3)
  assert.equal(b.guarded.min,2)
  assert.equal(b.guarded.best[2],(1<<3)|(1<<5))
  assert(get('MMMMM').guarded.min>get('RRRRF').guarded.min)
})
test('all original verdicts use the unrounded observation',()=>{
  const {byCount,overall}=summarize(rows)
  assert.deepEqual(byCount,data.byCount)
  const forecasts=JSON.parse(read('predictions.json'))
  assert.deepEqual(forecasts.map(f=>{
    const observed=overall[f.name]
    return {...f,observed,match:observed>=f.lo&&observed<=f.hi}
  }),data.verdicts)
})
