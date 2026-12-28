// Independent reconstruction from DESIGN.md, the field book and position labels.
import assert from 'node:assert/strict'

const orders = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA']
const columns = ['site', 'order', 'position', 'chosen', 'maskA', 'maskB', 'maskC',
  'v', 's', 'g', 'safe', 'repeatedView']

function units({ family, goal: [x, y] }, pace) {
  switch (family) {
    case 0: return Math.ceil(x / pace) + Math.ceil(y / pace)
    case 1: return Math.ceil(x / pace)
    case 2: return Math.ceil(Math.min(x, 24 - x) / pace)
    case 3: {
      let ticks = 0
      while (pace ** ticks < x) ticks++
      return ticks
    }
  }
}

function offersFor(brief, design, slack) {
  const ledger = brief.gear.map(({ fit, load, pace }) => fit + load + units(brief, pace) + 1)
  const budget = Math.min(...ledger) + slack
  const offers = brief.gear.map(({ fit, load, pace, delay }) => {
    const setup = design === 1 ? Math.ceil(fit / 2) + Math.ceil(load / 2)
      : fit + load + [0, 0, 1, 2][design]
    const work = 1 + Math.ceil(units(brief, pace) / (design === 2 ? 2 : 1))
    return [setup, work, design === 3 ? Math.ceil(delay / 3) : delay]
  })
  // Successful weathers form a prefix. Weather j succeeds iff j * delay <= 3 * margin.
  const q = offers.map(([setup, work, delay]) => {
    const margin = budget - setup - work
    if (margin < 0) return 0
    return delay === 0 ? 4 : Math.min(4, 1 + Math.floor(3 * margin / delay))
  })
  const masks = q.map(count => 2 ** count - 1)
  const v = Math.max(...q)
  return orders.map(order => {
    const ids = Array.from(order, letter => 'ABC'.indexOf(letter))
    const shown = ids.map(id => offers[id])
    return {
      site: brief.site, order, budget, shown, masks, v,
      view: JSON.stringify([budget, shown]), successes: ids.map(id => q[id]),
    }
  })
}

function population(sites) {
  assert.equal(sites.length, 96)
  const training = [], reserved = []
  for (const family of [0, 1, 2, 3]) {
    const briefs = sites.slice(24 * family, 24 * (family + 1))
    for (const [index, brief] of briefs.entries()) {
      assert.equal(brief.family, family)
      assert.equal(brief.site, index + 1)
      assert.equal(brief.gear.length, 3)
      for (const { pace } of brief.gear) assert.ok(Number.isInteger(pace) && pace >= (family === 3 ? 2 : 1))
    }
    for (const design of [0, 1, 2, 3]) {
      for (const slack of [0, 2, 5]) {
        const cases = briefs.flatMap(brief => offersFor(brief, design, slack))
        if (family < 2 && design < 2) training.push(...cases)
        else {
          const group = family < 2 ? 'interface' : design < 2 ? 'task' : 'both'
          reserved.push({ family, design, slack, group, cases })
        }
      }
    }
  }
  return { training, reserved }
}

function choose({ budget, shown }, [a, b, c, p]) {
  const costs = shown.map(([setup, work, delay], i) =>
    a * setup + 4 * work + b * delay + c * Math.max(0, setup + work + delay - budget) + p * i)
  return costs.indexOf(Math.min(...costs))
}

function fit(training, labels) {
  // Decode a mixed-radix index to enumerate parameters in the locked tie order.
  const trials = Array.from({ length: 7 * 7 * 4 * 4 }, (_, i) => {
    const params = [1 + Math.floor(i / 112), Math.floor(i / 16) % 7,
      [0, 2, 6, 14][Math.floor(i / 4) % 4], [0, 1, 3, 6][i % 4]]
    const wrong = training.reduce((n, row, j) => n + Number(choose(row, params) !== labels[j]), 0)
    return { params, wrong }
  })
  const minimum = Math.min(...trials.map(t => t.wrong))
  const best = trials.filter(t => t.wrong === minimum)
  const calibrationGap = training.reduce((n, row, j) => n + row.v - row.successes[labels[j]], 0)
  return { ...best[0], number: trials.length, ties: best.length, calibrationGap, denominator: 4 * training.length }
}

