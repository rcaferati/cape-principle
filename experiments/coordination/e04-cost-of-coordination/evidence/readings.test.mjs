import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import './readings.js'
const D=JSON.parse(readFileSync(new URL('results.json',import.meta.url)))
const {stats,timeline}=globalThis.E04Read
test('Every timeline reconstructs the right visible cells and live state at all 153,216 steps',()=>{
  let n=0
  for(const row of D.cases)for(const [j,[trace,,err]] of row[7].entries()){
    const frames=timeline(row,j).slice(1)
    assert.equal(frames.filter(f=>f.wrong).length,err[0])
    const encode=s=>s.code.slice(0,2)+s.mask.toString(16)+s.cells
    assert.equal(frames.map(f=>encode(f.actual)).join('|'),trace)
    assert.equal(frames.map(f=>encode(f.wanted)).join('|'),row[6])
    n+=frames.length
  }
  assert.equal(n,153216)
})
test('Account failures hidden from screen-only review',()=>{
  const s=stats(D.cases,9)
  assert.deepEqual([s.bad,s.hidden,s.recovered,s.invisible],[576,136,96,32])
  assert.equal(D.cases.filter(r=>r[7][9][2][7]&&!r[7][9][2][1]).length,20)
})
test('Wrong-value differences can coexist with equal wrong-cell totals',()=>{
  let differing=0,checked=0
  for(const r of D.cases.filter(r=>r[0]==='shared')){
    const local=[5,6,7,8].map(k=>timeline(r,k))
    for(const [i,x] of timeline(r,9).entries()){
      if(x.actual.cells===x.wanted.cells)continue
      const y=local.map(t=>t[i]).filter(s=>s.actual.cells!==s.wanted.cells)
      assert.equal(y.length,1)
      checked++
      if(y[0].actual.cells!==x.actual.cells)differing++
    }
  }
  assert.deepEqual([checked,differing],[480,280])
})
test('Rechecking the visible value permits 70 incorrect duplicate acceptances and 30 peer failures',()=>{
  const failures=mode=>stats(D.cases.filter(r=>r[2]===mode),18).bad
  assert.deepEqual(['peer','echo','race'].map(failures),[30,70,0])
  assert.equal(D.cases.filter(r=>r[7][2][1][8]&&!r[7][17][2][0]).length,36)
})
