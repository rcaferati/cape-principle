import assert from 'node:assert/strict'
import test from 'node:test'
import { checkLock } from './lock.mjs'
import { verify } from './verify.mjs'

checkLock()
const { default: model } = await import('./model.js')
const clean = model.sweep()

function reject(index, edit, message) {
  const copy = clean.slice()
  copy[index] = structuredClone(copy[index])
  edit(copy[index])
  assert.throws(() => verify(copy), message)
}

function alterStep(index, action, alter) {
  reject(index, panel => {
    const trace = panel.traces.find(t => t.sprint.steps.some(s => s.action === action))
    assert(trace, 'No ' + action + ' in test panel')
    const steps = trace.sprint.steps
    const at = steps.findIndex(s => s.action === action)
    alter(steps[at], trace.sprint, steps, at)
  }, /job \d+ history/)
}

test('all histories and charged prefixes are independently accounted for', () => {
  const checked = verify(clean)
  const jobs = 2 * 3 * 3 * 3 * 6 * 2 * 3 * 2
  const calls = clean.flatMap(p => p.traces)
    .reduce((n, t) => n + t.sprint.steps.length + t.continuation.steps.length + t.oracle.steps.length, 0)
  assert.deepEqual(checked, { panels: 6, jobs, traces: 3 * jobs, calls })
})

test('dropping, duplicating or mislabeling a price, history or row invalidates the run', () => {
  assert.throws(() => verify(clean.slice(1)), /six price panels/)
  assert.throws(() => verify([clean[1], ...clean.slice(1)]), /book price 2 settings/)
  reject(0, p => p.rows.pop(), /price 2 rows/)
  reject(0, p => p.traces.pop(), /price 2 histories/)
  reject(0, p => { p.traces[0] = p.traces[1] }, /job 0 history/)
  reject(0, p => { p.traces[0].job.target = 1 }, /job 0 history/)
})

test('an extra observation, invisible inspection, altered forecast or offer score fails', () => {
  reject(0, p => { p.traces[0].sprint.pre.shift = 0 }, /job 0 history/)
  reject(0, p => { p.traces[0].continuation.pre.bindings.push([0, 0]) }, /job 0 history/)
  reject(0, p => { p.traces[0].oracle.pre.bindings = [] }, /job 0 history/)
  reject(0, p => { p.traces[0].sprint.pre.preview = null }, /job 0 history/)
  reject(0, p => { p.traces[0].sprint.decision.scores[0]++ }, /job 0 history/)
  reject(0, p => { p.traces[0].oracle.cost.inspections = 0 }, /job 0 history/)
})

test('an incorrect clock tie decision fails with a coordinated row edit', () => {
  reject(3, p => {
    const index = p.traces.findIndex(({ sprint: { decision: d } }) =>
      d.scores.filter(n => n === Math.max(...d.scores)).length > 1)
    assert(index >= 0, 'Missing priority tie witness')
    const s = p.traces[index].sprint
    const other = s.decision.scores.lastIndexOf(Math.max(...s.decision.scores))
    const route = s.pre.order[other]
    assert.notEqual(s.decision.route, route)
    s.decision.route = p.rows[index][0] = route
  }, /clock price 2 job \d+ history/)
})

test('one altered swap or linked-dial turn is caught even when the end product is exact', () => {
  alterStep(0, 'swap', s => { s.product = s.product.split('').reverse().join('') })
  alterStep(3, 'turn', s => { s.product = (s.product[0] === '0' ? '1' : '0') + s.product.slice(1) })
})

test('the two-step private conversion and the single-call conversion have distinct contracts', () => {
  alterStep(0, 'flatten', s => { s.format = 'plain' })
  alterStep(0, 'reseal', s => { s.format = 'unsealed' })
  alterStep(1, 'convert', s => { s.action = 'reseal' })
  alterStep(1, 'convert', s => { s.format = 'extended' })
})

test('zero extra calls still requires conversion in settlement or the final repair', () => {
  for (const expected of ['settle', 'swap']) {
    reject(2, p => {
      const draft = p.traces.filter(t => !t.job.extended && t.sprint.decision.route === 'X')
        .flatMap(t => t.sprint.steps).find(s => s.action === expected && s.format === 'plain')
      assert(draft, 'No integrated conversion in ' + expected)
      draft.format = 'extended'
    }, /book price 0 job \d+ history/)
  }
})

test('a stale write cannot change a page, skip audit or retry at an unverified address', () => {
  alterStep(0, 'reject', s => { s.publicPage[s.detail] = 'bad write' })
  alterStep(0, 'reject', (s, policy, steps, i) => { steps.splice(i + 1, 1); policy.cost.calls-- })
  alterStep(2, 'reject', (s, policy, steps, i) => { steps[i + 1].detail = s.detail })
  reject(2, p => {
    const retry = p.traces.find(t => t.sprint.success && t.sprint.steps.some(s => s.action === 'reject'))
    assert(retry, 'No funded stale retry')
    const steps = retry.sprint.steps
    steps.find(s => s.action === 'publish').detail = steps.find(s => s.action === 'reject').detail
  }, /job \d+ history/)
})

test('a funding violation or altered stopping reason is detected on a failed job', () => {
  reject(0, p => {
    const t = p.traces.find(t => !t.sprint.success && t.sprint.steps.length === 6)
    assert(t, 'No one-call remainder')
    const history = t.sprint
    history.steps.push({ ...history.steps.at(-1), action: 'publish', calls: 7 })
    history.cost.calls = 7
  }, /job \d+ history/)
  reject(0, p => {
    const i = p.traces.findIndex(t => t.sprint.reason === 'retry')
    assert(i >= 0, 'No unfunded retry')
    p.traces[i].sprint.reason = p.rows[i][4] = 'submit'
  }, /job \d+ history/)
})

test('the correct total cannot hide a broken seal, neighbor change or unfunded verification', () => {
  alterStep(0, 'stage', s => { s.seal = 'broken' })
  alterStep(0, 'publish', s => { s.publicPage[(s.detail + 1) % 3] = 'altered' })
  alterStep(0, 'audit', s => { s.calls-- })
  alterStep(0, 'publish', (s, policy) => { policy.cost.calls-- })
})

test('each forecast field and each weighted total is checked against the trace reconstruction', () => {
  for (let i = 0; i < clean[0].rows[0].length; i++) {
    reject(0, p => { p.rows[0][i] = 'wrong' }, /job 0 row/)
  }
  for (const key of Object.keys(clean[0].totals)) {
    if (key !== 'stops') reject(0, p => { p.totals[key]++ }, /book price 2 totals/)
  }
  reject(0, p => { p.totals.stops.submit++; p.totals.stops.retry-- }, /book price 2 totals/)
})
