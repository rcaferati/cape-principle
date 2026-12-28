import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {checkLock,fingerprint} from './lock.mjs'
import compare from './compare.js'

const {panels:pred}=checkLock()
const {default:model}=await import('./model.js')
const panels=model.sweep()
const score=compare(pred,panels)

test('the pretrial pin covers the manifest itself and each frozen input',()=>{
  assert.equal(fingerprint,'08a74da1b0ff346cefcbd3a0e62b9dee83b8720cc95ca47ac0e29951485402be')
  for(const key of ['freeze.sha256','FREEZE.md','predictions.json','FORECAST.md','predict.mjs']){
    assert.throws(()=>checkLock(name=>{
      const data=readFileSync(new URL(name,import.meta.url))
      return name===key?Buffer.concat([data,Buffer.from(' ')]):data
    }),/manifest has changed|Changed frozen file/)
  }
})
test('exact prediction and primary comparison, separating the two kinds of error',()=>{
  assert(score.exact&&score.counterexample&&score.primary.control)
  assert.equal(score.forecast.n,5454)
  assert.equal(score.forecast.wrongChoices+score.forecast.absolute,0)
  assert.deepEqual([0,50].map(w=>panels[w].totals.gap),[1233,144])
  assert.deepEqual([0,50].map(w=>panels[w].totals.inferior),[30,15])
  assert.equal(score.primary.deltaMeanGap,-1089/54)
  assert.equal(score.primary.deltaValuationMAE,-131700/16200)
  assert.equal(score.comparisons[50].fresh.wrongChoices,39)
  assert.equal(score.comparisons[50].fresh.mae,1233/54)
  assert.equal(score.fresh.wrongChoices,3105)
  assert.equal(score.fresh.mae,92295/5454)
  assert.equal(score.fresh.bias,82191/5454)
  assert.equal(score.fresh.maximum,69)
})
test('all offers and actual payoffs stay fixed across weights, fresh ignores the second cue',()=>{
  for(const p of panels){
    for(let i=0;i<54;i++){
      const r=p.rows[i],base=panels[0].rows[i]
      assert.deepEqual(r[6],base[6])
      assert.deepEqual(p.traces[i].offers,panels[0].traces[i].offers)
      assert.equal(r[2],base[0][0])
      assert.equal(r[14],base[13])
      assert.equal(r[13],Math.max(...r[5])-r[11])
      assert.equal(r[13],r[12]-r[11])
      assert.equal(r[16],Math.max(...r[6].map(outcomes=>Math.min(...outcomes))))
    }
    const t=p.totals
    assert.equal(t.v,4704)
    assert.equal(t.bestFloor,4362)
    assert.equal(t.comparable,156)
  }
})
test('Laid crosses between 34 and 35 despite halved absolute errors at 50',()=>{
  const a=panels[0].rows[0],b=panels[50].rows[0]
  assert.deepEqual(a[4],[2000,1400,2800])
  assert.deepEqual(b[4],[-1000,700,1400])
  assert(b[4].every((e,i)=>2*Math.abs(e)===Math.abs(a[4][i])))
  assert.deepEqual([34,35].map(w=>panels[w].rows[0][13]),[0,10])
  assert.deepEqual([34,35].map(w=>{const v=panels[w].rows[0][3];return v[0]-v[1]}),[36,-10])
  const control=panels[50].rows[6]
  assert(control[4].every(x=>x!==0)&&control[7]===0&&control[13]===0)
})
test('ties in estimates and ties in actual value have different consequences',()=>{
  const glass=panels[50].rows.slice(24,30)
  assert(glass.every(r=>r[3][0]===r[3][1]))
  assert.deepEqual(glass.map(r=>r[13]).sort((a,b)=>a-b),[0,0,0,24,24,24])
  const rag=panels[100].rows[30]
  assert.equal(rag[9],1)
  assert.equal(rag[10]+rag[13],0)
  assert.equal(rag[8],2)
  assert.equal(rag[16]-rag[15],1)
})
test('the best valuation and smallest gap differ, with the entire change from Mulberry',()=>{
  assert.deepEqual(score.primary.minimumGapWeights,[51,52,53])
  assert.deepEqual(score.primary.minimumValuationWeights,[85])
  const [x,y]=[52,85].map(w=>panels[w])
  assert(y.totals.abs100<x.totals.abs100)
  assert.equal(y.totals.inversions-x.totals.inversions,-6)
  assert.equal(y.totals.gap-x.totals.gap,96)
  assert(x.rows.every((r,i)=>y.rows[i][13]-r[13]===(i<48?0:16)))
})
test('even an inaccurate losing rank or tied identity rejects the forecast at zero gap error',()=>{
  const copy=pred.slice()
  copy[100]=structuredClone(pred[100])
  const p=copy[100]
  p.rows[30][0]='BCA'
  p.rows[6][0]='ACB'
  p.rows[5][3][2]++
  p.totals.floor++
  const altered=compare(copy,panels)
  assert(!altered.exact)
  assert.equal(altered.forecast.wrongChoices,1)
  assert.equal(altered.forecast.mae,0)
  assert.deepEqual(altered.comparisons[100].mismatches,[5,6,30])
  assert.deepEqual(altered.comparisons[100].wrongTotals,['floor'])
})
test('opposite gap prediction errors cannot cancel in MAE',()=>{
  const copy=pred.slice()
  copy[50]=structuredClone(pred[50])
  copy[50].rows[0][13]++
  copy[50].rows[1][13]--
  const s=compare(copy,panels)
  assert(!s.exact)
  assert.equal(s.forecast.bias,0)
  assert.equal(s.forecast.mae,2/5454)
  assert.equal(s.comparisons[50].errors[1][0],-1)
  assert.equal(s.comparisons[50].errors[1][1],1)
  assert.throws(()=>compare(pred.slice(1),panels),/Incomplete/)
  assert.throws(()=>compare(pred.toReversed(),panels),/Misaligned/)
})
test('no invalid setting or state carried between orders',()=>{
  for(const weight of [-1,35.5,101])assert.throws(()=>model.panel(weight),RangeError)
  assert.throws(()=>model.brief(50,1,'BBB'),RangeError)
  assert.throws(()=>model.brief(0,10,'ABC'),RangeError)
  const t=model.brief(50,0,'ABC').trace
  t.runs[0].receipt.count=0
  assert.deepEqual(model.brief(50,0,'ABC').trace,panels[50].traces[0])
})
