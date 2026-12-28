import test from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import previous from '../06-upgrades/model.js'
const {keys,compare,continuous,category,traces,maximum,verify} = model

test('the default four runs agree with every whole budget',()=>{
  assert.deepEqual(verify(),{packets:480,checks:749280})
  const r=compare(50,60,99)
  assert.deepEqual(keys.map(k=>r[k]),[17,20,47,100])
  assert.deepEqual([r.additive,r.multiplicative,r.interaction],[50,940/17,50])
  const costs=traces(Array(100).fill(10),60,99)
  assert.deepEqual(keys.map(k=>costs[k].total),[11000,10400,1100,500])
  const equal=compare(50,60,60)
  assert.deepEqual(keys.map(k=>equal[k]),[17,20,25,30])
  assert.equal(equal.interaction,2)
})

test('one control moves the result below, onto and above the two predictions',()=>{
  for (const [p,i,j,add,mult,label] of [[10,13,15,16,16.25,'below'],[40,15,18,18,18.75,'additive'],
      [50,16,20,19,20,'multiplicative'],[60,17,22,20,21.25,'above']]) {
    const r=compare(29,60,p)
    assert.deepEqual([r.original,r.agent,r.tool,r.joint,r.additive,r.multiplicative,r.relation],
      [12,15,i,j,add,mult,label])
  }
  assert.equal(compare(14,60,60).relation,'between')
  assert.equal(compare(50,0,90).relation,'both')
})

test('zero baselines have no ratio, and raw predictions can exceed the ceiling',()=>{
  for(const b of [0,1]) {
    const r=compare(b,60,99)
    assert.equal(r.multiplicative,null)
    assert.equal(r.cross,null)
    assert.equal(r.relation,'undefined')
  }
  const r=compare(696,60,60)
  assert.equal(r.joint,120)
  assert.ok(r.additive>120 && r.multiplicative>120)
  assert.equal(r.interaction,-3)
  assert.equal(continuous(0,60,100).multiplicative,null)
  assert.equal(continuous(50,60,100).joint,125)
  assert.equal(compare(50,60,100).joint,120)
  for (const args of [[-1,0,0],[0,75,20],[0,30,101]])assert.throws(()=>compare(...args),RangeError)
})

test('savings add for actual two-title inputs and exact packet budgets',()=>{
  for (let c=0;c<=10;c++) for (let d=0;d<=10;d++) for(let a=0;a<=60;a+=10) {
    const {original,agent,tool,joint}=traces([c,d],a,75)
    assert.equal(original.total-joint.total,original.total-agent.total+original.total-tool.total)
    assert.equal(joint.work,agent.work)
    assert.equal(joint.extra,tool.extra)
  }
  for (let n=1;n<=120;n++) for (const p of [0,10,40,50,60,99,100]) {
    const packet=Array(n).fill(10)
    const cost=4*n+n*n-Math.floor(n*n*p/100)
    assert.equal(previous.run(packet,60,p,cost).complete,true)
    assert.equal(previous.run(packet,60,p,cost-1).complete,false)
  }
})

test('the 120 categories account for every objective once',()=>{
  for(const b of [0,1,14,29,50,120,696,1560])for(const a of [0,20,60])for(const p of [0,5,40,60,99,100]){
    const r=compare(b,a,p)
    const cells=Array.from({length:120},(_,i)=>category(r,i+1))
    const count=k=>cells.filter(c=>c===k).length
    assert.equal(count('original'),r.original)
    assert.equal(count('agent')+count('overlap'),r.agent-r.original)
    assert.equal(count('tool')+count('overlap'),r.tool-r.original)
    assert.equal(count('together')-count('overlap'),r.interaction)
    assert.equal(count('out'),120-r.joint)
  }
})

test('all 1,103,627 cases agree with forward thresholds and the continuous interaction',()=>{
  // Each entry is the first whole budget that actually pays for the given packet.
  function thresholds(rate,p){
    return Array.from({length:120},(_,i)=>{
      const n=i+1
      return Math.ceil((rate*n+n*n-Math.floor(p*n*n/100))/10)
    })
  }
  let cases=0
  for(let a=0;a<=60;a+=10)for(let p=0;p<=100;p++){
    const rate=10-a/10
    const limits=[thresholds(10,0),thresholds(rate,0),thresholds(10,p),thresholds(rate,p)]
    const totals=[0,0,0,0]
    for(let b=0;b<=maximum;b++){
      const r=compare(b,a,p)
      for (let j=0;j<4;j++) {
        while(totals[j]<120 && limits[j][totals[j]]<=b) totals[j]++
        assert.equal(r[keys[j]],totals[j])
      }
      assert.equal(r.interaction,r.together-r.overlap)
      assert.equal(r.cross,r.original?r.interaction*r.original-(r.agent-r.original)*(r.tool-r.original):null)
      const ideal=continuous(b,a,p)
      if(b && a && p) assert.ok(ideal.joint>ideal.multiplicative && ideal.multiplicative>ideal.additive)
      cases++
    }
  }
  assert.equal(cases,1103627)
})
