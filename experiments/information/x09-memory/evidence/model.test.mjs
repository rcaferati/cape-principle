import test from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify,exact} from './verify.mjs'

const totals = (word,p=4,k=4,v=1) => model.compare(word,p,k,v).map(t => t.at(-1).total)
const counts = (word,budget) => model.compare(word,4,4,1).map(t => model.completions(t,budget))
const {presets} = model

test('first read and every new key pay storage without saving any calls',() => {
  assert.deepEqual(totals('N'),[8,9,9,9])
  assert.deepEqual(totals(presets.unique),[72,81,81,81])
  assert.deepEqual(counts(presets.unique,40),[5,4,4,4])
  assert.deepEqual(totals('NR',1,4,0),[10,10,10,10])
})

test('scope alone reverses the result with unchanged answer',() => {
  assert.deepEqual(totals(presets.stable),[72,41,49,49])
  assert.deepEqual(totals(presets.unrelated),[72,41,49,97])
  const trace = model.run(presets.unrelated,4,4,1,'document')
  assert.ok(trace.slice(1).every(t => t.candidate.value===t.answer && t.observed!==t.candidate.stamp))
  assert.deepEqual(totals(presets.churn),[72,121,97,97])
})

test('stale draft pays rejected edit, invalidation, reload, storage and retry',() => {
  const {proposal,answer,phases,cost} = model.run('NM',4,4,1,'cached')[1]
  assert.equal(proposal,'A·1')
  assert.equal(answer,'A·2')
  assert.deepEqual(phases,[['reject',4],['invalidate',1],['read',4],['store',1],['commit',4]])
  assert.equal(cost,14)
  assert.deepEqual(counts('NM',13),[1,1,1,1])
  assert.deepEqual(counts('NM',23),[2,2,2,2])
})

test('the verified prefix ends at the first wrong answer, even when later rows pass',() => {
  const trace = model.run('NMR',4,4,1,'cached')
  assert.equal(model.completions(trace,100),3)
  trace[1].answer=trace[1].proposal
  assert.equal(model.completions(trace,23),1)
  assert.equal(model.completions(trace,100),1)
})

test('only three mutations in eight candidate reuses put entry checks ahead of both alternatives at baseline prices',() => {
  assert.deepEqual(totals(presets.mixed),[72,71,67,73])
  const best = []
  for (let q=0;q<=8;q++) {
    const word = 'N'+'M'.repeat(q)+'R'.repeat(8-q)
    const [fresh,cached,entry] = totals(word)
    if (entry < Math.min(cached,fresh)) best.push(q)
    const [,blind,checked] = totals(word,4,1,1)
    assert.ok(blind<=checked)
  }
  assert.deepEqual(best,[3])
})

test('same total costs can reverse the winner at a deadline',() => {
  assert.deepEqual(totals(presets.early),totals(presets.late))
  assert.deepEqual(counts(presets.early,40),[5,3,3,3])
  assert.deepEqual(counts(presets.late,40),[5,6,6,6])
})

test('every price in the interface agrees with the formula on all presets',() => {
  for (const word of Object.values(presets)) for (const p of [1,2,4,8])
    for (const k of [1,2,4]) for (const v of [0,1,2,4]) {
      assert.deepEqual(totals(word,p,k,v),exact(word,p,k,v))
    }
})

test('reject out-of-domain requests, policies, and costs',() => {
  for (const word of ['','M','NX','N'.repeat(21),null]) assert.throws(() => totals(word),RangeError)
  for (const price of [[0,4,1],[1,0,0],[1,2,-1],[1,2,0.2]])
    assert.throws(() => totals('N',...price),RangeError)
  assert.throws(() => model.run('N',4,4,1,'madeup'),RangeError)
  assert.throws(() => model.completions([], -1),RangeError)
})

const snapshot = model.sweep()
test('direct prefix reconstruction agrees with every trace and verified boundary',() => {
  assert.deepEqual(verify(model,snapshot),{schedules:341,prices:48,examples:7,runs:65500,prefixes:306108,boundaryChecks:612216})
  assert.deepEqual(snapshot.winners,{fresh:7524,cached:5444,entry:908,document:0,tie:2492})
})

test('verifier catches erased rejection even if ledger costs are intact',() => {
  const corrupt = {...model,compare(...args) {
    const traces = model.compare(...args)
    for (const t of traces[1]) t.proposal=t.answer
    return traces
  }}
  assert.throws(() => verify(corrupt,snapshot),/record/)
})

test('verifier detects a false snapshot even when the simulator stays correct',() => {
  const clone = structuredClone(snapshot)
  clone.costs[0][0][1]++
  assert.throws(() => verify(model,clone),/prefix/)
})
