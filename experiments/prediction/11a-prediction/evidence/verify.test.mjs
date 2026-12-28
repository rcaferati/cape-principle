import test from 'node:test'
import assert from 'node:assert/strict'
import { checkLock } from './lock.mjs'
import { verify } from './verify.mjs'

checkLock()
const { default: sim } = await import('./model.js')
const clean = sim.sweep()

// Clone only the modified panel. An expected failure must point to the
// corrupted record, not a later total or a fixture construction error.
function reject(change, pattern, index = 0) {
  const panels = clean.slice()
  panels[index] = structuredClone(clean[index])
  change(panels[index])
  assert.throws(() => verify(panels), pattern)
}

test('the entire protocol is replayed, including all legal contingent plans', () => {
  const a = verify(clean)
  assert.equal(a.panels, 54)
  assert.equal(a.briefs, 54 * 72)
  assert.equal(a.informationSets, 27 * 72 * (1 + 3))
  assert.equal(a.legalPlans, 27 * 72 * (3 * 2 ** 3 + 3 * 3 * 2))
  assert.equal(a.cases, 54 * 216)
  assert.equal(a.traces, 3 * a.cases)
  assert.equal(a.receipts + a.timeouts, a.traces)
  assert.equal(a.receipts, clean.reduce((n, { totals: t }) => n + t.v + t.w + t.s, 0))
  assert(a.ticks > a.traces && a.ticks < 12 * a.traces)
})

test('a panel, case or policy cannot be dropped or duplicated', () => {
  assert.throws(() => verify(clean.slice(1)), /54 panels/)
  assert.throws(() => verify([clean[1], ...clean.slice(1)]), /Panel 0/)
  reject(p => p.traces.pop(), /Panel 0 .* traces/)
  reject(p => p.rows.shift(), /Panel 0 .* rows/)
  reject(p => { p.traces[0] = p.traces[3] }, /job 0 courier/)
  reject(p => { delete p.traces[0].continuation }, /job 0/)
})

test('equal-price lane tie broken incorrectly with unchanged spend, history and totals', () => {
  reject(p => {
    // Red Beacon, Slack. Change the lane in both the trace and summary.
    const t = p.traces[109].courier
    assert.equal(t.laneQuotes[0], t.laneQuotes[1])
    t.lane = 1 - t.lane
    p.rows[109][1] = t.lane
  }, /job 109 courier/)
})

test('sealed oracle cannot borrow a quicker Early route even with signal erased', () => {
  reject(p => {
    const early = clean[9].traces[0].oracle
    assert(early.need < p.traces[0].oracle.need)
    p.traces[0].oracle = { ...early, signal: null }
    p.rows[0].splice(7, 3, early.harbor, early.lane, early.need)
  }, /job 0 oracle/)
})

test('continuation is checked even when the best lane also times out', () => {
  reject(p => {
    const { courier, continuation } = p.traces[0]
    assert(courier.need > continuation.need && continuation.need > p.budget)
    p.traces[0].continuation = courier
    p.rows[0].splice(5, 2, courier.lane, courier.need)
  }, /job 0 continuation/)
})

test('hidden tide leaks, omitted observations and unchosen quote errors are rejected', () => {
  reject(p => { p.traces[0].courier.signal = 0 }, /job 0 courier/)
  reject(p => { p.traces[0].courier.future = 0 }, /job 0 courier/)
  reject(p => { p.traces[0].courier.checks-- }, /job 0 courier/)
  reject(p => { p.traces[0].oracle.laneQuotes[0]++ }, /job 0 oracle/)
  reject(p => { p.traces[0].continuation.harborQuotes[1]++ }, /job 0 continuation/)
  reject(p => {
    p.traces[0].courier.harborQuotes = clean[45].traces[0].courier.harborQuotes
  }, /job 0 courier/, 36)
})

test('a shorter timeout, wrong stage, swapped charges or a free receipt cannot pass', () => {
  reject(p => {
    const t = p.traces[0].courier
    t.ticks.pop()
    p.rows[0][3] = --t.spent
  }, /job 0 courier/)
  reject(p => { p.traces[0].courier.stop = 'sail' }, /job 0 courier/)
  reject(p => { p.traces[1].oracle.ticks.reverse() }, /job 1 oracle/)
  reject(p => {
    const t = p.traces[1].courier
    assert.equal(t.stop, 'receipt')
    t.stop = 'delivered'
    t.mail[t.destination] = t.letter
    t.need--
  }, /job 1 courier/)
})

test('wrong letter, duplicate mailbox, loss of seal and damaged register invalidate delivery', () => {
  reject(p => {
    const t = p.traces[2].courier
    assert.equal(t.stop, 'delivered')
    t.mail[t.destination] = t.letter = 'post-5'
  }, /job 2 courier/)
  reject(p => { p.traces[2].oracle.mail[4] = 'post-2' }, /job 2 oracle/)
  reject(p => { p.traces[2].continuation.sealed = false }, /job 2 continuation/)
  reject(p => { p.traces[0].courier.register = 'overwritten' }, /job 0 courier/)
})

test('hindsight harbor losses cannot replace conditional losses at the same total', () => {
  reject(p => {
    const triplet = p.rows.slice(18, 21)
    const before = triplet.map(r => r[10])
    for (const r of triplet) r[10] = 3 * (Number(r[9] <= p.budget) - Number(r[6] <= p.budget))
    const after = triplet.map(r => r[10])
    assert.notDeepEqual(after, before)
    assert.equal(after.reduce((a, b) => a + b), before.reduce((a, b) => a + b))
  }, /job 18 row/)
})

test('moving a lane loss to the wrong tide is caught despite preserved totals', () => {
  reject(p => {
    const a = p.rows.find(r => r[11] === 1)
    const b = p.rows.find(r => r[11] === 0)
    a[11] = 0
    b[11] = 1
  }, /job \d+ row/, 2)
})

test('every row column must match the replay independently of the summaries', () => {
  for (let k = 0; k < 12; k++) {
    reject(p => { p.rows[0][k] += 1 }, /job 0 row/)
  }
})

test('all totals, guaranteed counts and pairing matter even with the right marginals', () => {
  for (const key of ['v', 'w', 's', 'first', 'second', 'gap', 'safeV', 'safeW', 'safeS']) {
    reject(p => { p.totals[key]++ }, /Panel 0 .* totals/)
  }
  reject(p => {
    const t = p.totals
    t.paired = t.paired.map((n, i) => n + [-1, 1, 1, -1][i])
    assert.equal(t.paired[1] + t.paired[3], t.s)
    assert.equal(t.paired[2] + t.paired[3], t.v)
  }, /Panel 0 .* totals/)
})
