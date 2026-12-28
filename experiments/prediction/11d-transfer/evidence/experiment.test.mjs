import test from 'node:test'
import assert from 'node:assert/strict'
import {checkFreeze} from './lock.mjs'
import {read} from './design-lock.mjs'
import {fit,publicCases,forecast,readable} from './predict.mjs'
import {compare,scale} from './compare.mjs'
import {auditStatistics} from './statistics-audit.mjs'

checkFreeze()
const json=name=>JSON.parse(read(name+'.json'))
const pre=json('predictions'),obs=json('results'),labels=json('calibration'),sites=json('sites')
const positions=obs.conditions.flatMap(c=>c.rows.map(r=>r[2]))

test('two commitments catch replacement of any input, forecast or manifest',()=>{
  for(const name of ['design.sha256','freeze.sha256',...['design','freeze'].flatMap(m=>
      read(m+'.sha256').trim().split('\n').map(line=>line.split('  ')[1]))]){
    assert.throws(()=>checkFreeze(file=>read(file)+(file===name?' ':'')),/Changed/)
  }
})

test('no access to reserved labels during fitting, no exact input repeats',()=>{
  const train=publicCases(sites,true),held=publicCases(sites,false)
  const keys=new Set(train.map(x=>JSON.stringify(x.view)))
  assert.equal(train.length,1728)
  assert.equal(held.length,5184)
  for(const q of held){
    assert(!keys.has(JSON.stringify(q.view)))
    if(q.group==='both')assert(q.family>=2&&q.design>=2)
  }
  assert.throws(()=>fit(held.slice(0,1728),labels))
  assert.throws(()=>fit(train,[...labels,0]))
  assert.deepEqual(forecast(sites,labels),pre)
  assert.equal(readable(pre),read('FORECAST.md'))
  assert.deepEqual(pre.fitted.params,[5,2,0,0])
  assert.equal(pre.fitted.wrong,156)
  assert.equal(pre.fitted.ties,1)
})

test('an altered choice cannot hide at an equal value, even when all totals are unchanged',()=>{
  const bad=structuredClone(pre)
  const x=bad.conditions[21].rows[0]
  assert.equal(x[7],0)
  x[2]=(x[2]+1)%3
  x[3]=x[1][x[2]]
  assert.throws(()=>auditStatistics(sites,labels,bad,positions),/Forecast mismatch/)
})

test('mismatched weather law, row identity or ceiling invalidates comparison',()=>{
  for(const index of [0,1,4,7]){
    const other=structuredClone(obs)
    other.conditions[3].rows[0][index]='corrupted'
    assert.throws(()=>compare(pre,other),/Different task or outcome law/)
  }
})

test('public records reproduce every resample and both implementations agree',()=>{
  const scored=compare(pre,obs)
  const independent=auditStatistics(sites,labels,pre,positions)
  for(const name of ['groups','bootstrap','interval','pass','conditions'])assert.deepEqual(scored[name],obs[name])
  assert.deepEqual(scored.groups,independent.groups)
  assert.deepEqual(scored.bootstrap,independent.bootstrap)
  assert.equal(scored.bootstrap.length,2000)
  assert.deepEqual(scored.interval,[-1656,-288])
  assert.equal(scored.groups.both.advantage,-936)
  assert.equal(scale,82944)
  assert.equal(scored.pass,false)
  // Uniform case counts across all three holdouts, but estimates can lose by different amounts.
  for(const name of ['both','interface','task']){
    const sub=obs.conditions.filter(c=>c.group===name)
    assert.equal(sub.length,12)
    assert.equal(sub.flatMap(c=>c.rows).length,1728)
    assert(scored.groups[name].advantage<0)
  }
})

test('primary loss and opening example can be reproduced from individual cases',()=>{
  let neutral=0,pessimistic=0,infeasible=0,switches=0,modelSwitches=0,impossible=0
  const reserved=publicCases(sites,false)
  for(const [i,c] of obs.conditions.entries()){
    if(c.group!=='both')continue
    for(const [j,row] of c.rows.entries()){
      const p=pre.conditions[i].rows[j]
      if(!row[7])impossible++
      if(c.slack===0){
        const changed=records=>new Set([0,1,2].map(k=>records[i+k].rows[j][3])).size>1
        switches+=Number(changed(obs.conditions))
        modelSwitches+=Number(changed(pre.conditions))
      }
      if(p[3]===row[3])continue
      if(p[8]===row[8]){neutral++;continue}
      assert.equal(row[8]-p[8],1)
      const {view}=reserved[i*144+j],o=view.offers[p[2]]
      infeasible+=Number(o.setup+o.work>view.budget)
      pessimistic++
    }
  }
  assert.deepEqual({neutral,pessimistic,infeasible,switches,modelSwitches,impossible},
    {neutral:42,pessimistic:102,infeasible:48,switches:111,modelSwitches:0,impossible:306})
  const opening=[18,19,20].map(i=>{
    const row=obs.conditions[i].rows[30],p=pre.conditions[i].rows[30]
    return [reserved[i*144+30].view.budget,p[3],row[3],p[8],row[8]]
  })
  assert.deepEqual(opening,[[9,'B','A',0,1],[11,'B','B',4,4],[14,'B','B',4,4]])
})

test('comparison distinguishes a real performance miss from a corrupted run',()=>{
  const scorer=compare(pre,obs)
  assert.equal(scorer.groups.both.correct,1584)
  const t=obs.conditions.filter(c=>c.group==='both').map(c=>c.total)
  assert.equal(t.filter(s=>s.baseError<s.modelError).length,9)
  assert.equal(t.reduce((a,s)=>a+s.g,0),12)
  assert.equal(t.reduce((a,s)=>a+s.wrongValue,0),102)
  assert.equal(obs.audit.counters.reserved[1],62208)
  assert.equal(obs.audit.ticks,877920)
})
