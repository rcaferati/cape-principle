// Additional tests written after scoring. These conclusions receive no prediction credit.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {freeze,seal} from './lock.mjs'
import {score} from './score.mjs'
const results=JSON.parse(readFileSync(new URL('results.json',import.meta.url)))
const cells=results.cells
const close=(a,b)=>assert(Math.abs(a-b)<1e-9,a+' vs '+b)
const grouping=(map,key,w)=>map.set(key,(map.get(key)||0)+w)
const entropy=counts=>{
  const sum=[...counts.values()].reduce((a,b)=>a+b,0)
  return [...counts.values()].reduce((t,w)=>t+w/sum*Math.log2(sum/w),0)
}
test('Re-score all twelve criteria against the pinned manifest',()=>{
  freeze()
  assert.equal(results.seal,seal)
  assert.deepEqual(score(cells),results.scores)
  assert.deepEqual(results.scores.filter(v=>!v.pass).map(v=>v.id),['P7'])
  assert.equal(cells.reduce((n,c)=>n+c.rows.length,0),92460)
  assert.equal(cells.reduce((n,c)=>n+c.rows.length*c.n,0),725748)
  assert.equal(cells.reduce((n,c)=>n+c.probes.reduce((s,p)=>s+p.tests,0),0),1965200)
})
test('Uniform seven-revision anchor agrees with the published S03 controls',()=>{
  const v=cells.find(c=>c.n===7&&c.mode==='open').metrics.uniform.views
  assert.deepEqual(v.map(y=>y.groups),[1,64,429,5040])
  assert.deepEqual(v.map(y=>y.h.toFixed(3)),['0.000','4.693','6.927','12.299'])
})
test('Post-run proof of P7 equality and the missing timing information',()=>{
  let pairs=0,groups=0
  for(const a of cells.filter(c=>c.mode==='open')){
    const n=a.n,b=cells.find(c=>c.n===n&&c.mode==='seal')
    const map=new Map(b.rows.map(r=>[r.slice(0,n),r]))
    assert.equal(map.size,a.rows.length)
    const weights=[1,2,3].map(()=>({open:new Map(),closing:new Map(),shots:new Map(),joint:new Map()}))
    for(const row of a.rows){
      const order=row.slice(0,n),j=order.indexOf(String(n))
      const twin=map.get(order.replace(String(n),'0'))
      assert(twin)
      const ao=row.slice(n,-n),bo=twin.slice(n,-n),as=row.slice(-n),bs=twin.slice(-n)
      assert.equal(bo+n,ao)
      assert.equal(bs.slice(0,j)+String(n).repeat(n-j),as)
      assert.equal(as.slice(0,j)+(as[j-1]??'0').repeat(n-j),bs)
      assert.equal(as.indexOf(String(n)),j)
      weights.forEach(({open,closing,shots,joint},i)=>{
        const weight=[1,2**(n-1-j),2**j][i]
        grouping(open,ao,weight);grouping(closing,bo,weight)
        grouping(shots,bs,weight);grouping(joint,bs+'/'+j,weight)
      })
      pairs++
    }
    weights.forEach(({open,closing,shots,joint},i)=>{
      const prior=['uniform','early','late'][i]
      assert.equal(open.size,closing.size)
      for(const [seq,w] of closing){
        assert.equal(open.get(seq+n),w)
        groups++
      }
      close(entropy(open),entropy(closing))
      close(entropy(open),a.metrics[prior].views[1].h)
      close(entropy(closing),b.metrics[prior].views[1].h)
      close(entropy(shots),b.metrics[prior].views[2].h)
      close(entropy(joint),a.metrics[prior].views[2].h)
      let lost=0,total=0
      for(const [key,w] of joint){
        lost+=w*Math.log2(shots.get(key.split('/')[0])/w)
        total+=w
      }
      close(lost/total,a.metrics[prior].views[2].h-b.metrics[prior].views[2].h)
    })
  }
  assert.equal(pairs,46230);assert.equal(groups,756)
})
test('A close and a withdrawal defeat different forms of memory',()=>{
  const c=cells.at(-1)
  assert.deepEqual(c.probes[2].witness,{a:'20',b:'21',next:'3',ya:'2',yb:'3'})
  assert.deepEqual(c.probes[7].witness,{a:'31',b:'32',next:'?',ya:'1',yb:'2'})
  assert.equal(c.probes[3].ambiguous,0)
  assert.equal(c.probes[2].ambiguous,324)
  assert.equal(c.probes[8].ambiguous,15)
  assert.equal(c.probes[8].buckets,28)
  for(const v of cells){
    for(const probe of v.probes){
      assert.equal(probe.ambiguous===0,probe.witness===null)
      assert(probe.ambiguous<=probe.buckets&&probe.buckets<=probe.tests)
    }
  }
})
