import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {
  arms, ensemble, ordered, orders, score, total, exampleWord, execute,
  outcomes, candidates, quote, curve, interaction
} from './conductor.mjs'

const record=JSON.parse(readFileSync(new URL('results.json',import.meta.url)))
const metrics=['possible','reliable']
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')

// A track can read its last relevant setter without constructing intermediate
// scores. Read a transcript from the end, independently of the bit encoding.
function lastWriter(word,indices) {
  let value=0
  for(let t=0;t<6;t++){
    value*=4
    for(let j=indices.length-1;j>=0;j--){
      const command=word[indices[j]]
      if(command>=24 || Math.floor(command/4)===t) {
        value+=command%4
        break
      }
    }
  }
  return value
}

test('arms and delivery permutations follow the frozen design',()=>{
  assert.deepEqual(arms,['A','B','C','D'])
  assert.deepEqual(arms.map(ensemble),[false,true,false,true])
  assert.deepEqual(arms.map(ordered),[false,false,true,true])
  assert.equal(total,4096)
  let factorial=1
  for(let n=0;n<=6;n++){
    if(n) factorial*=n
    const list=orders(n)
    assert.equal(list.length,factorial)
    assert.equal(new Set(list.map(p=>p.join(''))).size,factorial)
    const identity=Array.from({length:n},(_,i)=>i)
    for(const p of list) assert.deepEqual([...p].sort(),identity)
  }
  for(const n of [-1,1.5,7]) assert.throws(()=>orders(n),/batch size/)
  for(const bad of ['11111','123004','-10000','1111111']) assert.throws(()=>candidates(bad,true),/score/)
})

test('the six labelled deliveries lose different exceptions unless submission order is restored',()=>{
  assert.deepEqual(exampleWord,[25,12,22])
  assert.deepEqual(orders(3).map(p=>p.join('')),['012','021','102','120','201','210'])
  const B=['111012','111012','111112','111111','111011','111111']
  const D=Array(6).fill('111012')
  assert.deepEqual(outcomes(exampleWord,false).map(score),B)
  assert.deepEqual(outcomes(exampleWord,true).map(score),D)
  assert.deepEqual(record.example,{B,D})
  assert.equal(interaction([693,696,693,1155]),459)
})

test('empty, repeated and zero setters retain their index and overwrite semantics',()=>{
  for(const word of [[],[0],[24],[26,26,26],[2,2,0],[27,24,20],[26,20,24,23],[1,2,3,0,27,24]]) {
    const identity=word.map((_,i)=>i)
    for(const delivery of orders(word.length)) {
      assert.equal(execute(word,delivery,false),lastWriter(word,delivery))
      assert.equal(execute(word,delivery,true),lastWriter(word,identity))
    }
  }
  assert.deepEqual(outcomes([2,2,0],false).map(score),['000000','200000','000000','200000','200000','200000'])
  assert.equal(score(execute([27,24,23],[0,2,1],false)),'000000')
  assert.equal(score(execute([27,24,23],[0,2,1],true)),'000003')
})

// Use a separate normal-form lower bound for each of the 4,096 scores.
// A final ensemble value forces one later correction for each differing part.
// An adversarial last broadcast prevents any nonuniform guarantee on B.
const costs=Object.fromEntries(arms.map(k=>[k,{possible:new Uint8Array(4096),reliable:new Uint8Array(4096)}]))
for(let i=0;i<4096;i++){
  const target=i.toString(4).padStart(6,'0')
  const changes=v=>[...target].filter(x=>x!==v).length
  const direct=changes('0')
  const combined=Math.min(direct,...['1','2','3'].map(v=>1+changes(v)))
  for(const k of arms) {
    costs[k].possible[i]=(k==='A'||k==='C')?direct:combined
    costs[k].reliable[i]=(k==='D'||(k==='B'&&changes(target[0])===0))?combined:direct
  }
}

