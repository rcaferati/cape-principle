import test from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'

const {objectives, models, demands, ticks, run} = model
const {curves, maximum, comparisons, traces} = model.experiment()
const counts = b => models.map(m => curves[m.id][b])

test('one shared calibration, then four different demand limits', () => {
  assert.deepEqual(counts(0), [0,0,0,0])
  assert.deepEqual(counts(10), [0,3,5,6])
  assert.deepEqual(counts(20), [10,10,10,10])
  assert.deepEqual(counts(120), [110,76,60,30])
  assert.equal(maximum, 1560)
  assert.deepEqual(counts(maximum), [120,120,120,120])
  assert.deepEqual(models.map(m => curves[m.id].indexOf(objectives)), [130,185,240,1560])
})

test('every boundary is sufficient, and one fewer inspection fails on the all-pass input', () => {
  const costs = {constant: d => 100, affine: d => 50 + 5*d, proportional: d => 10*d, quadratic: d => d*d}
  for (const {id} of models) for (const d of demands) {
    const cap = d * ticks + costs[id](d)
    const exact = run(id, d, cap)
    assert.equal(exact.complete, true)
    assert.equal(exact.overhead, costs[id](d))
    assert.equal(exact.total, cap)
    assert.equal(run(id, d, cap - 1).complete, false)
    for (const fail of [0, Math.floor(10*d/2), 10*d-1]) {
      const short = run(id, d, cap, fail)
      assert.equal(short.complete, true)
      assert.equal(short.work, fail+1)
      assert.equal(short.overhead, costs[id](d))
    }
  }
})

test('discrete coverage is monotone and saturated at 120 for all four curves', () => {
  assert.equal(comparisons, 749280)
  for (const {id} of models) {
    const scores = curves[id]
    assert.equal(scores.length, 1561)
    for (const [b,n] of scores.entries()) {
      assert.ok(Number.isInteger(n) && n >= 0 && n <= objectives)
      if (b) assert.ok(n >= scores[b-1])
      if (n) assert.ok(traces[id][n-1].total <= ticks*b)
      if (n < objectives) assert.ok(traces[id][n].total > ticks*b)
    }
  }
})
