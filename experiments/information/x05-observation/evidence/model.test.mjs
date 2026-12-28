import {test} from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

const bounds = (...args) => model.compare(...args).map(x => x.bound)

test('acknowledgement cannot distinguish an unchanged title or damage', () => {
  for (const id of [0,1,2,3]) {
    assert.deepEqual(model.inspect(1,'all',id),
      {observed:0,k:null,yes:[1],no:[0,2,3],verdict:'open'})
  }
  assert.deepEqual(bounds(1,'all',1,1),[null,3,3,3])
  assert.deepEqual(bounds(1,'accent',1,1),[null,3,3,3])
})

test('first ambiguous count is one changed neighbor among two', () => {
  const proof = {observed:1,k:1,yes:[5],no:[3],verdict:'open'}
  for (const doc of [5,3]) {
    assert.deepEqual(model.inspect(2,'accent',doc,true),proof)
    assert.equal(model.inspect(2,'all',doc,true).verdict,'fail')
    assert.equal(model.inspect(2,'title',doc,true).verdict,'pass')
    assert.equal(model.inspect(2,'accent',doc,true,2).verdict,doc===5?'pass':'fail')
  }
})

test('aggregate can prove an unread field by subtraction', () => {
  assert.equal(model.inspect(6,'accent',5,true,4).verdict,'pass')
  assert.equal(model.inspect(6,'accent',3,true,4).verdict,'open')
  const {yes,no} = model.inspect(6,'accent',5,true)
  assert.equal(yes.length,5)
  assert.deepEqual(no,[3])
  assert.equal(model.compare(6,'accent',2,1)[3].ambiguous,62)
})

test('changing scope and page size reverses rankings', () => {
  assert.deepEqual(bounds(6,'all',2,1),[null,8,5,3])
  assert.deepEqual(bounds(6,'accent',2,1),[null,3,5,null])
  assert.deepEqual(bounds(6,'title',2,1),[null,2,5,3])
  assert.deepEqual(bounds(6,'all',4,1),[null,8,3,3])
  assert.deepEqual(bounds(6,'all',8,1),[null,8,2,3])
})

test('rejects out-of-domain states and costs',() => {
  for (const args of [[0,'all',0],[9,'title',0],[2,'other',0],[2,'all',8],[2,'all',1,true,8]])
    assert.throws(() => model.inspect(...args),RangeError)
  for (const args of [[2,'title',0,0],[2,'title',1,-1],[2,'title',1,.5]])
    assert.throws(() => bounds(...args),RangeError)
  assert.throws(() => model.outcomes(2,'all','other'),RangeError)
})

test('independent partitions match every method and sweep price',() => {
  assert.deepEqual(verify(model),{transcripts:12240,mixtures:8160,prices:2400})
})

test('observer rejects reidentified witness even when verdict and counts survive', () => {
  const bad = {...model,outcomes(...args) {
    const copy = structuredClone(model.outcomes(...args))
    copy[0].yes[0] = 0
    return copy
  }}
  assert.throws(() => verify(bad),/transcript/)
})

test('observer catches a missing setup charge', () => {
  const bad = {...model,compare(...args) {
    const rows = model.compare(...args)
    rows[3].setup = 0
    return rows
  }}
  assert.throws(() => verify(bad),/price/)
})

test('the count-only ambiguity theorem holds for every protected subset through eight neighbors', () => {
  // Enumerate every subset, including noncontiguous groups. Compare observed
  // ambiguity with a formula that depends only on subset size.
  function choose(n,k) {
    let c = 1
    for (let a=1;a<=k;a++) c=c*(n-a+1)/a
    return c
  }
  for (let n=1;n<=8;n++) {
    const ambiguity = []
    for (let mask=0;mask<2**n;mask++) {
      const j = mask.toString(2).replaceAll('0','').length
      const groups = new Map()
      for (let world=0;world<2**(n+1);world++) {
        const title = Boolean(world%2)
        const observation = JSON.stringify([title,model.changed(world)])
        const result = title && (Math.floor(world/2) & mask)===0
        if (!groups.has(observation)) groups.set(observation,[0,0])
        groups.get(observation)[Number(result)]++
      }
      let actual=0, predicted=0
      for (const [no,yes] of groups.values()) if (no && yes) actual+=no+yes
      if (j>0) for (let k=1;k<=n-j;k++) predicted+=choose(n,k)
      assert.equal(actual,predicted)
      ambiguity[j]=actual
    }
    if (n===6) assert.deepEqual(ambiguity,[0,62,56,41,21,6,0])
  }
})
