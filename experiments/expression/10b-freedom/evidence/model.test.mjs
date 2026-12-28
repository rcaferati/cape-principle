import assert from 'node:assert/strict'
import {test} from 'node:test'
import lengths from '../10a-interfaces/model.js'
import model from './model.js'
import {verify} from './verify.mjs'

const modes = ['swap', 'move', 'both']
const sizes = [2, 3, 4, 5, 6, 7, 8]
const reachableCounts = n => model.experiment(n).budgets.map(({reach}) => modes.map(mode => reach[mode]))
const target = order => model.experiment(order.length).rows.find(r => r.target === order)

test('four cards separate tool choice from mixing and include the unchanged order', () => {
  assert.deepEqual(reachableCounts(4), [[1, 1, 1], [7, 10, 13], [18, 23, 24], [24, 24, 24]])
  assert.deepEqual(model.at(4, 1).groups, {either: 4, swapOnly: 3, moveOnly: 6, mixed: 0, out: 11})
  assert.equal(model.group(target('ABCD'), 0), 'either')
  assert.equal(model.group(target('BACD'), 1), 'either')
  assert.equal(model.group(target('DBCA'), 1), 'swapOnly')
  assert.equal(model.group(target('BCDA'), 1), 'moveOnly')
  assert.equal(model.group(target('DCBA'), 1), 'out')
  assert(model.experiment(4).budgets.every(d => d.groups.mixed === 0))
})

test('at two actions, mixing unlocks 20 five-card goals beyond the union of single tools', () => {
  assert.deepEqual(reachableCounts(5), [[1, 1, 1], [11, 17, 23], [46, 78, 110],
    [96, 119, 120], [120, 120, 120]])
  const {groups, reach} = model.at(5, 2)
  assert.deepEqual(groups, {either: 34, swapOnly: 12, moveOnly: 44, mixed: 20, out: 10})
  assert.equal(reach.swap + reach.move - groups.either, 90)
  assert.deepEqual([0, 1, 2, 3, 4].map(b => model.group(target('BEADC'), b)),
    ['out', 'out', 'mixed', 'either', 'either'])
})

test('one action counts distinct targets, including each adjacent exchange only once', () => {
  for (const n of sizes) {
    const {reach, groups} = model.at(n, 1)
    // Each swap has two endpoints. Of n(n-1) directed moves, n-1
    // adjacent pairs can each be expressed in two directions.
    assert.equal(reach.swap, 1 + n * (n - 1) / 2)
    assert.equal(reach.move, 1 + (n - 1) ** 2)
    assert.equal(groups.either, n)
    assert.equal(groups.mixed, 0)
    assert.equal(reach.both, reach.swap + reach.move - n)
  }
})

test('reach increases or stays constant even when fewer targets require mixing', () => {
  const {budgets} = model.experiment(8)
  assert.deepEqual(budgets.map(d => d.groups.mixed), [0, 0, 560, 6660, 11680, 688, 0, 0])
  assert.deepEqual(budgets.slice(4).map(d => d.reach.both), [38710, 40320, 40320, 40320])
  assert.equal(model.group(target('BGFAEDC'), 3), 'mixed')
  assert.equal(model.group(target('BGFAEDC'), 4), 'mixed')
  assert.equal(model.group(target('BGFAEDC'), 5), 'either')
})

test('summary keeps every zero tie and reports the first budget reaching every target', () => {
  assert.deepEqual(model.summary(4), {
    full: {swap: 3, move: 3, both: 2}, peak: 0, peakBudgets: [0, 1, 2, 3], mixedSum: 0
  })
  assert.deepEqual(model.summary(8), {
    full: {swap: 7, move: 7, both: 5}, peak: 11680, peakBudgets: [4], mixedSum: 19588
  })
})

