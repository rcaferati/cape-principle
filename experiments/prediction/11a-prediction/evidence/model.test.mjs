import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkLock,fingerprint} from './lock.mjs'
import compare from './compare.js'

const read=name=>readFileSync(new URL(name,import.meta.url))
const {panels:forecast}=checkLock()
const {default:model}=await import('./model.js')
const observed=model.sweep()
const primary=observed[38]

test('the original manifest and each file are bound before running',()=>{
  assert.equal(fingerprint,'6bc801a1956df6ccfd69105dfff95a65d4769c61c700c4e2ec229913fd58631b')
  for(const target of ['freeze.sha256','FREEZE.md','predict.mjs','predictions.json','FORECAST.md']){
    assert.throws(()=>checkLock(name=>name===target?Buffer.concat([read(name),Buffer.from(' ')]):read(name)),
      /manifest has changed|Changed frozen file/)
  }
})

test('the forecast matches every column and total, with the zero-gap control retained',()=>{
  const score=compare(forecast,observed)
  assert.equal(score.exact,true)
  assert.equal(score.wrongJobs,0)
  assert.deepEqual(score.forecast,{exactGaps:54,meanSignedPoints:0,meanAbsolutePoints:0,maxAbsolutePoints:0})
  assert.equal(score.zero.exactGaps,30)
  assert.equal(score.zero.meanAbsolutePoints,954*100/(54*216))
  assert.equal(score.zero.meanSignedPoints,-score.zero.meanAbsolutePoints)
  assert.equal(score.zero.maxAbsolutePoints,99*100/216)
  assert.equal(score.panels[38].zero.signed,-18)
})

test('equal counts cannot rescue one wrong forecast of any choice, cost, loss or outcome',()=>{
  const changed=forecast.slice()
  for(let i=0;i<12;i++){
    changed[38]=structuredClone(forecast[38])
    changed[38].rows[0][i]=i===4?'delivered':changed[38].rows[0][i]+1
    const s=compare(changed,observed)
    assert.equal(s.exact,false)
    assert.equal(s.forecast.meanAbsolutePoints,0)
    assert.equal(s.wrongJobs,1)
    assert.deepEqual(s.panels[38].wrongJobs,[0])
  }
  changed[38]=structuredClone(forecast[38])
  changed[38].totals.paired.reverse()
  changed[38].totals.safeS++
  const s=compare(changed,observed)
  assert(!s.exact)
  assert.equal(s.wrongJobs,0)
  assert.deepEqual(s.panels[38].wrongTotals,['safeS','paired'])
})

test('misses in opposite directions have the correct signed and absolute errors',()=>{
  const changed=structuredClone(forecast)
  changed[1].totals.gap++
  changed[2].totals.gap--
  const s=compare(changed,observed)
  assert(!s.exact)
  assert.equal(s.wrongPanels,2)
  assert.equal(s.panels[1].forecast.signed,1)
  assert.equal(s.panels[2].forecast.signed,-1)
  assert.equal(s.forecast.meanSignedPoints,0)
  assert.equal(s.forecast.meanAbsolutePoints,200/(216*54))
  assert.throws(()=>compare(forecast.slice(1),observed),/Missing/)
  assert.throws(()=>compare(forecast.toReversed(),observed),/Misaligned/)
})

test('the primary gap comes from two distinct first-decision mechanisms',()=>{
  assert.equal(primary.display,'Through')
  assert.equal(primary.signal,'Sealed')
  assert.equal(primary.budget,6)
  assert.deepEqual(primary.totals,{v:204,w:186,s:186,first:18,second:0,gap:18,
    safeV:60,safeW:42,safeS:42,paired:[12,0,18,186]})
  const misses=primary.traces.filter(t=>t.oracle.stop==='delivered'&&t.courier.stop!=='delivered')
  const north=misses.filter(t=>t.courier.destination===0)
  const gull=misses.filter(t=>t.courier.destination===1)
  assert.equal(north.length,12)
  assert.equal(gull.length,6)
  assert(north.every(({courier:a,oracle:o})=>a.tide===0&&a.harbor===0&&o.harbor===1&&a.harborQuotes[0]<a.harborQuotes[1]))
  assert(gull.every(({courier:a,oracle:o})=>a.tide===2&&a.harbor===1&&o.harbor===0&&a.harborQuotes[0]===a.harborQuotes[1]))
  assert.deepEqual(primary.rows.slice(0,3).map(r=>r[10]),[1,1,1])
  assert.deepEqual(primary.rows.slice(0,3).map(r=>r[2]),[7,5,4])
  assert.deepEqual(primary.rows.slice(0,3).map(r=>r[9]),[6,6,6])
})

test('estimates stay conditional on the departure signal even on a courier-only win',()=>{
  const {totals:t,rows}=observed[2]
  assert.deepEqual(t.paired,[6,6,93,111])
  assert.equal(t.gap,93-6)
  assert.equal(t.first,60)
  assert.equal(t.second,27)
  assert(rows[198][2]<=6&&rows[198][9]>6)
  for(const p of observed.filter(p=>p.signal==='Sealed')){
    for(let i=0;i<216;i+=3){
      for(const key of ['courier','oracle','continuation']){
        const traces=p.traces.slice(i,i+3).map(x=>x[key])
        assert(traces.every(t=>t.signal===null&&t.harbor===traces[0].harbor))
        assert.deepEqual(traces[0].harborQuotes,traces[1].harborQuotes)
        assert.deepEqual(traces[1].harborQuotes,traces[2].harborQuotes)
      }
    }
  }
})

test('only the Through quotes turn the early signal into a change of courier route',()=>{
  for(const p of observed.filter(p=>p.signal==='Early'&&p.display==='Through'))assert.equal(p.totals.gap,0)
  for(const i of [0,18]){
    for(let b=0;b<9;b++)assert(observed[i+b].rows.every((r,j)=>r[0]===observed[i+b+9].rows[j][0]&&r[1]===observed[i+b+9].rows[j][1]))
  }
  assert.equal(observed[47].totals.s,216)
  assert.equal(observed[11].totals.s,117)
  assert.equal(observed[11].totals.v,216)
})

test('no partial delivery, no persistent state and no unsupported jobs',()=>{
  const a=primary.traces[0].courier,b=observed[39].traces[0].courier
  assert(Object.isFrozen(a.mail)&&Object.isFrozen(b.mail))
  assert(a.mail.every(x=>x===''))
  assert.equal(a.stop,'receipt')
  assert.equal(b.mail[0],'post-0')
  assert.equal(b.ticks.at(-1),'receipt')
  assert.deepEqual(model.trial('Through','Sealed',6,0),primary.traces[0])
  for(const i of [-1,216,0.5])assert.throws(()=>model.job(i),RangeError)
  for(const b of [3,4.5,13])assert.throws(()=>model.panel('Through','Early',b),RangeError)
})
