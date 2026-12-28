import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {test} from 'node:test'
import {diagnose, plan, reports, signal, skies, split, summarize, workers} from './observatory.mjs'

// Compare the decisions themselves, before reducing them to scores and costs.
const cases = JSON.parse(execFileSync('python3', ['-B', 'policies.py'], {
  cwd: new URL('.', import.meta.url), encoding: 'utf8'
}))

function checkSchedules(planner) {
  let count = 0
  for (const family of ['paired', 'mixed']) for (const report of reports) {
    const groups = split(skies(family), sky => signal(sky, report))
    const expected = cases.filter(c => c.family === family && c.report === report)
    assert.deepEqual(groups, expected.map(c => c.skies))
    for (const [i, group] of groups.entries()) {
      for (const [k, rules] of expected[i].schedules.entries()) for (const worker of workers) {
        assert.deepEqual(planner(group, k, worker), rules[worker],
          `${family}/${report} group ${i}, ${worker} at k=${k}`)
        count++
      }
    }
  }
  assert.equal(count, 4810)
}

function checkDiagnostics(diagnostic) {
  let feasible = 0, infeasible = 0
  for (const {skies: group, diagnostics} of cases) {
    if (!diagnostics) continue
    for (const {k, cap, forced, tree} of diagnostics) {
      assert.deepEqual(diagnostic(group, k, cap, forced), tree,
        `complete field ${group[0].indexOf(1)}, k=${k}, cap=${cap}, forced=${forced}`)
      if (tree === null) infeasible++
      else feasible++
    }
  }
  assert.deepEqual([feasible, infeasible], [300, 12])
}

test('all 4,810 worker vectors and ordered follow-ups match the independent solver',
  () => checkSchedules(plan))

test('all 312 diagnostic cases match on scan targets, answers, stopping, costs and allocations',
  () => checkDiagnostics(diagnose))

test('equal scores, histograms and waste cannot conceal a changed tie or execution order', () => {
  const blind = cases.find(c => c.family === 'paired' && c.report === 'none')
  const expected = blind.schedules[4].optimal
  assert.deepEqual(expected, {x: [2, 2, 0, 0], order: [0, 0, 1, 1]})
  const opposite = {x: [0, 0, 2, 2], order: [2, 2, 3, 3]}
  const reordered = {x: expected.x, order: [0, 1, 0, 1]}
  for (const altered of [opposite, reordered]) {
    assert.deepEqual(summarize(blind.skies, altered.x), summarize(blind.skies, expected.x))
    const mutant = (group, k, worker) => group.length === 6 && k === 4 && worker === 'optimal'
      ? altered : plan(group, k, worker)
    assert.throws(() => checkSchedules(mutant), /paired\/none group 0, optimal at k=4/)
  }
})

test('a changed conditional leaf can preserve both diagnostic totals', () => {
  const c = cases.find(c => c.diagnostics && c.skies[0][0] === 1)
  const altered = diagnose(c.skies, 4, 2)
  const stop = altered.children.find(child => child.need === 2)
  const group = c.skies.filter(sky => sky[altered.i] === 3)
  assert.deepEqual(stop.x, [0, 2, 1, 0])
  const before = summarize(group, stop.x)
  stop.x = [0, 2, 0, 1]
  assert.deepEqual(summarize(group, stop.x), before)
  const mutant = (g, k, cap, forced) => g === c.skies && k === 4 && cap === 2 && !forced
    ? altered : diagnose(g, k, cap, forced)
  assert.throws(() => checkDiagnostics(mutant), /complete field 0, k=4, cap=2, forced=false/)
})
