import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import './observations.js'
const {rows,views}=JSON.parse(readFileSync(new URL('results.json',import.meta.url)))
const {inspect,pairs,breakdown}=globalThis.observations
const n6=rows.filter(r=>r[0].length===6), get=code=>rows.find(r=>r[0]===code)
test('Same 96 alternatives in count, different distributions over the next answer',()=>{
  const [a,b]=['732164','761234'].map(code=>get(code))
  assert.deepEqual(a.slice(1,4),['777777','764321',12])
  assert.deepEqual(a.slice(1,4),b.slice(1,4))
  const [x,y]=[a,b].map(row=>inspect(n6,row,'withdraw','log',2))
  assert.deepEqual([x.count,x.received,x.d,x.groups],[96,'46',2,[['6',96]]])
  assert.deepEqual([y.count,y.received,y.d,y.groups],[96,'43',5,[['5',24],['6',72]]])
  assert.equal(y.alternate[2][1],'5')
  assert.equal(y.alternate[0].slice(-2),'34')
  assert.equal(inspect(n6,b,'withdraw','log',5).status,'delivered')
  assert.equal(inspect(n6,a,'withdraw','bulk',2).status,'missed')
})
test('Every matched pair shares the first read and preparation bill',()=>{
  const examples=pairs(n6)
  assert.equal(examples.length,1360)
  const unique=new Set()
  for(const [a,b] of examples){
    assert.deepEqual(a.slice(1,4),b.slice(1,4))
    assert.equal(a[0].at(-1),b[0].at(-1))
    assert.ok(a[4]<=2&&b[4]>2)
    unique.add(a[0]+b[0])
  }
  assert.equal(unique.size,1360)
})
test('Browser classifications and refusal witnesses agree at every available depth',()=>{
  for(let n=2;n<=6;n++){
    const group=rows.filter(r=>r[0].length===n)
    const samples=new Map()
    for(const row of group)samples.set(row.slice(4).join('/'),row)
    for(const row of samples.values())for(const t of ['arrive','audit','withdraw'])
    for(const store of ['max','index','log','bulk'])for(let b=0;b<=6;b++){
      const x=inspect(group,row,t,store,b)
      assert.ok(x.spent<=b)
      assert.equal(x.status==='delivered',!x.alternate)
      if(x.alternate){
        assert.equal(row[2][0],x.alternate[2][0])
        if(store==='index'&&t==='audit')assert.equal(row[2],x.alternate[2])
        else if(x.spent)assert.equal(row[0].slice(n-x.spent),x.alternate[0].slice(n-x.spent))
      }
    }
  }
  for(const v of views)for(const bulk of [false,true]){
    const {counts,spent}=breakdown(v,bulk)
    assert.equal(counts.reduce((a,b)=>a+b),v[4]+v[5]+v[6])
    assert.equal(spent,bulk?v[9]:v[7])
  }
})
test('Equal-weight ranking, tie, and both future options',()=>{
  const count=(t,s)=>views.find(v=>v.slice(0,4).join()===[6,5,t,s].join())[4]
  const [w,a,i,j]=['log','index'].flatMap(s=>['withdraw','audit'].map(t=>count(t,s)))
  assert.deepEqual([w,a,i,j],[13560,3960,20160,0])
  assert.ok(w+a<i+j)
  assert.equal(3*w+5*a,3*i+5*j)
  assert.equal(n6.filter(r=>r[4]<=5&&r[5]<=5).length,3960)
  assert.ok(rows.every(r=>r[4]<=r[5]))
})
