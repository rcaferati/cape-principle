import test from 'node:test'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import {
  extract, moves, endings, goals, finishCost, afterFirst, atelier, agents,
  orders, testStocks, trial, pricing, routeCosts
} from './silk.mjs'

const record = JSON.parse(readFileSync(new URL('results.json', import.meta.url)))
const sum = xs => xs.reduce((a, b) => a + b, 0)
const unique = xs => [...new Set(xs)].sort((a, b) => a - b)
const affordable = (cost, limit) => cost !== null && cost <= limit

test('Taking a whole piece, an end or the interior costs zero, one or two cuts', () => {
  const stock = Object.freeze([2, 8])
  assert.deepEqual(extract(stock, 0, 0, 2), {stock: [8], cuts: 0})
  for (const x of [0, 6]) assert.deepEqual(extract(stock, 1, x, 2), {stock: [2, 6], cuts: 1})
  assert.deepEqual(extract(stock, 1, 3, 2), {stock: [2, 3, 3], cuts: 2})
  for (const args of [[0, 0, 3], [1, 7, 2], [-1, 0, 2], [2, 0, 2],
    [1, -1, 2], [1, 0, 0], [1, 0, 1.5], [1, 0.5, 2], [0.5, 0, 2]]) {
    assert.throws(() => extract(stock, ...args), /No such interval/)
  }
  assert.deepEqual(moves([4, 4], 6), [])
  assert.equal(moves([4, 4], 2).length, 6)
  assert.equal(endings([4, 4], 2).length, 2)
})

test('All positions conserve material and separations, including mirrored extractions', () => {
  assert.equal(record.cases.length, 36)
  let starts = 0
  for (const c of record.cases) {
    const {L, b, first} = c
    assert.deepEqual(atelier(L, b), c)
    assert.equal(first.length, L - 1)
    const N = L - 2 - b
    for (const [x, row] of first.entries()) {
      starts++
      assert.deepEqual(row, first[L - 2 - x])
      const day1 = extract([L], 0, x, 2)
      assert.equal(sum(day1.stock), L - 2)
      assert.equal(day1.cuts, day1.stock.length)
      assert.deepEqual(day1.stock, row.stock)
      const choices = moves(day1.stock, b)
      assert.equal(choices.length, sum(day1.stock.map(n => Math.max(0, n - b + 1))))
      const byStock = new Map(row.ends.map(e => [e.stock.join(), e.menu]))
      assert.equal(byStock.size, row.ends.length)
      assert.deepEqual(new Set(choices.map(m => m.stock.join())), new Set(byStock.keys()))
      for (const day2 of choices) {
        const {stock, i, x: offset} = day2
        const reflection = extract(day1.stock, i, day1.stock[i] - b - offset, b)
        assert.deepEqual(reflection, {stock, cuts: day2.cuts})
        assert.ok(stock.every(n => Number.isInteger(n) && n > 0))
        assert.equal(sum(stock), N)
        const spent = day1.cuts + day2.cuts
        assert.equal(spent, 1 + stock.length)
        const expected = stock.length === 1 ? goals(N) : stock.length === 2 ? [stock[0]] : []
        assert.deepEqual(byStock.get(stock.join()), expected)
        for (const j of goals(N)) {
          const cost = spent + finishCost(stock, j)
          assert.equal(cost, expected.includes(j) ? 3 : Infinity)
          for (let limit = 0; limit <= 4; limit++) {
            assert.equal(cost <= limit, limit >= 3 && expected.includes(j))
          }
        }
      }
    }
  }
  assert.equal(starts, 468)
})

test('An intact final strip is necessary and sufficient to keep every general pair open', () => {
  let preserving = 0
  for (const {L, b, first, coverage} of record.cases) {
    const size = Math.floor((L - 2 - b) / 2)
    assert.deepEqual(coverage, [size, size, size])
    for (const [x, row] of first.entries()) {
      assert.deepEqual(row.union, unique(row.ends.flatMap(e => e.menu)))
      assert.equal(row.joint, Math.max(...row.ends.map(e => e.menu.length)))
      assert.ok(row.joint <= row.union.length && row.union.length <= size)
      // All general menus here have at least two pairs. To retain both, one
      // may remove the second banner from an end or hand off a whole strip.
      const intactPossible = [0, b, L - 2 - b, L - 2].includes(x)
      assert.equal(row.joint === size, intactPossible)
      if (intactPossible) preserving++
    }
  }
  // Post-run count. The two interior offsets coincide at L=10 and b=4.
  assert.equal(preserving, 4 * 36 - 1)
})

