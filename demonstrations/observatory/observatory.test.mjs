import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {
  allocations, arms, best, diagnose, fields, mark, plan, reports, resources,
  signal, skies, split, summarize, workers
} from './observatory.mjs'
import {sha, verifyLock} from './lock.mjs'

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const record=JSON.parse(read('results.json'))
const {grid,diagnosis,observed}=record
const families=['paired','mixed']
const budgets=Array.from({length:13},(_,i)=>i)
const sum=a=>a.reduce((s,v)=>s+v,0)
const by=(family,report)=>split(skies(family),s=>signal(s,report))

test('the six and 24 labelled skies induce the declared information sets',()=>{
  assert.deepEqual(reports,['none','count','ids','exact','history'])
  assert.deepEqual(workers,['cycle','finish','greedy','lookahead','optimal'])
  for(const family of families) {
    const all=skies(family), paired=family==='paired'
    assert.equal(all.length,paired?6:24)
    assert.equal(new Set(all.map(s=>s.join(''))).size,all.length)
    for(const s of all) {
      assert.deepEqual([...s].sort(),paired?[1,1,3,3]:[1,3,5,7])
      assert.deepEqual(JSON.parse(signal(s,'history')),s.map((n,i)=>[i,1,n===1,n-1]))
    }
    assert.deepEqual(by(family,'count'),[all])
    assert.deepEqual(by(family,'none'),[all])
    assert.deepEqual(by(family,'exact'),all.map(s=>[s]))
    assert.deepEqual(by(family,'history'),by(family,'exact'))
    const bins=by(family,'ids')
    assert.equal(bins.length,paired?6:4)
    for(const bin of bins) {
      assert.equal(bin.length,paired?1:6)
      for(const s of bin) assert.deepEqual(s.map(x=>x===1),bin[0].map(x=>x===1))
    }
  }
})

test('timing, commitment and the fee affect different parts of the contract',()=>{
  assert.deepEqual(arms,['A','B','C','D'])
  for(const arm of arms) for(const r of reports) for(const k of budgets) {
    for(let fee=0;fee<=4;fee++) {
      const early=['B','D'].includes(arm)&&r!=='none'
      const cost=early?fee:0
      if(cost>k) assert.throws(()=>resources(arm,r,k,fee),/costs more/)
      else assert.deepEqual(resources(arm,r,k,fee),{
        early,cost,slots:k-cost,view:arm==='D'?r:'none'
      })
    }
  }
  for(const args of [['X','ids',1],['D','bad',1],['D','ids',-1],['A','ids',0.5],['B','ids',1,-1]])
    assert.throws(()=>resources(...args),/Invalid setting/)
  assert.throws(()=>plan([],1,'cycle'),/Invalid decision/)
  assert.throws(()=>plan(skies('paired'),1,'oracle'),/Invalid decision/)
})

test('allocations cover every weak composition, including zero extra time',()=>{
  for(const k of budgets) {
    const rows=allocations(k)
    assert.equal(rows.length,(k+1)*(k+2)*(k+3)/6)
    assert.equal(new Set(rows.map(x=>x.join(','))).size,rows.length)
    for(const x of rows) {
      assert.equal(x.length,4)
      assert.ok(x.every(v=>Number.isInteger(v)&&v>=0))
      assert.equal(sum(x),k)
    }
  }
})

test('every plan is evidence-limited, spends its budget and matches the recorded histograms',()=>{
  let rows=0
  for(const family of families) for(const report of reports) for(const k of budgets) {
    const bins=by(family,report)
    const row=grid[family][report][k]
    assert.equal(bins.length,row.groups)
    for(const worker of workers) {
      const hist=[0,0,0,0,0]
      let waste=0,total=0
      for(const bin of bins) {
        const {order,x}=plan(bin,k,worker)
        // Giving a particular sky the first position in its bin conveys no evidence.
        assert.deepEqual(plan([...bin].reverse(),k,worker),{order,x})
        assert.equal(order.length,k)
        assert.ok(order.every(i=>fields.includes(i)))
        assert.deepEqual(x,fields.map(i=>order.filter(j=>j===i).length))
        for(const sky of bin) {
          const counts=x.map(v=>v+1)
          const completed=fields.filter(i=>counts[i]>=sky[i])
          const cost=sum(completed.map(i=>sky[i]))
          const surplus=sum(completed.map(i=>counts[i]-sky[i]))
          const m=mark(sky,x)
          assert.deepEqual(m,{score:completed.length,waste:surplus,partial:4+k-cost-surplus})
          hist[m.score]++
          total+=m.score
          waste+=m.waste
        }
      }
      assert.deepEqual(row.agents[worker],{sum:total,hist,waste})
      assert.ok(total<=row.agents.optimal.sum)
    }
    rows++
  }
  assert.equal(rows,130)
})

