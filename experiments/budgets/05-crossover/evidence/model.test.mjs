import {test} from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'

const {agents, protocols, probes, run, predict} = model
const {checks, maximum, curves, trials} = model.experiment()
const a = curves.linear, b = curves.binary

test('both search strategies distinguish every boundary with the stated worst case', () => {
  for (const agent of agents) {
    const paths = Array.from({length:11}, (_,cut) => probes(agent,cut))
    const outcomes = paths.map((path,cut) => path.map(w => Number(w >= cut)).join(''))
    assert.equal(new Set(outcomes).size, 11)
    assert.equal(Math.max(...paths.map(p => p.length)), agent === 'linear' ? 10 : 4)
  }
  assert.deepEqual(probes('linear',10), [0,1,2,3,4,5,6,7,8,9])
  assert.deepEqual(probes('binary',10), [4,7,8,9])
  assert.ok(probes('linear',0).length < probes('binary',0).length)
})

test('all two-title inputs produce correct submissions and preserve settings', () => {
  for (const agent of agents) for (const protocol of protocols) {
    for (let i=0; i<=10; i++) for (let j=0; j<=10; j++) {
      const work = probes(agent,i).length + probes(agent,j).length
      const extra = protocol === 'constant' ? 100 : 4
      assert.deepEqual(run(agent,protocol,[i,j],work+extra),
        {complete:true, work, extra, total:work+extra})
    }
  }
})

test('all 480 worst-case packets succeed exactly at cost and fail one read short', () => {
  for (const agent of agents) for (const protocol of protocols) {
    for (let d=1; d<=120; d++) {
      const values = Array(d).fill(10)
      const work = (agent === 'linear' ? 10 : 4)*d
      const extra = protocol === 'constant' ? 100 : d*d
      const limit = work + extra
      assert.deepEqual(run(agent,protocol,values,limit),
        {complete:true, work, extra, total:limit})
      assert.deepEqual(run(agent,protocol,values,limit-1),
        {complete:false, work:work-1, extra, total:limit-1})
      assert.equal(run(agent,protocol,values,extra-1).complete,false)
    }
  }
})

test('the forward costs and inverse predictions agree over the full domain', () => {
  assert.equal(maximum,1560)
  assert.equal(checks,749280)
  for (const agent of agents) for (const protocol of protocols) {
    const totals = trials[agent][protocol].map(t => Math.ceil(t.total / 10))
    for (let budget=0; budget<=maximum; budget++) {
      const n = totals.filter(cost => cost <= budget).length
      assert.equal(predict(agent,protocol,budget),n)
      assert.equal(curves[agent][protocol][budget],n)
    }
  }
})

test('B never loses on a shared interface. The two mixed assignments reverse in different ranges', () => {
  for (let i=0; i<=1560; i++) {
    for (const p of protocols) assert.ok(a[p][i] <= b[p][i])
    assert.equal(a.constant[i]>b.quadratic[i], i>=24 && i<1488)
    assert.equal(a.quadratic[i]>b.constant[i], i>=2 && i<13)
  }
  for (let d=1; d<=120; d++) {
    const gap = trials.binary.quadratic[d-1].total - trials.linear.constant[d-1].total
    assert.equal(gap,d*d-100-6*d)
    assert.equal(gap>0,d>=14)
  }
})

test('the crossover and the four controls at the demonstration budget are reproducible', () => {
  assert.deepEqual([22,23,24].map(i => [a.constant[i], b.quadratic[i]]),[[12,12],[13,13],[14,13]])
  assert.deepEqual([a.constant[50], b.constant[50], a.quadratic[50], b.quadratic[50]], [40,100,17,20])
  assert.deepEqual([a.constant,b.constant,a.quadratic,b.quadratic].map(c => c.indexOf(120)), [130,58,1560,1488])
})
