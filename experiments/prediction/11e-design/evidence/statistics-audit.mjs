// Independent reconstruction from the locked inputs and the recorded decisions.
// The execution verifier separately checks the controller and publication traces.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkFreeze} from './lock.mjs'

checkFreeze()
const load = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'))
const families = ['Reprint', 'Retouch', 'Recut']
const deadlines = [6, 9, 12]
const orders = [[0,1,2], [0,2,1], [1,0,2], [1,2,0], [2,0,1], [2,1,0]]
const arms = [0, 1, 2, 3]
const names = ['Original', 'Default', 'Preview', 'Recovery']
const presses = [1, 2, 4, 8]
const sum = values => values.reduce((a, b) => a + b, 0)
const wins = mask => presses.filter(bit => mask & bit).length
const points = (count, decisions) => 100 * count / (4 * decisions)

function panel(albums) {
  const rows = []
  for (const {id, family, offers, restore} of albums) {
    const routes = offers.map(({base, hint, masks}) => {
      const counts = masks.map(m => m.toString(2).replaceAll('0', '').length)
      return {base, hint, counts, mean: sum(counts) / 4}
    })
    for (const budget of deadlines) for (const order of orders) for (const arm of arms) {
      rows.push({id, family, routes, restore, budget, order, arm})
    }
  }
  return rows
}

// Directly evaluate the score in ticks. All fractional terms are binary fractions.
function predict({routes, restore, budget, order, arm}, rule) {
  let lowest = Infinity, choice
  for (let pos = 0; pos < 3; pos++) {
    const route = order[pos]
    const {base, hint, mean} = routes[route]
    let work = arm === 2 ? hint + rule.proof / 4 * (mean - hint) : hint
    if (arm === 3 && rule.cap) work = Math.min(work, restore)
    const discount = arm === 1 && route === 0 ? rule.credit : 0
    const overrun = Math.max(0, base + work - budget)
    const score = base + (rule.repair * work + rule.late * overrun + rule.primacy * pos - discount) / 4
    if (score < lowest) {
      lowest = score
      choice = pos
    }
  }
  return choice
}

function refit(rows, labels) {
  const grid = {
    repair: [4,3,5,2,6,1,0,8], late: [4,0,2,8,16], credit: [0,2,4,8,12],
    primacy: [0,1,2], proof: [4,3,2,1,0], cap: [true,false]
  }
  let rules = [{}]
  for (const [key, values] of Object.entries(grid)) {
    rules = rules.flatMap(rule => values.map(value => ({...rule, [key]: value})))
  }
  const losses = rules.map(rule => rows.reduce((errors, row, i) =>
    errors + Number(predict(row, rule) !== labels[i]), 0))
  const wrong = Math.min(...losses)
  const ties = losses.filter(x => x === wrong).length
  return {selected: rules[losses.indexOf(wrong)], count: rules.length, wrong, ties, decisions: rows.length}
}

function outcomesFor({routes, budget, restore, arm}) {
  return routes.map(({base, counts}) => {
    const available = budget - base
    if (arm === 3 && available >= restore) return 15
    return sum(presses.filter((_, p) => counts[p] <= available))
  })
}

function tally(group) {
  const total = fn => sum(group.map(fn))
  const count = fn => group.filter(fn).length
  const optimal = total(r => r.best)
  const delivery = total(r => wins(r.actual))
  return {
    n: group.length, optimal, delivery, gap: optimal - delivery,
    sure: count(r => r.actual === 15),
    possibleSure: count(r => r.best === 4),
    impossible: count(r => r.best === 0),
    badDefault: count(r => r.first < r.best),
    won: total(r => presses.filter(bit => (r.actual & bit) && !(r.original & bit)).length),
    lost: total(r => presses.filter(bit => (r.original & bit) && !(r.actual & bit)).length),
    wonSure: count(r => r.actual === 15 && r.original !== 15),
    lostSure: count(r => r.actual !== 15 && r.original === 15)
  }
}

function score(rows, {choices, outcomes}) {
  assert.equal(choices.length, rows.length)
  assert.equal(outcomes.length, rows.length)
  assert(choices.every(x => [0, 1, 2].includes(x)))
  const records = rows.map(({id, family, budget, arm, order}, i) => {
    const baseline = i - arm
    const masks = outcomes[i]
    // Reject any missing manual success on the same route and press.
    for (const [route, old] of outcomes[baseline].entries()) assert.equal(old & masks[route], old)
    return {
      id, family, budget, arm, best: Math.max(...masks.map(wins)), first: wins(masks[0]),
      actual: masks[order[choices[i]]], original: outcomes[baseline][order[choices[baseline]]]
    }
  })
  function byArm(group) {
    const totals = arms.map(arm => tally(group.filter(r => r.arm === arm)))
    const base = totals[0]
    for (const t of totals) {
      assert.equal(t.n, base.n)
      assert.equal(t.won - t.lost, t.delivery - base.delivery)
      assert.equal(t.wonSure - t.lostSure, t.sure - base.sure)
      assert.equal(t.won - t.lost, t.optimal - base.optimal + base.gap - t.gap)
    }
    return totals
  }
  const cells = []
  for (const family of families) for (const budget of deadlines) {
    const group = records.filter(r => r.family === family && r.budget === budget)
    byArm(group).forEach((t, arm) => cells.push({family, budget, arm, ...t}))
  }
  return {records, stats: {overall: byArm(records), cells}}
}

