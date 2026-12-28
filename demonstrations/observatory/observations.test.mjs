// Post-run observations from the original record. No forecasts or model calls.
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'

const {grid,diagnosis}=JSON.parse(readFileSync(new URL('results.json',import.meta.url),'utf8'))
// Each row has one common denominator for all five workers. Compare integer totals.
const rows=Object.values(grid).flatMap(family=>Object.values(family).flat())
const floor=worker=>worker.hist.findIndex(n=>n>0)

test('Greedy matches the best mean in all 130 rows, with lower floors in 8 and more waste in 30',()=>{
  assert.equal(rows.length,130)
  let lower=0, extra=0
  for(const {agents:{greedy,optimal}} of rows) {
    assert.equal(greedy.sum,optimal.sum)
    assert.ok(greedy.waste>=optimal.waste)
    if(floor(greedy)<floor(optimal)) lower++
    if(greedy.waste>optimal.waste) extra++
  }
  assert.deepEqual([lower,extra],[8,30])
  const {greedy,optimal}=grid.mixed.none[8].agents
  assert.deepEqual(greedy,{sum:48,waste:84,hist:[0,4,16,4,0]})
  assert.deepEqual(optimal,{sum:48,waste:48,hist:[0,0,24,0,0]})
})

test('Cycle matches Optimal on redundant exposures but resolves fewer objects in 51 rows',()=>{
  let fewer=0
  for(const {agents:{cycle,optimal}} of rows) {
    assert.equal(cycle.waste,optimal.waste)
    assert.ok(cycle.sum<=optimal.sum)
    if(cycle.sum<optimal.sum) fewer++
  }
  assert.equal(fewer,51)
})

test('at six mixed-sky ticks exact evidence widens two gaps while Greedy keeps up',()=>{
  const reports=[grid.mixed.ids[6].agents,grid.mixed.exact[6].agents]
  const means=worker=>reports.map(a=>a[worker].sum/24)
  assert.deepEqual(means('optimal'),[2,3])
  assert.deepEqual(means('greedy'),[2,3])
  for(const worker of ['cycle','lookahead']) {
    assert.deepEqual(means(worker),[2,2])
    assert.deepEqual(reports.map(a=>a[worker].waste),[0,0])
    assert.deepEqual(reports.map(a=>(a.optimal.sum-a[worker].sum)/24),[0,1])
  }
})

test('adaptive stopping matches the best feasible fixed score in all 39 cases and saves scans in one',()=>{
  assert.equal(diagnosis.length,13)
  const savings=[]
  for(const [k,{optional,forced}] of diagnosis.entries()) {
    for(const cap of [0,1,2]) {
      const fixed=forced.slice(0,Math.min(k,cap)+1)
      const best=Math.max(...fixed.map(([sum])=>sum))
      const cheapest=Math.min(...fixed.filter(([sum])=>sum===best).map(([,scans])=>scans))
      const [sum,scans]=optional[cap]
      assert.equal(sum,best)
      assert.ok(scans<=cheapest)
      if(scans<cheapest) savings.push({k,cap,sum,scans,cheapest})
    }
  }
  assert.deepEqual(savings,[{k:4,cap:2,sum:48,scans:40,cheapest:48}])
})