function emptyGroup() {
  return { correct: 0, firstCorrect: 0, v: 0, s: 0, g: 0, safe: 0,
    modelError: 0, baseError: 0, individualError: 0, advantage: 0 }
}

function bootstrapPrimary(primary, calibrationGap) {
  let x = 11042026n
  function drawSite() {
    x = (1664525n * x + 1013904223n) % (2n ** 32n)
    return Number((24n * x) >> 32n)
  }
  return Array.from({ length: 2000 }, () => {
    let advantage = 0
    for (const family of [2, 3]) {
      const sample = Array.from({ length: 24 }, drawSite)
      for (const condition of primary[family]) {
        let actual = 0, predicted = 0
        for (const index of sample) {
          for (const pair of condition[index]) {
            actual += pair.actual
            predicted += pair.predicted
          }
        }
        advantage += Math.abs(calibrationGap - 12 * actual) - 12 * Math.abs(actual - predicted)
      }
    }
    return advantage
  })
}

export function auditStatistics(sites, labels, forecast, positions) {
  assert.equal(labels.length, 1728)
  assert.equal(positions.length, 5184)
  for (const value of [...labels, ...positions]) assert.ok([0, 1, 2].includes(value))
  const { training, reserved } = population(sites)
  const fitted = fit(training, labels)
  const views = new Set(training.map(row => row.view))
  const { conditions, ...header } = forecast
  assert.deepEqual(header, { fitted, columns })
  assert.equal(conditions.length, reserved.length)
  const groups = { task: emptyGroup(), interface: emptyGroup(), both: emptyGroup() }
  const primary = { 2: [], 3: [] }
  let offset = 0
  for (const [index, { cases, ...key }] of reserved.entries()) {
    const { rows, total, ...identity } = conditions[index]
    assert.deepEqual(identity, key)
    assert.equal(rows.length, cases.length)
    const predicted = { v: 0, s: 0, g: 0, safe: 0, repeats: 0, choices: [0, 0, 0] }
    const panel = groups[key.group]
    const pairs = Array.from({ length: 24 }, () => [])
    let actualGap = 0
    for (const [j, row] of cases.entries()) {
      const { site, order, masks, successes, v } = row
      const guess = choose(row, fitted.params)
      const chosen = order[guess]
      const s = successes[guess], g = v - s, safe = Number(s === 4)
      const repeat = Number(views.has(row.view))
      assert.deepEqual(rows[j], [site, order, guess, chosen, ...masks, v, s, g, safe, repeat],
        `Forecast mismatch at condition ${index}, site ${site}, order ${order}`)
      predicted.v += v
      predicted.s += s
      predicted.g += g
      predicted.safe += safe
      predicted.repeats += repeat
      predicted.choices['ABC'.indexOf(chosen)]++

      const observed = positions[offset++]
      const delivered = successes[observed], gap = v - delivered
      panel.correct += Number(observed === guess)
      panel.firstCorrect += Number(observed === 0)
      panel.v += v
      panel.s += delivered
      panel.g += gap
      panel.safe += Number(delivered === 4)
      panel.individualError += Math.abs(g - gap)
      actualGap += gap
      pairs[site - 1].push({ actual: gap, predicted: g })
    }
    assert.deepEqual(total, predicted)
    // Calibration has twelve times as many choices as one condition.
    panel.modelError += 12 * Math.abs(predicted.g - actualGap)
    panel.baseError += Math.abs(fitted.calibrationGap - 12 * actualGap)
    panel.advantage = panel.baseError - panel.modelError
    if (key.group === 'both') primary[key.family].push(pairs)
  }
  assert.equal(offset, positions.length)
  return { groups, bootstrap: bootstrapPrimary(primary, fitted.calibrationGap) }
}