test('the five disjoint groups recover all three reach counts at every budget', () => {
  for (const n of sizes) {
    const {budgets, rows} = model.experiment(n)
    assert.equal(budgets.length, n)
    for (const [index, slice] of budgets.entries()) {
      const {b, groups, reach, added} = slice
      assert.equal(b, index)
      assert.deepEqual(model.at(n, b), slice)
      const {either, swapOnly, moveOnly, mixed, out} = groups
      assert(Object.values(groups).every(x => Number.isInteger(x) && x >= 0))
      assert.equal(either + swapOnly + moveOnly + mixed + out, rows.length)
      assert.equal(reach.swap, either + swapOnly)
      assert.equal(reach.move, either + moveOnly)
      assert.equal(reach.both, rows.length - out)
      for (const m of modes) {
        assert(added[m] >= 0)
        assert.equal(added[m], reach[m] - (b === 0 ? 0 : budgets[b - 1].reach[m]))
        assert(reach[m] <= reach.both)
        if (b === 0) assert.equal(reach[m], 1)
        if (b === n - 1) assert.equal(reach[m], rows.length)
      }
    }
  }
})

test('summing unreachable targets and mixed-only targets recovers CAPE 10A costs and savings', () => {
  for (const n of sizes) {
    const {budgets, rows} = model.experiment(n)
    const {stats, compare} = lengths.experiment(n)
    const {full, mixedSum} = model.summary(n)
    for (const m of modes) {
      assert.deepEqual(budgets.map(d => d.added[m]), stats[m].histogram)
      assert.equal(full[m], stats[m].worst)
      assert.equal(budgets.reduce((sum, d) => sum + rows.length - d.reach[m], 0), stats[m].total)
    }
    // Each target contributes once per budget between the mixed cost
    // (inclusive) and the cheaper single-tool cost (exclusive).
    assert.equal(budgets.reduce((sum, d) => sum + d.groups.mixed, 0), compare.saved)
    assert.equal(mixedSum, compare.saved)
  }
})

test('excess budgets saturate and invalid sizes or budgets are rejected', () => {
  for (const n of sizes) assert.deepEqual(model.at(n, 1000), model.at(n, n - 1))
  for (const n of [1, 9, 5.5, '4', NaN]) assert.throws(() => model.experiment(n), RangeError)
  for (const b of [-1, 0.5, '1', null, undefined, NaN, Infinity]) {
    assert.throws(() => model.at(4, b), RangeError)
    assert.throws(() => model.group(target('ABCD'), b), RangeError)
  }
})

test('independent enumeration verifies every target, interface and budget', () => {
  let targets = 0, memberships = 0, budgets = 0
  for (const n of sizes) {
    const result = verify(model, n)
    assert.equal(result.n, n)
    assert.equal(result.targets, model.experiment(n).rows.length)
    assert.equal(result.budgets, n)
    assert.equal(result.memberships, result.targets * result.budgets * 3)
    targets += result.targets
    memberships += result.memberships
    budgets += result.budgets
  }
  assert.deepEqual({targets, memberships, budgets}, {targets: 46232, memberships: 1088634, budgets: 35})
})

test('the verifier rejects incorrect counts, and incorrect identities with unchanged counts', () => {
  function changed(edit) {
    const data = structuredClone(model.experiment(4))
    edit(data)
    return {...model, experiment: () => data, at: (_, b) => data.budgets[b]}
  }
  assert.throws(() => verify(changed(data => { data.budgets[1].added.move++ }), 4), /added/)
  assert.throws(() => verify(changed(data => { data.budgets[1].reach.move++ }), 4), /reach/)
  assert.throws(() => verify(changed(data => { data.budgets[1].groups.mixed++ }), 4), /groups/)
  assert.throws(() => verify({...model, group: () => 'out'}, 4), /group for/)
  const wrongTargets = changed(({rows}) => {
    const x = rows.find(r => r.target === 'BCDA')
    const y = rows.find(r => r.target === 'DBCA')
    for (const m of modes) [x[m], y[m]] = [y[m], x[m]]
  })
  assert.throws(() => verify(wrongTargets, 4), /membership for/)
})
