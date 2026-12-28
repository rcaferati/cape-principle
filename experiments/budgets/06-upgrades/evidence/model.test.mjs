import {test} from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import previous from '../05-crossover/model.js'
const {run,compare,verify,maximum} = model

test('default strategies and all three sets of inspection counts agree with the predictions',()=>{
  assert.deepEqual(verify(),{packets:360,checks:561960})
})

test('both ends of the search control reproduce CAPE 05 on every two-title input',()=>{
  for (let a=0;a<=10;a++) for (let b=0;b<=10;b++) {
    const packet = [a,b]
    assert.deepEqual(run(packet,0,0),previous.run('linear','quadratic',packet))
    assert.deepEqual(run(packet,60,0),previous.run('binary','quadratic',packet))
    for (let r=0;r<=60;r+=10) {
      const test = run(packet,r,60)
      assert.equal(test.complete,true)
      assert.equal(test.extra,2)
      assert.ok(test.work<=2*(10-r/10))
    }
  }
})

test('actual packets complete at their exact cost and fail one inspection short',()=>{
  for (let n=1;n<=120;n++) {
    const packet=Array(n).fill(10)
    for (const [agent,p] of [[0,0],[0,35],[0,49],[0,60],[0,100],...[10,20,30,40,50,60].map(a=>[a,0])]) {
      const work=(10-agent/10)*n, extra=Math.ceil((100-p)*n*n/100), total=work+extra
      assert.deepEqual(run(packet,agent,p,total),{complete:true,work,extra,total})
      assert.equal(run(packet,agent,p,total-1).complete,false)
    }
  }
})

test('every decision on the map matches forward counts and both first strict thresholds',()=>{
  // Independent enumeration of affordable sizes. No inverse or percentage threshold formula.
  const count=(b,r,p)=>{
    let n=0
    for (let k=1;k<=120;k++) if (r*k+k*k-Math.floor(p*k*k/100)<=10*b) n++
    return n
  }
  let decisions=0
  for (let b=0;b<=maximum;b++) {
    const tools=Array.from({length:101},(_,p)=>count(b,10,p))
    const ceiling=count(b,0,0)
    const threshold=n=>{const p=tools.findIndex(t=>t>=n);return p<0?101:p}
    assert.ok(ceiling-tools[0]<=5)
    for (let agent=0;agent<=60;agent+=10) {
      const better=count(b,10-agent/10,0)
      assert.ok(better-tools[0]<=3)
      const match=threshold(better),lead=threshold(better+1),beyond=threshold(ceiling+1)
      for (const [p,tool] of tools.entries()) {
        const result=compare(b,agent,p)
        assert.equal(result.match,match)
        assert.equal(result.lead,lead)
        assert.equal(result.beyond,beyond)
        assert.equal(result.better,better)
        assert.equal(result.base,tools[0])
        assert.equal(result.ceiling,ceiling)
        assert.equal(result.tool,tool)
        assert.equal(result.region,p<match?'agent':p<lead?'tie':p<beyond?'tool':'beyond')
        decisions++
      }
    }
  }
  assert.equal(decisions,1561*7*101)
})

test('the two strict advantages can temporarily disappear as whole objectives start to fit',()=>{
  for (let b=0;b<=maximum;b++) {
    const {tool,better,ceiling}=compare(b,60,60)
    assert.equal(tool>better,b===16 || (b>=18 && b<1488))
    assert.equal(tool>ceiling,b===31 || b===32 || (b>=34 && b<1440))
  }
  assert.deepEqual(compare(50,60,60),{base:17,better:20,tool:25,ceiling:22,match:25,lead:35,beyond:49,region:'beyond'})
  assert.equal(compare(50,60,34).region,'tie')
  assert.equal(compare(50,60,35).region,'tool')
  assert.equal(compare(50,60,48).region,'tool')
  assert.equal(compare(50,60,49).region,'beyond')
})

test('unsupported efficiencies and malformed inputs are rejected',()=>{
  for(const values of [[1561,60,60],[10,70,60],[50,5,60],[50,60,101],[0,0,-1]])
    assert.throws(()=>compare(...values),RangeError)
  for(const packet of [[],[11],[-1],[0.5],Array(121).fill(0)]) assert.throws(()=>run(packet,0,0),RangeError)
})
