import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import model from './model.js'
import {measure, snapshot} from './experiment.mjs'
import {verify} from './verify.mjs'

const modes = ['swap', 'move', 'both']
const costs = target => modes.map(mode => model.path(target.length, mode, target).length)

test('the four-card examples reverse which single tool is cheaper', () => {
  assert.deepEqual(model.modes, modes)
  assert.deepEqual(costs('BCDA'), [3, 1, 1])
  assert.deepEqual(costs('DBCA'), [1, 2, 1])
  assert.deepEqual(costs('BACD'), [1, 1, 1])
  assert.deepEqual(costs('DCBA'), [2, 3, 2])
  const {compare, stats} = model.experiment(4)
  assert.deepEqual(compare, {swap: 4, move: 10, tie: 10, mixed: 0, saved: 0})
  assert.deepEqual(stats.swap.histogram, [1, 6, 11, 6])
  assert.deepEqual(stats.move.histogram, [1, 9, 13, 1])
  assert.deepEqual(stats.both.histogram, [1, 12, 11, 0])
})

test('mixing beats both equally good single tools by one action at five cards and two at seven', () => {
  assert.deepEqual(costs('BEADC'), [3, 3, 2])
  assert.deepEqual(costs('BGFAEDC'), [5, 5, 3])
  assert.equal(model.experiment(5).compare.mixed, 20)
  for (const target of ['BEADC', 'BGFAEDC']) {
    const trace = model.path(target.length, 'both', target)
    assert.deepEqual(new Set(trace.map(step => step.kind)), new Set(['swap', 'move']))
    let state = model.experiment(target.length).start
    for (const step of trace) {
      state = model.apply(state, step)
      assert.equal(state, step.state)
    }
    assert.equal(state, target)
  }
})

test('move uses the final index and preserves the order of all other cards', () => {
  assert.equal(model.apply('ABCDE', {kind: 'move', from: 1, to: 4}), 'ACDEB')
  assert.equal(model.apply('ACDEB', {kind: 'move', from: 4, to: 1}), 'ABCDE')
  assert.equal(model.apply('ABCDE', {kind: 'swap', from: 4, to: 1}), 'AECDB')
})

test('every size has exactly one zero-cost goal, with an empty trace in all modes', () => {
  for (let n = 2; n <= 8; n++) {
    const {start, stats} = model.experiment(n)
    for (const mode of modes) {
      assert.deepEqual(model.path(n, mode, start), [])
      assert.equal(stats[mode].histogram[0], 1)
    }
  }
})

test('invalid sizes, targets, states, operations and no-ops are rejected', () => {
  for (const n of [1, 9, 4.5, '4', NaN]) assert.throws(() => model.experiment(n), RangeError)
  assert.throws(() => model.path(4, 'other', 'ABCD'), RangeError)
  for (const s of ['', 'AB', 'AABC', 'ABCE', null])
    assert.throws(() => model.path(4, 'both', s), RangeError)
  for (const s of ['', 'AABC', 'ABCE', null])
    assert.throws(() => model.apply(s, {kind: 'move', from: 0, to: 1}), RangeError)
  for (const [kind, from, to] of [['move', 1, 1], ['swap', 2, 2], ['move', -1, 1],
    ['move', 0, 4], ['swap', 0.5, 2], ['both', 0, 1]])
    assert.throws(() => model.apply('ABCD', {kind, from, to}), RangeError)
})

test('replaying an edited trace cannot change future optimal paths or cached results', () => {
  const trace = model.path(5, 'both', 'BEADC')
  const original = structuredClone(trace)
  trace[0].from = -1
  trace.pop()
  assert.deepEqual(model.path(5, 'both', 'BEADC'), original)
  const result = model.experiment(5)
  assert.throws(() => { result.rows[1].swap = 0 }, TypeError)
  assert.throws(() => { result.stats.move.histogram[0]++ }, TypeError)
})

test('all verified distances reproduce the published counts, means and distributions', () => {
  const sizes = measure()
  assert.deepEqual(sizes.map(s => s.n), [2, 3, 4, 5, 6, 7, 8])
  for (const [key, count] of [['targets', 46232], ['paths', 138696], ['edges', 3107600]])
    assert.equal(sizes.reduce((sum, s) => sum + s[key], 0), count)
  for (const {n, targets, stats, compare, example} of sizes) {
    const {rows} = model.experiment(n)
    const mixed = rows.filter(r => r.both < r.swap && r.both < r.move)
    assert.equal(compare.mixed, mixed.length)
    assert.equal(compare.saved, mixed.reduce((total, r) => total + Math.min(r.swap, r.move) - r.both, 0))
    assert.equal(compare.swap, rows.filter(r => r.swap < r.move).length)
    assert.equal(compare.move, rows.filter(r => r.move < r.swap).length)
    assert.equal(compare.tie, rows.filter(r => r.swap === r.move).length)
    assert.equal(compare.swap + compare.move + compare.tie, targets)
    assert.equal(example, mixed[0]?.target ?? null)
    assert.equal(mixed.length > 0, n >= 5)
    for (const mode of modes) {
      const counts = Array.from({length: n}, (_, d) => rows.filter(r => r[mode] === d).length)
      const total = counts.reduce((sum, count, d) => sum + count * d, 0)
      assert.deepEqual(stats[mode], {total, mean: total / targets,
        worst: counts.findLastIndex(count => count > 0), histogram: counts})
      assert.equal(counts.reduce((a, b) => a + b), targets)
    }
  }
  assert.equal(snapshot(sizes), readFileSync(new URL('./results.js', import.meta.url), 'utf8'))
})

test('a valid three-step swap route fails optimality in the mixed interface', () => {
  const result = structuredClone(model.experiment(5))
  result.rows.find(r => r.target === 'BEADC').both = 3
  const substitute = {
    experiment: () => result,
    path(n, mode, goal) {
      if (mode === 'both' && goal === 'BEADC') return model.path(n, 'swap', goal)
      return model.path(n, mode, goal)
    }
  }
  assert.throws(() => verify(substitute, 5), /unit edge bound/)
})

test('independent verification catches wrong states, forbidden actions and missing targets', () => {
  function corrupt(change) {
    return verify({...model, path(n, mode, goal) {
      const trace = model.path(n, mode, goal)
      if (mode === 'swap' && goal === 'BACD') change(trace[0])
      return trace
    }}, 4)
  }
  assert.throws(() => corrupt(step => { step.state = 'DCBA' }), /intermediate state/)
  // Moving A one position also produces BACD, but swap-only cannot call move.
  assert.throws(() => corrupt(step => { step.kind = 'move' }), /forbidden operation/)
  const result = structuredClone(model.experiment(4))
  result.rows[1] = result.rows[0]
  assert.throws(() => verify({...model, experiment: () => result}, 4), /Duplicate target/)
})
