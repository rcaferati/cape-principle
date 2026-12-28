// Post-run deductions from the recorded traces. None changes the frozen forecast.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'

const {maps, jobs} = JSON.parse(readFileSync(new URL('results.json', import.meta.url)))
const world = job => maps.find(m => job.id === m.id + '-F' || job.id === m.id + '-T')
const ferry = job => job.id.endsWith('-F')
const run = (job, rule) => job.runs.find(r => r.rule === rule)
const sum = values => values.reduce((a, b) => a + b, 0)

test('checking each surviving path again reverses the full-queue winner at b = 1', () => {
  let instances = 0, distinct = 0, base = 0
  for (const job of jobs) {
    const {steps} = world(job)
    const {stop, costs} = run(job, 'enough')
    const seen = new Set()
    for (const state of steps.slice(job.first - 1, stop)) {
      if (ferry(job) && state.time <= 15) continue
      instances += state.open.length
      for (const [path] of state.open) seen.add(path)
    }
    assert.equal(seen.size, costs[1])
    distinct += seen.size
    base += costs[0] + costs[2]
  }
  const exhaustive = sum(jobs.map(j => run(j, 'all').costs[3][1]))
  assert.deepEqual([instances, distinct, instances - distinct], [39, 26, 13])
  assert.deepEqual([base + distinct, exhaustive, base + instances], [123, 128, 136])
})

test('the break-even price is 22/7 for a ferry and 9/19 for a fastest journey', () => {
  for (const [isFerry, base, checks, full, numerator] of [
    [true, 41, 7, 63, 22],
    [false, 56, 19, 65, 9]
  ]) {
    const group = jobs.filter(j => ferry(j) === isFerry)
    assert.equal(group.length, 8)
    for (const b of [0, 1, 2, 3]) {
      assert.equal(sum(group.map(j => run(j, 'enough').costs[3][b])), base + checks * b)
      assert.equal(sum(group.map(j => run(j, 'all').costs[3][b])), full)
    }
    assert.equal(full - base, numerator) // b* = (full - base) / checks
  }
})

// All completions under both rules are verified. For each permutation the first
// job that cannot fit under at least one rule determines the outcome. Group by
// the set of passengers both served, then choose this first blocking passenger.
function byPrefix(costs, budget, factorial) {
  const counts = [0, 0, 0] // sufficient wins, tie, exhaustive wins
  const n = costs.length
  for (let mask = 0; mask < 1 << n; mask++) {
    let s = budget, a = budget, k = 0
    for (let i = 0; i < n; i++) if (mask & (1 << i)) {
      s -= costs[i][0]
      a -= costs[i][1]
      k++
    }
    if (s < 0 || a < 0) continue
    if (k === n) return [0, factorial[n], 0]
    const ways = factorial[k] * factorial[n - k - 1]
    for (let i = 0; i < n; i++) if (!(mask & (1 << i))) {
      const fitsS = costs[i][0] <= s, fitsA = costs[i][1] <= a
      if (!fitsS || !fitsA) counts[fitsS ? 0 : fitsA ? 2 : 1] += ways
    }
  }
  return counts
}

// Independent reverse count. If neither can finish the entire list, removing
// its last job leaves both scores unchanged. Sum over all possible last jobs
// until at least one rule can finish the remaining list in every order.
function byLastJob(costs, budget, factorial) {
  const memo = new Map()
  function count(mask, k, s, a) {
    if (memo.has(mask)) return memo.get(mask)
    const counts = [0, 0, 0]
    if (s <= budget || a <= budget) {
      counts[s > budget ? 2 : a > budget ? 0 : 1] = factorial[k]
    } else {
      for (let i = 0; i < costs.length; i++) if (mask & (1 << i)) {
        const sub = count(mask ^ (1 << i), k - 1, s - costs[i][0], a - costs[i][1])
        for (let j = 0; j < 3; j++) counts[j] += sub[j]
      }
    }
    memo.set(mask, counts)
    return counts
  }
  return count((1 << costs.length) - 1, costs.length,
    sum(costs.map(c => c[0])), sum(costs.map(c => c[1])))
}

test('two exact counts agree over every labelled queue at B = 60 and b = 1', () => {
  assert.equal(new Set(jobs.map(j => j.id)).size, 16)
  const factorial = [1]
  const costs = jobs.map((job, i) => {
    factorial.push(factorial[i] * (i + 1))
    return ['enough', 'all'].map(rule => {
      const r = run(job, rule)
      assert.equal(r.verdict, 'verified')
      return r.costs[3][1]
    })
  })
  assert.ok(Number.isSafeInteger(factorial[jobs.length]))
  const tally = byPrefix(costs, 60, factorial)
  assert.deepEqual(tally, byLastJob(costs, 60, factorial))
  assert.deepEqual(tally, [8_561_123_020_800, 8_218_099_814_400, 4_143_567_052_800])
  assert.equal(sum(tally), factorial[16])
})

test('a brief-dependent rule verifies all 16 in 107 units and 10 in 60 at every price', () => {
  const bills = jobs.map(job => {
    const {steps, best, edges} = world(job)
    // Decide using only evidence at the boundary. Consult truth only afterwards.
    const stop = steps.find(s => !s.open.length || (ferry(job) && s.route && s.time <= 15))
    const none = ferry(job) && stop.time > 15
    const legs = none ? 0 : stop.route.length - 1
    if (none) {
      assert.equal(stop.open.length, 0)
      assert.ok(best > 15)
    } else {
      let minutes = 0
      for (let i = 0; i < legs; i++) {
        const leg = edges.find(e => e.startsWith(stop.route.slice(i, i + 2)))
        minutes += Number(leg.slice(2))
      }
      assert.equal(minutes, stop.time)
      assert.ok(ferry(job) ? minutes <= 15 : !stop.open.length && minutes === best)
    }
    const checks = ferry(job) && !none ? 0 : stop.open.length
    assert.equal(checks, 0)
    return [stop.work, checks, legs]
  })
  for (const b of [0, 1, 2, 3]) {
    let total = 0
    const finish = bills.map(([edges, checks, legs]) => total += edges + b * checks + legs)
    assert.deepEqual([finish.length, total], [16, 107])
    assert.deepEqual(finish.slice(9, 11), [57, 61])
    assert.equal(finish.filter(t => t <= 60).length, 10)
  }
})
