import test from 'node:test'
import assert from 'node:assert/strict'
import {arms,score,curve,ordered,outcomes,quote} from './conductor.mjs'
import {read,sha} from './lock.mjs'
import {choose,priceTable,layout} from './plans.mjs'
const record=JSON.parse(read('results.json'))
const prices=priceTable()

test('planner requires a six-digit base-four string and preserves leading zeros',()=>{
  for (const invalid of [111012,111012n,['111012'],Object('111012'),null,undefined,
                         '','11101','1110123','111014','11101a','111012\n']) {
    assert.throws(()=>choose(invalid,'D'),/Invalid score/)
  }
  assert.deepEqual(choose('111012','D').word,[25,12,22])
  assert.deepEqual(choose('000003','D').word,[23])
  assert.deepEqual(choose('000000','D').word,[])
})

test('browser prices match every recorded minimum and route counts',()=>{
  for (const k of arms) {
    for (const m of ['possible','reliable']) {
      assert.equal(sha(prices[k][m]),record.digests[k][m])
      assert.deepEqual(curve(prices,k,0,'mandatory',m),record.curves[k][m])
    }
    for (const policy of ['optional','mandatory']) for (let fee=0;fee<=3;fee++) {
      assert.deepEqual(curve(prices,k,fee,policy),record.fees[policy][fee].map(row=>row[arms.indexOf(k)]))
    }
  }
})
test('each route is a concrete witness, including per-goal bypass and empty target',()=>{
  const tested=new Set()
  for(const k of arms) for(const fee of [0,1,2,3]) for (const policy of ['optional','mandatory']) {
    for(let i=0;i<4096;i++) for(const metric of ['possible','reliable']) {
      const p=choose(score(i),k,fee,policy,metric)
      assert.equal(p.price,quote(prices,k,i,fee,policy,metric))
      assert.equal(p.surcharge,ordered(p.route)&&i?fee:0)
      if (policy==='mandatory') assert.equal(p.route,k)
      if (metric==='reliable') assert.ok(p.stable)
      const id=[i,p.route,...p.word].join('-')
      if(tested.has(id)) continue
      tested.add(id)
      const results=outcomes(p.word,ordered(p.route))
      assert.equal(results[0],i)
      assert.equal(results.every(v=>v===i),p.stable)
    }
  }
})
test('map gives every score a distinct address inside the correct trio',()=>{
  const pts=layout(), positions=new Set()
  assert.equal(pts.length,4096)
  for(let i=0;i<pts.length;i++){
    const {x,y}=pts[i],g=Math.floor(i/64)
    assert.equal(Math.floor(x/80)+8*Math.floor(y/80),g)
    positions.add(Math.round(x)+','+Math.round(y))
    const d=Math.round(Math.hypot(x%80-40,y%80-40))
    assert.equal(d,[0,12,23,32][score(i).slice(-3).replaceAll('0','').length])
  }
  assert.equal(positions.size,4096)
})
