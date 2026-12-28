import assert from 'node:assert/strict'
import {test} from 'node:test'
import {belongs, brushes, measure, parseRows, scopes, size, traverse} from './foundry.mjs'
import {read} from './lock.mjs'

const results=JSON.parse(read('results.json'))
const graphs={A:traverse('A'), B:traverse('B'), C:traverse('C')}
const SWITCH=65536

// Reconstruct the legal stroke vocabulary geometrically, including the cells
// each stroke flips. Use a separate board to check every displayed frame.
const moves={A:new Map(), B:new Map()}
for (let y=0;y<4;y++) for (let x=0;x<4;x++) {
  const i=4*y+x, opposite=4*(3-y)+(3-x)
  moves.A.set(2**i,[i])
  if (y<2) moves.B.set(2**i + 2**opposite,[i,opposite])
  else moves.B.set(2**i,[i])
}

function replay(key,path) {
  let mode=key==='B'?'B':'A', canvas=0
  const filled=new Set()
  for (const {action,mask} of path) {
    if (action===SWITCH) {
      assert.equal(key,'C')
      assert.equal(mode,'A')
      mode='B'
    } else {
      const cells=moves[mode].get(action)
      assert.ok(cells,'Illegal stroke '+action+' in mode '+mode)
      for (const i of cells) {
        if (filled.delete(i)) canvas-=2**i
        else {
          filled.add(i)
          canvas+=2**i
        }
      }
    }
    assert.equal(mask,canvas)
  }
  return canvas
}

test('four rows in reading order map the corners correctly and malformed targets fail',()=>{
  assert.equal(parseRows('1000/0000/0000/0000'),1)
  assert.equal(parseRows('0001/0000/0000/0000'),8)
  assert.equal(parseRows('0000/0000/0000/1000'),4096)
  assert.equal(parseRows('0000/0000/0000/0001'),32768)
  for (const input of ['','1010/0101/0000','0000/0000/0000/0002','0110/1001/1001/011']) {
    assert.throws(()=>parseRows(input),/Invalid canvas/)
  }
  for (const n of [-1,65536,0.5,NaN,'1',null]) {
    for (const graph of Object.values(graphs)) assert.throws(()=>graph.path(n),/Invalid target/)
  }
  assert.throws(()=>traverse('D'),/Unknown brush/)
  assert.throws(()=>belongs(0,'unknown'),/Unknown brief/)
})

test('each canvas has one entry even when the graph contains two modes',()=>{
  assert.equal(size,65536)
  assert.deepEqual(brushes,['A','B','C'])
  assert.deepEqual(scopes,['all','emblem','poster'])
  for (const [key,graph] of Object.entries(graphs)) {
    assert.equal(graph.states,key==='C'?131072:65536)
    assert.equal(graph.cost.length,65536)
    assert.deepEqual(graph.path(0),[])
  }
})

// Lower bounds per opposite pair, indexed by its two final bits (upper first).
// Each stroke acts on exactly one pair. A mixed program also pays for switching.
const singles=[0,1,1,2], symmetric=[0,1,2,1], mixed=[0,1,1,1]
test('all 196,608 shortest programs use legal actions and attain their lower bounds',()=>{
  for (let target=0;target<65536;target++) {
    let a=0,b=0,switched=1
    for (let i=0;i<8;i++) {
      const pair=2*((target>>i)&1)+((target>>(15-i))&1)
      a+=singles[pair]
      b+=symmetric[pair]
      switched+=mixed[pair]
    }
    const minimum={A:a,B:b,C:Math.min(a,switched)}
    for (const key of brushes) {
      const path=graphs[key].path(target)
      assert.equal(replay(key,path),target)
      assert.equal(path.length,minimum[key])
      assert.equal(graphs[key].cost[target],path.length)
      if (key==='C') assert.equal(path.some(s=>s.action===SWITCH),switched<a)
    }
  }
})

test('all budgets count distinct final targets in each brief and match the record',()=>{
  const curves=measure(graphs)
  assert.deepEqual(curves,results.curves)
  const expected={}
  for (const scope of scopes) expected[scope]={A:Array(17).fill(0),B:Array(17).fill(0),C:Array(17).fill(0)}
  for (let target=0;target<65536;target++) {
    const bits=target.toString(2).padStart(16,'0')
    const membership={
      all:true,
      emblem:target!==0 && bits===bits.split('').reverse().join(''),
      poster:target!==0 && bits.startsWith('00000000')
    }
    for (const scope of scopes) {
      assert.equal(belongs(target,scope),membership[scope])
      if (!membership[scope]) continue
      for (const key of brushes) {
        for (let budget=graphs[key].cost[target];budget<=16;budget++) expected[scope][key][budget]++
      }
    }
  }
  assert.deepEqual(curves,expected)
  assert.deepEqual(curves.all.A,curves.all.B)
  for (const key of brushes) {
    assert.equal(curves.all[key][0],1)
    assert.equal(curves.all[key][16],65536)
    for (const brief of ['emblem','poster']) {
      assert.equal(curves[brief][key][0],0)
      assert.equal(curves[brief][key][16],255)
    }
  }
})

test('an emblem requires at least one full pair and no unmatched cells',()=>{
  for (const [rows,expected] of [
    ['0000/0000/0000/0000',false],
    ['1000/0000/0000/0001',true],
    ['1100/0000/0000/0001',false],
    ['1100/0000/0000/0011',true]
  ]) assert.equal(belongs(parseRows(rows),'emblem'),expected,rows)
})

test('post-run rankings across both briefs include every boundary and tie',()=>{
  const {emblem,poster}=results.curves
  assert.deepEqual(emblem.B,poster.A)
  assert.deepEqual(emblem.A,poster.B)
  const ties=new Map([[0,0],[1,0],[2,8],[16,255]])
  for (let b=0;b<=16;b++) {
    const label='budget '+b
    if (b===0 || b===16) assert.equal(emblem.B[b],emblem.A[b],label)
    else assert.ok(emblem.B[b]>emblem.A[b],label)

    const minima=brushes.map(k=>Math.min(emblem[k][b],poster[k][b]))
    if (ties.has(b)) assert.deepEqual(minima,Array(3).fill(ties.get(b)),label)
    else assert.ok(minima[2]>Math.max(minima[0],minima[1]),label)
  }
})

test('each nonempty poster in B requires temporary ink below the fold',()=>{
  for (let target=1;target<=255;target++) {
    const path=graphs.B.path(target)
    assert.ok(path.some(step=>step.mask>=256))
    assert.equal(path.at(-1).mask,target)
    assert.ok(belongs(target,'poster'))
  }
})

test('mixing two individual exceptions and two paired strokes beats either fixed brush',()=>{
  const target=parseRows('1111/0000/0000/0011')
  const path=graphs.C.path(target)
  assert.deepEqual(brushes.map(key=>graphs[key].cost[target]),[6,6,5])
  assert.equal(path[2].action,SWITCH)
  assert.equal(path[2].mask,path[1].mask)
  assert.equal(path[2].mask,parseRows('0011/0000/0000/0000'))
  assert.ok(path.slice(3).every(step=>moves.B.get(step.action).length===2))
})
