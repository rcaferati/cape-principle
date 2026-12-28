import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import './ledger.js'
const {logs,curves}=JSON.parse(readFileSync(new URL('results.json',import.meta.url)))
test('Reconcile every segment in the interactive ledger with the frozen integer totals',()=>{
  let checked=0
  for(const row of curves)for(let q=0;q<=32;q++){
    const {requests,policies}=globalThis.remembering.summarize(logs[row[0]],row,q)
    assert.equal(requests.flat().reduce((a,b)=>a+b),q*(row[1]==='static'?1:8))
    for(const [i,policy] of policies.entries()){
      assert.equal(policy.work.reduce((a,b)=>a+b),row[6+i][q])
      checked++
    }
  }
  assert.equal(checked,213840)
})