function recommend(totals) {
  let pick = 0
  for (const arm of arms) {
    const t = totals[arm], incumbent = totals[pick]
    if (t.delivery < totals[0].delivery) continue
    if (t.gap < incumbent.gap || (t.gap === incumbent.gap && t.delivery > incumbent.delivery)) pick = arm
  }
  return pick
}

function resample(records, selected) {
  // Collapse each complete block before drawing, preserving generator order.
  const paired = records.filter(r => r.arm === selected)
  const strata = families.map(family => {
    const byAlbum = new Map()
    for (const r of paired) {
      if (r.family !== family) continue
      const gain = wins(r.actual) - wins(r.original)
      byAlbum.set(r.id, (byAlbum.get(r.id) ?? 0) + gain)
    }
    assert.equal(byAlbum.size, 32)
    return [...byAlbum.values()]
  })
  let state = 11005n
  const changes = Array.from({length: 2000}, () => {
    let total = 0
    for (const group of strata) for (let draw = 0; draw < 32; draw++) {
      state = (1664525n * state + 1013904223n) % 4294967296n
      total += group[Number(state / 134217728n)]
    }
    return total
  }).sort((a,b) => a - b)
  return [49, 1949].map(i => points(changes[i], paired.length))
}

function compare(forecast, observed, selected, threshold, correct) {
  const actual = observed.stats.overall
  const base = actual[0], chosen = actual[selected]
  const deliveries = actual.map(t => t.delivery), gaps = actual.map(t => t.gap)
  const bestDelivery = deliveries.indexOf(Math.max(...deliveries))
  const bestGap = gaps.indexOf(Math.min(...gaps))
  const gain = points(chosen.won - chosen.lost, base.n)
  const reduction = points(base.gap - chosen.gap, base.n)
  const expected = forecast.overall[selected]
  const expectedGain = points(expected.won - expected.lost, base.n)
  const gainError = expectedGain - gain
  const regret = points(deliveries[bestDelivery] - chosen.delivery, base.n)
  const gapRegret = points(chosen.gap - gaps[bestGap], base.n)
  const interval = resample(observed.records, selected)
  const beatsMean = chosen.delivery * 3 > sum(deliveries.slice(1))
  // Preservation is a prerequisite checked for every record in score().
  const primary = threshold === 0 ? null : gain >= threshold && reduction > 0 &&
    chosen.sure >= base.sure && interval[0] > 0 && regret <= 1
  const numerical = Math.abs(gainError) <= 2
  const errors = observed.stats.cells.map((cell, i) =>
    points(forecast.cells[i].gap - cell.gap, cell.n))
  const mae = sum(errors.map(Math.abs)) / errors.length
  return {selected, bestDelivery, bestGap, gain, reduction, expectedGain, gainError,
    regret, gapRegret, interval, beatsMean, primary, numerical, correct, mae}
}

function checkComparison(reported, verified) {
  const close = (a, b, key) => assert(Number.isFinite(a) && Math.abs(a - b) < 1e-10,
    key + ' reported ' + a + ', recomputed ' + b)
  assert.deepEqual(Object.keys(reported).sort(), Object.keys(verified).sort())
  for (const [key, value] of Object.entries(verified)) {
    if (key === 'interval') {
      assert(Array.isArray(reported.interval))
      assert.equal(reported.interval.length, 2)
      value.forEach((bound, i) => close(reported.interval[i], bound, key))
    } else if (typeof value === 'number' && !Number.isInteger(value)) {
      close(reported[key], value, key)
    } else assert.equal(reported[key], value, key)
  }
}

const albums = load('albums.json')
// Both splits contain Original at all deadlines in every permutation. A repeated
// view therefore exists exactly when two albums share the same unordered offers.
const signature = a => JSON.stringify(a.offers.map(o => JSON.stringify([o.base, o.hint, o.masks])).sort())
const fitOffers = new Set(albums.filter(a => a.split === 'fit').map(signature))
assert(!albums.some(a => a.split === 'test' && fitOffers.has(signature(a))))
const train = panel(albums.filter(x => x.split === 'fit'))
const test = panel(albums.filter(x => x.split === 'test'))
assert.equal(train.length, 3456)
assert.equal(test.length, 6912)
assert.equal(new Set(albums.map(a => a.id)).size, 144)
const labels = load('calibration.json')
const calibration = score(train, {choices: labels, outcomes: train.map(outcomesFor)}).stats
const headroom = points(calibration.overall[0].gap, calibration.overall[0].n)
const threshold = Math.min(1, headroom / 4)
const model = refit(train, labels)
const choices = test.map(row => predict(row, model.selected))
const outcomes = test.map(outcomesFor)
const stats = score(test, {choices, outcomes}).stats
const selected = recommend(stats.overall)
assert.deepEqual(load('predictions.json'),
  {calibration, headroom, threshold, model, choices, outcomes, stats, selected})

const results = load('results.json')
assert.deepEqual(results.outcomes, outcomes)
const observed = score(test, results)
assert.deepEqual(results.stats, observed.stats)
const correct = choices.filter((choice, i) => choice === results.choices[i]).length
const verified = compare(stats, observed, selected, threshold, correct)
checkComparison(results.comparison, verified)
console.log('Independent statistics audit passed.', {
  rules: model.count, decisions: test.length, cells: stats.cells.length,
  recommendation: names[selected], ...verified
})
