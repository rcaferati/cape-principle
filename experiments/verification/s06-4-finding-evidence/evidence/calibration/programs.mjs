import assert from 'node:assert/strict'
import {labels,sites} from '../../S06.3-the-cost-of-distinct-decisions/design.mjs'
import {hash} from '../../S06.3-the-cost-of-distinct-decisions/toolchain.mjs'
import {payload} from '../../S06.3-the-cost-of-distinct-decisions/program.mjs'
import {reserved,automatic,differences,trace,scorePatch} from '../rehearsal.mjs'
import {install} from '../editor.mjs'
import {variants} from '../design.mjs'
import {analyze} from './scoring.mjs'
import {trial} from './rehearsal.mjs'

const changes=id=>sites.flatMap(w=>labels.filter(l=>l!==id[w]).map(l=>id.slice(0,w)+l+id.slice(w+1)))
const fresh=probe=>({...probe,rev:'12345',failed:''})
const success=probe=>({...probe,rev:'12345'})

// Execute each program on actual inputs and two counterfactual schedules.
// Results come from compiled writers, never from the design search shortcut.
export function replay(source,level,design,banks){
  const {title,roles}=source,key=source.id
  const id=level==='L1'?key:design.id
  const conditions=[...'ABC'].map(name=>{
    const modes=level==='L1'?source.menus[name].modes:design[name==='A'?'a':'b']
    const probes=modes.map((row,i)=>level==='L3'?{modes:row,...design.timing[i]}:fresh({modes:row}))
    return {name,probes}
  })
  const scenarios=conditions.flatMap(({probes})=>[probes,probes.map(fresh),probes.map(success)])
  const trials=[...reserved,...automatic,...scenarios.flat().map(trial)]
  function run(goal){
    let output
    for(const {layout,lang} of variants){
      const bank=banks[lang][layout[0]+'0']
      const handlers=[...goal].map(p=>bank[labels.indexOf(p)])
      const observed=trace(handlers,trials)
      output??=observed
      assert.deepEqual(observed,output)
      for(const grouped of [false,true]){
        const installed=install(payload(goal,layout,grouped),layout,lang)
        assert.deepEqual(trace(installed,trials),output)
      }
    }
    const offset=reserved.length
    assert.deepEqual(Array.from(output.slice(offset,offset+automatic.length)),[0,0,0])
    return {hidden:output.slice(0,offset),visible:output.slice(offset+automatic.length)}
  }

  const correct=run(id)
  const exposures=Array(correct.visible.length).fill(0)
  const mutations=changes(id).map((changed,k)=>{
    const result=run(changed)
    const {extra,missed,wrong,firstByWriter}=differences(correct.hidden,result.hidden)
    assert(wrong>0&&firstByWriter[Math.floor(k/4)]===wrong)
    result.visible.forEach((action,i)=>{if(action!==correct.visible[i])exposures[i]|=1<<k})
    return {id:changed,trace:hash(result.hidden),wrong,extra,missed}
  })
  const menus={}
  let offset=0
  for(const {name,probes} of conditions){
    const n=probes.length,actions=Array.from(correct.visible.slice(offset,offset+n))
    const segments=[0,1,2].map(j=>exposures.slice(offset+j*n,offset+(j+1)*n))
    const menu=analyze(probes,actions,...segments)
    offset+=3*n
    assert.equal(menu.best,name==='A'?19:20)
    if(level==='L1'){
      const prior=source.menus[name]
      assert.deepEqual(menu.masks,prior.masks)
      assert.deepEqual(menu.optima,prior.optima)
      assert.equal(menu.strategies.greedy.score,prior.greedy)
    }else if(name!=='A'){
      if(level==='L2')assert(menu.optima.length>=3)
      else{
        assert.equal(menu.optima.length,1)
        assert(menu.strategies.successOnly.complete<=0.5)
      }
    }
    menus[name]=menu
  }
  assert.deepEqual(menus.B,menus.C)
  assert.equal(menus.A.strategies.random.score,menus.B.strategies.random.score)
  const patches={}
  for(const v of variants){
    patches[v.layout]=JSON.parse(payload(id,v.layout,true))
    for(const policy of labels){
      const uniform=scorePatch(payload(policy.repeat(5),v.layout,true),v,correct.hidden)
      assert(uniform.valid&&!uniform.pass)
    }
  }
  const task={level,key,id,title,roles,patches,reference:hash(correct.hidden),mutations,menus}
  if(level==='L1'){
    for(const field of ['mutations','patches','reference'])assert.deepEqual(task[field],source[field])
  }
  return {task,expected:correct.hidden}
}
