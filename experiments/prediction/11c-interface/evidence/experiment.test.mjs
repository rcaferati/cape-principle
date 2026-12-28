import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkLock} from './lock.mjs'
import audit from './compare.js'

const frozen=checkLock()
const {default:model}=await import('./model.js')
const run=model.sweep()
const result=audit.compare(frozen,run)
const [book,combined,included,clock,single,free]=run
const read=name=>readFileSync(new URL(name,import.meta.url))

test('each input and the manifest are guarded separately',()=>{
  for(const change of ['freeze.sha256','predict.mjs','predictions.json','FORECAST.md','FREEZE.md'])
    assert.throws(()=>checkLock(name=>change===name?read(name)+' ':read(name)),/changed/i)
})

test('ties in totals cannot conceal a displaced job or a different paired identity',()=>{
  const other=structuredClone(frozen)
  other.panels[3].rows.reverse()
  assert.throws(()=>audit.compare(other,run),/clock price 2 job/)
  const paired=structuredClone(frozen)
  const c=paired.contrasts[0]
  c.codes=c.codes.slice(12)+c.codes.slice(0,12)
  if(c.codes===frozen.contrasts[0].codes)c.codes=[...c.codes].reverse().join('')
  assert.throws(()=>audit.compare(paired,run),/contrast 0/)
})

test('exact bookbinding fractions, including the two zero-repair cases',()=>{
  for(const [i,n] of [12,22,30].entries())assert.equal(run[i].totals.s*45,1620*n)
  assert.equal(combined.totals.plain,144)
  for(const profile of [2,3]){
    const cases=combined.traces.filter(({job:q})=>q.profile===profile&&q.world===1&&!q.extended)
    assert.equal(cases.length,54)
    assert(cases.every(t=>t.sprint.success&&!t.sprint.steps.some(x=>x.action==='swap')))
  }
  assert.deepEqual(run.map(p=>p.totals.safeS),[18,18,90,18,18,90])
  assert.deepEqual(run.map(p=>p.totals.v),[1620,1620,1620,1566,1566,1566])
})

test('only eligible marginal jobs cross, including no clock jobs on the first saving',()=>{
  for(const [k,eligible] of [[0,[90,72]],[3,[0,117]]]){
    const base=run[k]
    for(const j of [0,1]){
      const found=[]
      for(const [i,r] of base.rows.entries()){
        const before=run[k+j].traces[i].sprint,after=run[k+j+1].traces[i].sprint
        const edge=r[2]===8+j&&r[0]==='X'&&!base.traces[i].job.extended
        assert.equal(after.success-before.success,Number(edge))
        if(edge)found.push(i)
      }
      assert.equal(found.length,eligible[j])
    }
  }
  const eight=clock.rows.filter(r=>r[2]===8)
  assert.equal(eight.length,27)
  assert(eight.every(r=>r[0]==='V'))
  assert(single.totals.calls<clock.totals.calls&&single.totals.calls<free.totals.calls)
})

test('per-condition errors are signed, compared on matched subsets and aggregated after scoring',()=>{
  const {mechanism,unchanged,copyBook,unchangedClocks}=result.scores
  for(const key of ['delivery','gap']){
    assert.equal(mechanism[key].maxPoints,0)
    assert.deepEqual(unchanged[key].rows.map(r=>r.absolute),[360,648,0,468])
    assert.equal(unchanged[key].maePoints.toFixed(2),'22.78')
    assert.equal(copyBook[key].maePoints.toFixed(2),'16.67')
    assert.equal(unchangedClocks[key].maePoints.toFixed(2),'14.44')
  }
  assert.deepEqual(copyBook.delivery.rows.map(r=>r.error),[360,180])
  assert.deepEqual(copyBook.gap.rows.map(r=>r.error),[-360,-180])
})

test('default witnesses show a paid retry and conversion within a paid operation',()=>{
  for(const [panels,i,required] of [[[book,combined,included],219,[8,7,6]],[[clock,single,free],2,[9,8,7]]]){
    assert.deepEqual(panels.map(p=>p.rows[i][2]),required)
    const last=panels[2].traces[i].sprint.steps
    assert.equal(last.at(-1).action,'audit')
    assert.equal(last.at(-2).action,'publish')
    assert.equal(last.at(-5).format,'plain')
  }
})