test('the gain separates into a change in opportunity and a change in the allocation gap',()=>{
  for(const family of families) for(const k of budgets) for(const report of reports) {
    const blind=grid[family].none[k].agents
    const flexible=grid[family][report][k].agents
    const deltaV=flexible.optimal.sum-blind.optimal.sum
    assert.ok(deltaV>=0)
    for(const w of workers) {
      const gap=row=>row.optimal.sum-row[w].sum
      assert.equal(flexible[w].sum-blind[w].sum,deltaV-(gap(flexible)-gap(blind)))
    }
  }
  const {cycleMean,bestMean,gap,interaction}=observed.primary
  assert.deepEqual([cycleMean[3]-cycleMean[0],bestMean[3]-bestMean[0],gap[0]-gap[3]],[2,1,1])
  assert.equal(interaction,2)
})

test('an optional paid report preserves the better mean and uses the floor on ties',()=>{
  const blind=grid.paired.none[4].agents.optimal
  const floor=s=>s.hist.findIndex(n=>n>0)
  assert.deepEqual(blind.hist,[0,0,1,4,1])
  const choices=[]
  for(let fee=0;fee<=4;fee++) {
    const paid=grid.paired.ids[4-fee].agents.optimal
    const choose=paid.sum>blind.sum || (paid.sum===blind.sum&&floor(paid)>floor(blind))
    const selected=choose?paid:blind
    choices.push(choose)
    assert.equal(selected.sum/6,observed.price.optionalMean[fee])
    assert.equal(floor(selected),fee<=2?observed.price.mandatoryFloor[fee]:2)
  }
  assert.deepEqual(choices,[true,true,true,false,false])
})

// Replay the policy one sky at a time. A branch only learns the field it scanned.
function trace(node,sky,k,cap,forced) {
  const scanned=[]
  while(node.children) {
    const next=fields.find(i=>sky[i]>1&&!scanned.includes(i))
    assert.equal(node.i,next)
    scanned.push(next)
    node=node.children.find(child=>child.need===sky[next]-1)
    assert.ok(node)
  }
  assert.ok(scanned.length<=cap)
  if(forced) assert.equal(scanned.length,cap)
  assert.equal(scanned.length+sum(node.x),k)
  return [mark(sky,node.x).score,scanned.length]
}

test('adaptive diagnosis spends only feasible ticks, can stop early and cannot lose by having a larger cap',()=>{
  for(const k of budgets) for(const cap of [0,1,2]) for(const forced of [false,true]) {
    const expected=diagnosis[k][forced?'forced':'optional'][cap]
    let total=0,scans=0
    for(const bin of by('mixed','ids')) {
      const tree=diagnose(bin,k,cap,forced)
      if(forced&&cap>k) {assert.equal(tree,null);continue}
      const paths=bin.map(sky=>trace(tree,sky,k,cap,forced))
      assert.equal(sum(paths.map(r=>r[0])),tree.sum)
      assert.equal(sum(paths.map(r=>r[1])),tree.scans)
      total+=tree.sum
      scans+=tree.scans
    }
    if(forced&&cap>k) {assert.equal(expected,null);continue}
    assert.deepEqual([total,scans],expected)
    assert.ok(total<=diagnosis[k].optional[2][0])
    if(!forced&&cap) assert.ok(total>=diagnosis[k].optional[cap-1][0])
  }
  for(const bin of by('mixed','ids')) {
    const tree=diagnose(bin,4,2)
    for(const child of tree.children) assert.equal(Boolean(child.children),child.need!==2)
  }
})

test('post-run bound at twelve ticks separates exact knowledge from total exposure capacity',()=>{
  for(const bin of by('mixed','ids')) {
    const bright=bin[0].indexOf(1)
    for(const x of allocations(12)) {
      // Six skies per identity. Each unfinished field needs 2, 4 or 6 more
      // equally often, so x ticks can earn at most x/6 expected completions.
      const gains=sum(x.map((v,i)=>i===bright?0:2*Math.min(3,Math.floor(v/2))))
      assert.equal(summarize(bin,x).sum,6+gains)
      assert.ok(gains<=12)
    }
    const even=fields.map(i=>i===bright?0:4)
    assert.deepEqual(summarize(bin,even).hist,[0,0,0,6,0])
    assert.equal(best(bin,12).sum,18)
    // Guessing the hidden assignment ties the mean yet only sometimes gets all four.
    const guess=bin[0].map(t=>t-1)
    assert.deepEqual(summarize(bin,guess).hist,[0,0,1,4,1])
    for(const sky of bin) {
      assert.equal(sum(sky)-4,12)
      assert.equal(best([sky],12).sum,4)
      assert.equal(best([sky],11).sum,3)
    }
  }
})

test('the frozen forecast, its miss and the independently replayable result remain distinct',()=>{
  const receipt=JSON.parse(read('receipt.json'))
  const forecast=JSON.parse(read('predictions.json'))
  assert.equal(verifyLock().seal,record.seal)
  assert.equal(receipt.results,sha(read('results.json')))
  assert.deepEqual(receipt.errors,[{name:'reasoning',actual:observed.reasoning,predicted:forecast.reasoning}])
  const expected=structuredClone(forecast)
  assert.equal(expected.reasoning.at[3],12)
  assert.equal(expected.reasoning.forcedSums[3][0],96)
  assert.deepEqual(expected.reasoning.optionalPairsAtCapTwo[3],[96,0])
  expected.reasoning.forcedSums[3][0]=72
  expected.reasoning.optionalPairsAtCapTwo[3][0]=72
  assert.deepEqual(observed,expected)
})
