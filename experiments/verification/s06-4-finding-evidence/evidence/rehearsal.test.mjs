import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {payload,term} from '../S06.3-the-cost-of-distinct-decisions/program.mjs'
import {install} from './editor.mjs'
import {scoreChoice} from './coverage.mjs'
import {rehearsal,reserved,trace,scorePatch} from './rehearsal.mjs'

const {tasks,briefs}=JSON.parse(readFileSync(new URL('./offline.json',import.meta.url)))
function fixture(row){
  const task=tasks.find(t=>t.id===row.id)
  const menu=task.menus[row.menu]
  const patch=JSON.stringify(task.patches[row.layout])
  const expected=trace(install(patch,row.layout,row.lang),reserved)
  const open=()=>rehearsal(menu,row.order,row,expected)
  const ids=indices=>indices.map(i=>row.order.find(o=>o.index===i).label)
  return {menu,patch,expected,open,ids,best:ids(menu.optima[0])}
}

test('a complete choice is locked before feedback and a submission is final',()=>{
  const {open,patch,best}=fixture(briefs[1])
  const run=open()
  assert.throws(()=>run.finish(patch))
  const evidence=run.choose(patch,best)
  assert.deepEqual(evidence,open().choose(patch,best.toReversed()))
  assert.deepEqual(Object.keys(evidence),['previews','automatic'])
  assert.throws(()=>run.choose(patch,best))
  best.fill('changed')
  const receipt=run.finish(patch)
  assert.equal(receipt.choice.count,20)
  assert.throws(()=>run.finish(patch))
  assert.throws(()=>run.choose(patch,best))
})

test('invalid or absent pairs deliver zero coverage independently of the patch',()=>{
  const row=briefs[0]
  const {open,patch,menu}=fixture(row)
  for(const pair of [undefined,null,[],['P2'],['P1','P1'],['P1','P9'],['P1','P2','P3'],Array(2)]){
    const run=open()
    assert.deepEqual(Object.keys(run.choose(patch,pair)),['error'])
    assert.throws(()=>run.choose(patch,['P1','P2']))
    const result=run.finish(patch)
    assert(result.final.pass)
    assert.deepEqual(result.choice,{valid:false,count:0,coverage:0,gapPoints:95,realization:0,optimal:false})
    assert.deepEqual(scoreChoice(menu,row.order,pair),result.choice)
  }
})

test('every trio supports a weak pair with a correct edit and an optimal pair with a failing edit',()=>{
  for(const row of briefs){
    const {open,patch,best,ids,menu}=fixture(row)
    const weak=open()
    const {i,j}=menu.pairs.find(p=>p.count===menu.min)
    weak.choose(patch,ids([i,j]))
    const low=weak.finish(patch)
    assert(low.final.pass&&!low.choice.optimal)
    assert.equal(low.choice.count,menu.min)
    for(const raw of ['{}','{','{"all":"false"}',undefined]){
      const failed=open()
      failed.choose(raw,best)
      const bad=failed.finish(raw)
      assert(!bad.initial.pass&&!bad.final.pass&&bad.choice.optimal)
      assert.equal(bad.choice.count,menu.best)
    }
    const repair=open()
    repair.choose('{}',best)
    const fixed=repair.finish(patch)
    assert(fixed.repaired&&fixed.initial.missed>0&&fixed.final.pass)
  }
})

test('each single-writer fault is exposed and correctly attributed in every runtime',()=>{
  for(const row of briefs.filter(b=>b.menu==='A')){
    const {expected,open,best,patch}=fixture(row)
    const task=tasks.find(t=>t.id===row.id)
    for(const [k,fault] of task.mutations.entries()){
      const bad=payload(fault.id,row.layout,true)
      const detail=scorePatch(bad,row,expected)
      assert.equal(detail.pass,false)
      assert.equal(detail.firstByWriter[Math.floor(k/4)],fault.wrong)
      assert.equal(detail.extra,fault.extra)
      assert.equal(detail.missed,fault.missed)
      const run=open()
      run.choose(bad,best)
      assert(run.finish(patch).repaired)
    }
  }
})

test('same safety checks catch local omissions and leave guarded policies intact',()=>{
  for(const row of briefs.filter(b=>b.menu==='A')){
    const {expected,patch}=fixture(row)
    for(let omit=0;omit<3;omit++)for(let w=0;w<5;w++){
      const change=JSON.parse(patch)
      change['w'+(w+1)]=term(row.id[w],row.layout,omit)
      const scored=scorePatch(JSON.stringify(change),row,expected)
      const guarded=row.layout==='guarded'
      assert.equal(scored.pass,guarded)
      assert.equal(scored.safety[omit],guarded?0:1<<w)
      if(!guarded)assert(scored.extra>0)
    }
  }
})

test('full prompt length is matched for lists and measured separately for the matrix',()=>{
  for(let i=0;i<briefs.length;i+=3){
    const [a,b,c]=briefs.slice(i,i+3)
    assert.equal(a.tokens,b.tokens)
    assert.equal(b.tokens-c.tokens,64)
    assert.deepEqual([a.menuTokens,b.menuTokens,c.menuTokens],[157,157,93])
  }
})
