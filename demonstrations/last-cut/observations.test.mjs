// Post-run comparisons use only the recorded results. Each search row is one stock and ordered brief.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const { cases, search, prices } = JSON.parse(readFileSync(new URL('results.json', import.meta.url)))
const [greedy, heuristic, bounded, exhaustive] = [0, 1, 2, 3]
const solved = (planner, budget) => new Set(search.filter(({ visits }) => {
  const [hit] = visits[planner]
  return hit !== null && hit <= budget
}))

test('the 198 timing-sensitive starts lose a choice within a strict subset of the general menu', () => {
  let full = 0, twoToOne = 0, oneToOne = 0
  const named = []
  for (const { L, b, first } of cases) {
    const size = Math.floor((L - 2 - b) / 2)
    for (const { union, joint, ends } of first) {
      assert.equal(union.length === size, joint === size)
      if (joint === size) full++
      else if (union.length === 2) {
        assert.ok(size > 2)
        assert.equal(joint, 1)
        twoToOne++
      } else {
        assert.deepEqual([union.length, joint], [1, 1])
        oneToOne++
      }
      if (L === 12 && b === 2) {
        const count = menu => [2, 4].filter(j => menu.includes(j)).length
        named.push([count(union), Math.max(...ends.map(e => count(e.menu)))])
      }
    }
  }
  assert.deepEqual([full, twoToOne, oneToOne], [143, 198, 127])
  // Restricting the promise to the two exhibitions makes both balanced starts counterexamples.
  assert.equal(named.filter(([early, late]) => early === 2 && late === 2).length, 4)
  assert.equal(named.filter(([early, late]) => !early && !late).length, 5)
  assert.deepEqual(named.flatMap(([early, late], x) => early === 2 && late === 1 ? [x] : []), [4, 6])
})

test('a planner with fewer successes can still add orders to the combined coverage', () => {
  // A union assumes a free, perfect choice of planner for each brief.
  const g = solved(greedy, 5), h = solved(heuristic, 5)
  const overlap = [...g].filter(r => h.has(r)).length
  assert.deepEqual([g.size, h.size, overlap], [239, 151, 140])
  assert.deepEqual([g.size - overlap, h.size - overlap, new Set([...g, ...h]).size], [99, 11, 250])
  const combined = new Set([...solved(bounded, 8), ...solved(heuristic, 8)])
  assert.equal(combined.size, 258)
  assert.deepEqual(combined, solved(exhaustive, 31))
})

test('the last successful visit and the longest failed search can differ', () => {
  const saturation = [greedy, heuristic, bounded, exhaustive].map(planner => {
    const visits = search.map(row => row.visits[planner])
    const hits = visits.filter(([hit]) => hit !== null)
    const failures = visits.filter(([hit]) => hit === null)
    return [hits.length, Math.max(...hits.map(([hit]) => hit)), Math.max(...failures.map(([, n]) => n))]
  })
  assert.deepEqual(saturation, [[239, 5, 4], [151, 5, 4], [257, 8, 9], [258, 12, 7]])
  const byBounded = solved(bounded, 31)
  const extra = [...solved(exhaustive, 31)].filter(r => !byBounded.has(r))
  assert.deepEqual(extra.map(r => [r.stock, r.order]), [[[3, 5], [1, 1, 3, 3]]])
  assert.deepEqual(extra[0].visits.map(([hit]) => hit), [null, 5, null, 12])
})

test('on 3 + 5 m the same eight misses after five visits have three different explanations', () => {
  const feasible = [...solved(exhaustive, 31)].filter(({ stock }) => stock[0] === 3 && stock[1] === 5)
  assert.equal(feasible.length, 51)
  const greedyAtFive = solved(greedy, 5)
  const expectedMisses = feasible.filter(row => !greedyAtFive.has(row))
  assert.equal(expectedMisses.length, 8)
  for (const [planner, delayed, excluded] of [[greedy, 0, 8], [bounded, 7, 1], [exhaustive, 8, 0]]) {
    const delivered = solved(planner, 5)
    const misses = feasible.filter(row => !delivered.has(row))
    assert.deepEqual(misses, expectedMisses)
    assert.equal(misses.filter(row => row.visits[planner][0] > 5).length, delayed)
    assert.equal(misses.filter(row => row.visits[planner][0] === null).length, excluded)
  }
})

test('closing the cutter always removes deferred choice, even in 25 cases with no settled savings', () => {
  const key = ({ s, t, p }) => [s, t, p].join()
  const closed = new Map(prices.filter(r => r.cap === 0).map(r => [key(r), r]))
  assert.equal(closed.size, 64)
  let deferral = 0, closure = 0, ties = 0, unchanged = 0
  for (const row of prices.filter(r => r.cap === 1)) {
    const { s, t, p, thresholds: [known, staged, open] } = row
    const fixed = closed.get(key(row))
    const carry = 3 + 2*s + 2*t, prepare = 3 + p + Math.min(s + 3*t, 4*t)
    assert.deepEqual(fixed.thresholds, [prepare, prepare, null])
    assert.equal(open - staged, Math.max(0, carry - prepare))
    assert.equal(prepare - known, Math.max(0, prepare - carry))
    if (open > staged) deferral++
    else if (prepare > known) closure++
    else ties++
    assert.deepEqual(row.single, [Math.min(carry,prepare), Math.min(carry,prepare)])
    assert.deepEqual(fixed.single, [prepare, prepare])
    if (row.single.every((value, i) => value === fixed.single[i])) unchanged++
  }
  assert.deepEqual([deferral, closure, ties, unchanged], [18, 39, 7, 25])
})
