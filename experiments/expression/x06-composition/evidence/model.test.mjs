import {test} from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

const data=model.sweep()
const {presets,states,affordable}=model
test('all toggle sets, shortest paths and workload identities independently checked',()=>{
  assert.deepEqual(verify(model,data),{catalogs:1024,plans:59049,settings:55296,trials:479232})
})
test('empty command set and zero budget admit only the starting configuration',()=>{
  assert.deepEqual(data.rows[0][0],[0,...Array(15).fill(-1)])
  for(const prices of data.rows.flat()) assert.deepEqual(affordable(prices,0,'uniform'),[0])
  assert.throws(()=>model.solve(-1,'calls'),RangeError)
  assert.throws(()=>model.solve(1,'minutes'),RangeError)
  assert.throws(()=>affordable([],9,'uniform'),RangeError)
})
test('the pair graph preserves parity, single A connects every state',()=>{
  assert.deepEqual(affordable(data.rows[presets.pairs][0],8,'uniform'),[0,3,5,6,9,10,12,15])
  assert.deepEqual(affordable(data.rows[presets.anchored][0],3,'uniform'),states)
  assert.equal(data.rows[presets.anchored][0][2],2)
  assert.equal(data.rows[presets.anchored][1][2],3)
})
test('changing workload and pricing each reverse an ordering',()=>{
  const counts=(name,w)=>affordable(data.rows[presets[name]][0],1,w).length
  assert.equal(counts('pairs','pair'),6)
  assert.equal(counts('singles','pair'),0)
  assert.equal(counts('pairs','single'),0)
  assert.equal(counts('singles','single'),4)
  assert.deepEqual(data.profiles.map(r=>r.total),[32,32,null,null,24,40,20,32])
  assert.deepEqual(data.rows[presets.singles][1],data.rows[presets.all][1])
})
test('every extension preserves each formerly feasible plan price or improves it',()=>{
  for(const [mask,row] of data.rows.entries()) for(let i=0;i<10;i++) {
    const extended=data.rows[mask|(1<<i)]
    for(let u=0;u<2;u++) for(const s of states) if(row[u][s]>=0)
      assert.ok(extended[u][s]>=0 && extended[u][s]<=row[u][s])
  }
  assert.equal(data.reachBySize[4][4],125)
  assert.deepEqual(data.reachBySize[6],[0,0,0,5,205])
  assert.equal(data.reachBySize[7][4],120)
})
test('replay rejects corrupted transitions and swapped price labels',()=>{
  const bad={...model,solve(mask,unit){
    const result=model.solve(mask,unit)
    if(mask===3) result[3].path[0].after=15
    return result
  }}
  assert.throws(()=>verify(bad,data),/intermediate/)
  const changed=structuredClone(data)
  const row=changed.rows[1][0]
  ;[row[1],row[2]]=[row[2],row[1]]
  assert.throws(()=>verify(model,changed),/per-state prices/)
})
