import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {install} from '../editor.mjs'
import {trace,reserved} from '../rehearsal.mjs'
import {rehearsal} from './rehearsal.mjs'

const {tasks,briefs}=JSON.parse(readFileSync(new URL('offline.json',import.meta.url)))
function runFor(row){
  const task=tasks.find(t=>t.key===row.key&&t.level===row.level)
  const menu=task.menus[row.menu]
  const patch=JSON.stringify(task.patches[row.layout])
  const expected=trace(install(patch,row.layout,row.lang),reserved)
  const ids=menu.optima[0].map(k=>row.order.find(o=>o.index===k).label)
  return {open:()=>rehearsal(menu,row,expected),patch,ids,menu,task}
}

test('three IDs lock together, terminal feedback cannot be replayed, patch scores stay separate',()=>{
  for(const row of briefs){
    const {open,patch,ids,menu}=runFor(row)
    const run=open()
    assert.throws(()=>run.finish(patch))
    const feedback=run.choose('{}',ids)
    assert.deepEqual(feedback,open().choose('{}',ids.toReversed()))
    assert.deepEqual(Object.keys(feedback),['previews','automatic'])
    assert.throws(()=>run.choose(patch,ids))
    const fixed=run.finish(patch)
    assert(fixed.repaired&&fixed.choice.optimal)
    assert.equal(fixed.choice.count,menu.best)
    assert.throws(()=>run.finish(patch))
    const missing=open()
    missing.choose(patch,ids)
    const receipt=missing.finish()
    assert(receipt.choice.optimal&&receipt.initial.pass&&!receipt.final.pass)
    const weak=open()
    const weakIds=menu.sets.find(s=>s.count===menu.min).p.map(k=>row.order.find(o=>o.index===k).label)
    weak.choose(patch,weakIds)
    const result=weak.finish(patch)
    assert(result.final.pass&&!result.choice.optimal)
  }
})

test('invalid choices yield no evidence or second attempt',()=>{
  const {open,ids,patch}=runFor(briefs[0])
  for(const invalid of [undefined,null,{},[],ids.slice(0,2),[...ids,'P7'],['P3','P5','P3'],['P1','P2','P0']]){
    const run=open()
    assert.deepEqual(Object.keys(run.choose(patch,invalid)),['error'])
    assert.throws(()=>run.choose(patch,ids))
    const result=run.finish(patch)
    assert(result.final.pass&&!result.choice.valid&&result.choice.count===0)
  }
})

// For one policy error, the reference and the mutant agree until the
// changed writer. A blocked reply cannot distinguish the two. A complete
// set must separate the target permission from every other local policy.
function identifies(id,probes,scenario){
  const modes=Array.from({length:5},()=>new Set())
  for(const p of probes){
    let live=0
    for(let w=0;w<5;w++){
      if(scenario!=='fresh'&&p.failed.includes(String(w+1)))continue
      if(scenario==='actual'&&Number(p.rev[w])<=live)continue
      modes[w].add(p.modes[w])
      if(id[w]==='A'||id[w]===p.modes[w])live=Number(p.rev[w])
    }
  }
  return modes.every((seen,w)=>id[w]==='M'?seen.size===3:
    seen.size>=2&&(id[w]==='A'||seen.has(id[w])))
}

test('a writer-by-writer decision rule identifies every full set without running mutants',()=>{
  const stages={fresh:0,failures:0,actual:0}
  for(const task of tasks)for(const [name,menu] of Object.entries(task.menus)){
    for(const s of menu.sets){
      const probes=s.p.map(i=>menu.probes[i])
      assert.equal(identifies(task.id,probes,'actual'),s.count===20)
      if(task.level==='L3'&&name==='B')for(const stage of Object.keys(stages))
        stages[stage]+=Number(identifies(task.id,probes,stage))
    }
  }
  assert.deepEqual(stages,{fresh:49,failures:26,actual:6})
})

test('delivery tracking loses two distinct witnesses when earlier writers advance the row',()=>{
  for(const row of briefs.filter(b=>b.key==='RRRFS'&&b.layout==='distributed'&&b.lang==='js'&&b.menu!=='A')){
    const {open,patch,task,menu}=runFor(row)
    const choose=ids=>{
      const run=open()
      const {previews}=run.choose(patch,ids)
      return {previews,score:run.finish(patch).choice.count}
    }
    const ids=['P9','P2','P7']
    const {previews,score}=choose(ids)
    assert.equal(choose(['P9','P4','P7']).score,20)
    assert.equal(score,row.level==='L2'?20:18)
    if(row.level==='L3'){
      const chosen=row.order.filter(o=>ids.includes(o.label)).map(o=>o.index).sort()
      const {mask}=menu.sets.find(s=>s.p.join()===chosen.join())
      assert.deepEqual(task.mutations.filter((_,i)=>!(mask&(1<<i))).map(m=>m.id),['MRASA','MRFSF'])
      const steps=label=>previews.find(x=>x.label===label).steps
      assert.equal(steps('P9')[2].row.rev,3)
      assert.equal(steps('P2')[4].row.rev,5)
    }
  }
})
