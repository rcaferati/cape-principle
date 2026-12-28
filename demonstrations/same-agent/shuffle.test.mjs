import assert from 'node:assert/strict'
import test from 'node:test'
import {read} from './lock.mjs'
import {orderCount,shuffleReference} from './shuffle.mjs'

const {jobs}=JSON.parse(read('results.json'))
const reference=shuffleReference(jobs)

test('The recorded shuffles cluster at the last position',()=>{
  assert.deepEqual([1,2].map(k=>reference.filter(r=>r.lastSlots===k).length),[68,4])
  const i=jobs.findIndex(j=>j.id==='E01')
  assert.ok(jobs[i].rounds.every(row=>row[2].order.at(-1)==='B3'))
  assert.ok(jobs[i].rounds.every(row=>!row[2].runs[0].events.slice(0,8).some(e=>e.startsWith('!'))))
  assert.equal(reference[i].orders*165,71*orderCount)
})

// Cross-check by traversing every ordered prefix of six reads. Each prefix
// represents 6! suffixes. A resolved prefix can count its whole subtree at once.
function byPrefix(j){
  const cards=j.cards
  const pass=new Set(j.rounds[0][1].runs[2].events.filter(e=>e.startsWith('=')).map(e=>e.slice(1)))
  const tuples=[...j.targets].reduce((rows,t)=>rows.flatMap(r=>
    cards.flatMap((c,i)=>c.target===t?[r.concat(i)]:[])),[[]])
  const involving=cards.map((_,i)=>tuples.filter(p=>p.includes(i)).map(p=>({
    ids:p,valid:pass.has(p.map(k=>cards[k].id).join(''))
  })))
  const unseen=Array(12).fill(true)
  function walk(depth,work,orders){
    if(work>5||depth===6)return 0
    let wins=0
    for(let i=0;i<12;i++)if(unseen[i]){
      unseen[i]=false
      let spent=work+1,valid=false
      for(const p of involving[i]){
        if(p.ids.some(k=>unseen[k]))continue
        spent++
        if(p.valid){valid=true;break}
      }
      const count=orders/(12-depth)
      if(valid)wins+=spent+1<=8?count:0
      else wins+=walk(depth+1,spent,count)
      unseen[i]=true
    }
    return wins
  }
  return walk(0,0,orderCount)
}

test('Two exact counts of uniform Scan at eight agree for all 72 commissions',()=>{
  let total=0,observed=0
  for(const [i,j] of jobs.entries()){
    const wins=byPrefix(j)
    assert.equal(wins,reference[i].orders,j.id)
    total+=wins
    observed+=j.rounds.filter(row=>row[2].runs[0].events.slice(0,8).at(-1)?.startsWith('!')).length
  }
  assert.equal(total,6_141_415_680)
  assert.equal(orderCount,479_001_600)
  assert.equal(12*total*1155,177703*orderCount)
  assert.equal(observed,156)
})