test('reduced witnesses meet the independent bounds on every target, including four to six commands',()=>{
  for(let i=0;i<4096;i++) {
    const target=score(i)
    assert.equal(target,i.toString(4).padStart(6,'0'))
    const individual=candidates(target,false)
    assert.equal(individual.length,1)
    const [solo]=individual
    assert.equal(solo.length,costs.A.reliable[i])
    assert.ok(solo.every(c=>c>=0&&c<24))
    assert.equal(new Set(solo.map(c=>Math.floor(c/4))).size,solo.length)
    const options=candidates(target,true)
    assert.deepEqual(options[0],solo)
    let possible=Infinity,reliable=Infinity
    for(const word of options) {
      const identity=word.map((_,j)=>j)
      assert.equal(lastWriter(word,identity),i)
      let stable=true
      for(const delivery of orders(word.length)) {
        const actual=lastWriter(word,delivery)
        assert.equal(execute(word,delivery,false),actual)
        assert.equal(execute(word,delivery,true),i)
        if(actual!==i) stable=false
      }
      possible=Math.min(possible,word.length)
      if(stable) reliable=Math.min(reliable,word.length)
      if(word===solo) assert.ok(stable)
    }
    assert.equal(possible,costs.B.possible[i])
    assert.equal(reliable,costs.B.reliable[i])
    assert.equal(possible,costs.D.reliable[i])
  }
  for(const k of arms) for(const metric of metrics) {
    assert.equal(digest(costs[k][metric]),record.digests[k][metric])
    assert.deepEqual(curve(costs,k,0,'mandatory',metric),record.curves[k][metric])
  }
})

test('fees are charged once per nonempty ordered batch and optional coverage uses a per-target union',()=>{
  for (const policy of ['mandatory','optional']) for (let fee=0;fee<=3;fee++) {
    const expected=Array.from({length:7},()=>[0,0,0,0])
    for (const [j,k] of arms.entries()) {
      for(let i=0;i<4096;i++) {
        const base=costs[k].reliable[i]
        const paid=base+(j>=2&&base>0?fee:0)
        const free=costs[j%2?'B':'A'].reliable[i]
        const price=policy==='mandatory'?paid:Math.min(paid,free)
        assert.equal(quote(costs,k,i,fee,policy),price)
        if (i) for(let b=price;b<=6;b++) expected[b][j]++
      }
      assert.deepEqual(curve(costs,k,fee,policy),expected.map(row=>row[j]))
    }
    assert.deepEqual(expected,record.fees[policy][fee])
  }
  assert.equal(record.fees.optional[1][3][3],750)
  assert.equal(record.fees.mandatory[1][3][3],210)
})

test('post-run savings by score equal the area between the recorded zero-fee curves',()=>{
  const histogram=Array(5).fill(0)
  const thresholds=Array(7).fill(0)
  let unordered=0,orderedTotal=0
  for(let i=1;i<total;i++) {
    const r=costs.B.reliable[i],q=costs.D.reliable[i]
    assert.ok(q<=r && r-q<=4)
    histogram[r-q]++
    unordered+=r
    orderedTotal+=q
    for(let b=q;b<r;b++) thresholds[b]++
  }
  assert.deepEqual(histogram,[2406,855,600,198,36])
  assert.equal(total-1-histogram[0],1689)
  assert.deepEqual([unordered,orderedTotal],[18417,15624])
  const {B,D}=record.curves
  const gains=D.reliable.map((count,b)=>count-B.reliable[b])
  assert.deepEqual(gains,[0,0,54,459,1554,726,0])
  assert.deepEqual(thresholds,gains)
  const area=gains.reduce((sum,n)=>sum+n,0)
  assert.equal(area,unordered-orderedTotal)
  assert.equal(area,2793)
})

test('post-run optional coverage beats both fixed counts exactly when both have exclusive scores',()=>{
  const strict=[]
  for(let fee=0;fee<=3;fee++) for(let b=0;b<=6;b++) {
    let onlyB=0,onlyD=0,both=0
    for(let i=1;i<total;i++) {
      const free=costs.B.reliable[i]<=b
      const paid=costs.D.reliable[i]+fee<=b
      if(free && paid) both++
      else if(free) onlyB++
      else if(paid) onlyD++
    }
    const [,B,,D]=record.fees.mandatory[fee][b]
    const optional=record.fees.optional[fee][b][3]
    assert.deepEqual([both+onlyB,both+onlyD,both+onlyB+onlyD],[B,D,optional])
    assert.equal(optional-Math.max(B,D),Math.min(onlyB,onlyD))
    if(optional>Math.max(B,D)) strict.push([fee,b])
    if(fee===1 && b===5) assert.deepEqual([both,onlyB,onlyD,optional],[2829,540,636,4005])
  }
  assert.deepEqual(strict,[[1,3],[1,4],[1,5],[2,4],[2,5],[3,5]])
})
