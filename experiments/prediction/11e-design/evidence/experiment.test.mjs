import test from 'node:test'
import assert from 'node:assert/strict'
import {read} from './design-lock.mjs'
import {checkFreeze} from './lock.mjs'
import {generate,cases,route,bits} from './gallery.mjs'
import {recommend} from './metrics.mjs'
import {document,forecast} from './forecast.mjs'
import {compare} from './compare.mjs'
import {runInNewContext} from 'node:vm'
checkFreeze()
const albums=generate(),p=JSON.parse(read('predictions.json')),r=JSON.parse(read('results.json'))
const testRows=[...cases(albums,'test')]

test('both commitments reject edits to every listed input and either manifest',()=>{
  const manifests=['design.sha256','freeze.sha256']
  for(const name of [...manifests,...manifests.flatMap(m=>read(m).trim().split('\n').map(l=>l.split('  ')[1]))]){
    assert.throws(()=>checkFreeze(file=>read(file)+(file===name?' ':'')),/Changed/)
  }
})
test('exact fit and numerical record reproduce from disjoint calibration labels',()=>{
  const labels=JSON.parse(read('calibration.json'))
  assert.throws(()=>forecast(albums,labels.slice(1)))
  assert.deepEqual(forecast(albums,labels),p)
  assert.equal(document(p),read('FORECAST.md'))
  assert.equal(p.selected,2)
  assert.equal(p.threshold,1)
})
test('recommendation rejects lower forecast delivery, breaks gap ties by delivery then index',()=>{
  const row=(gap,delivery)=>({gap,delivery})
  assert.equal(recommend([row(3,4),row(0,1),row(1,4),row(1,6)]),3)
  assert.equal(recommend([row(1,5),row(1,5),row(1,5)]),0)
})
test('browser evidence contains every reserved choice, outcome and metric',()=>{
  const d=structuredClone(runInNewContext(read('evidence.js')+'\ngalleryData'))
  assert.deepEqual(d.albums,albums.filter(x=>x.split==='test'))
  assert.deepEqual(d.r,r)
  assert.deepEqual(d.p.choices,p.choices)
  assert.deepEqual(d.p.stats,p.stats)
})
test('per-press differences survive aggregation and impossible cases remain',()=>{
  const totals=r.stats.overall
  assert(totals.every(t=>t.n===1728&&t.impossible>0))
  for(const t of totals){
    assert.equal(t.won-t.lost,t.delivery-totals[0].delivery)
    assert.equal(t.wonSure-t.lostSure,t.sure-totals[0].sure)
    assert.equal(t.delivery+t.gap,t.optimal)
  }
  assert(totals[2].lost>0&&totals[2].lostSure>0)
  assert(totals[3].sure>totals[2].sure)
  assert.equal(totals[2].optimal,totals[0].optimal)
  assert(totals[3].optimal>totals[0].optimal)
})
test('unchanged totals cannot conceal a new choice on a tied route',()=>{
  const alt=structuredClone(r)
  const i=testRows.findIndex(({order},i)=>{
    const ks=r.outcomes[i].map(bits)
    return new Set(ks).size===1&&r.choices[i]===p.choices[i]&&order==='ABC'
  })
  assert(i>=0)
  alt.choices[i]=(r.choices[i]+1)%3
  assert.equal(bits(r.outcomes[i][route(testRows[i].order,alt.choices[i])]),bits(r.outcomes[i][r.choices[i]]))
  const score=compare(testRows,p,alt)
  assert.equal(score.correct,r.comparison.correct-1)
  assert.equal(score.gain,r.comparison.gain)
})
test('both preregistered verdicts and paired endpoints reproduce independently of rounding',()=>{
  assert.deepEqual(compare(testRows,p,r),r.comparison)
  const c=r.comparison
  assert(c.primary&&!c.numerical&&c.beatsMean)
  assert.equal(c.gain,100*1295/6912)
  assert.equal(c.expectedGain,100*1703/6912)
  assert.equal(c.interval[0],100*1137/6912)
  assert.equal(c.interval[1],100*1458/6912)
})