test('A different second cut per goal cannot certify the common commitment', () => {
  const current = Object.freeze([4, 6])
  const balanced = afterFirst(current, 2, [2, 4])
  assert.deepEqual(balanced.union, [2, 4])
  assert.equal(balanced.joint, 1)
  assert.deepEqual(balanced.ends.filter(e => e.menu.length), [
    {stock: [2, 6], menu: [2]}, {stock: [4, 4], menu: [4]}
  ])
  for (const initial of [[2, 8], [10]]) {
    const replay = afterFirst(initial, 2, [2, 4])
    assert.equal(replay.joint, 2)
    assert.deepEqual(replay.ends.filter(e => e.menu.length === 2), [{stock: [8], menu: [2, 4]}])
  }
  // A counterfactual branch cannot change the physical pieces already held.
  assert.equal(finishCost([4, 4], 2), Infinity)
  assert.equal(finishCost([2, 6], 4), Infinity)
  assert.equal(finishCost([8], 2), 1)
})

// A subset summing to the first piece is a complete certificate on two
// strips, since the orders exhaust all eight metres.
function canPack(stock, order) {
  let sums = [0]
  for (const n of order) sums = sums.concat(sums.map(t => t + n))
  return sums.includes(stock[0])
}

test('More search can recover a missed plan but cannot change which orders fit', () => {
  const rows = testStocks.flatMap(s => [2, 3, 4].flatMap(k => orders(8, k).map(o => trial(s, o))))
  assert.deepEqual(rows, record.search)
  assert.equal(new Set(rows.map(r => r.stock.join() + '/' + r.order.join())).size, 315)
  const possible = rows.filter(({stock, order}) => canPack(stock, order))
  assert.equal(possible.length, 258)
  assert.deepEqual(agents, ['Greedy', 'Heuristic', 'Bounded', 'Exhaustive'])
  for (const {stock, order, visits} of rows) {
    assert.equal(sum(order), 8)
    assert.ok(order.every(n => n > 0))
    const fits = canPack(stock, order)
    for (const [hit, nodes] of visits) {
      assert.ok(nodes >= 1 && nodes <= 2 ** (order.length + 1) - 1)
      if (hit !== null) {
        assert.ok(fits)
        assert.equal(hit, nodes)
        assert.ok(hit >= order.length + 1)
      }
    }
    assert.equal(visits[3][0] !== null, fits)
  }
  for (const agent of agents.keys()) {
    let before = 0
    for (let limit = 0; limit <= 31; limit++) {
      const hits = rows.filter(r => affordable(r.visits[agent][0], limit))
      assert.ok(hits.length >= before && hits.length <= possible.length)
      if (limit < 3) assert.equal(hits.length, 0)
      if (limit >= 5) assert.equal(hits.filter(r => r.stock.length === 1).length, 63)
      before = hits.length
    }
  }
})

test('A physical impossibility, a search cutoff and a failed strategy have different witnesses', () => {
  const {visits} = trial([3, 5], [1, 1, 3, 3])
  assert.equal(visits[0][0], null)
  assert.equal(visits[1][0], 5)
  assert.equal(visits[2][0], null)
  const n = visits[3][0]
  assert.ok(n > 5)
  assert.equal(affordable(n, n - 1), false)
  assert.equal(affordable(n, n), true)
  assert.ok(trial([4, 4], [2, 6]).visits.every(([v]) => v === null))
})

test('Every quoted price pays the actual handoffs and the requested branch only', () => {
  assert.equal(record.prices.length, 128)
  for (const row of record.prices) {
    const {s, t, p, cap} = row
    assert.deepEqual(pricing(s, t, p, cap), row)
    for (const {stock, paths} of routeCosts(s, t, p, cap)) {
      for (const path of paths) {
        const overnight = stock.concat(path.stock)
        const fees = overnight.length * t + overnight.filter(v => v > 6).length * s
        for (const [i, j] of [4, 2].entries()) {
          const intact = path.stock.length === 1
          const ready = path.stock.join() === [j, 8 - j].join()
          const expected = ready ? 3 + fees + p : intact && cap ? 3 + fees : Infinity
          assert.equal(path.costs[i], expected)
        }
      }
    }
  }
})

test('Closed-form frontiers predict the exact deadline at all prices and both final caps', () => {
  for (const {s, t, p, cap, single, thresholds} of record.prices) {
    // Ready overnight: keep 10 then split, or carry 4+6 then split.
    const ready = 3 + p + Math.min(s + 3*t, 4*t)
    // Continuity requires at least one long piece on each of the two nights.
    const open = cap ? 3 + 2*s + 2*t : Infinity
    const cheapest = Math.min(ready, open)
    assert.deepEqual(single, [cheapest, cheapest])
    assert.deepEqual(thresholds, [cheapest, cheapest, cap ? open : null])
    for (let deadline = 0; deadline <= 24; deadline++) {
      const [known, staged, deferred] = thresholds.map(v => affordable(v, deadline))
      assert.equal(known, staged)
      assert.equal(known, deadline >= ready || deadline >= open)
      assert.equal(deferred, deadline >= open)
      if (deferred) assert.ok(known)
    }
  }
})
