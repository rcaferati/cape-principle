// Independent certificate. The simulator supplies claims to check, never
// transition rules, schedules for the oracle, or lower bounds on call counts.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {verify as certifyOrders} from '../10a-interfaces/verify.mjs'

const architectures = ['direct', 'isolated', 'verified']
const masks = [0, 1, 2, 3, 4, 5, 6, 7, 9, 11, 13, 15]

// Work backwards over logical progress. The controller minimizes calls at
// a decision, while nature maximizes over every legal remaining disturbance.
// An unknown edit has one observation for two possible underlying states.
function minimum(d, arch, mask) {
  if (d === 0) return 0
  const direct = arch === 'direct'
  const keyed = arch === 'verified'
  const conflict = Boolean(mask & 4)

  // The final read is mandatory. A blind, unreserved publication can lose
  // the protected note. Reserving before opening costs a call either end.
  const check = 1
  const publish = 1 + check
  const raced = keyed ? 1 + 1 + publish : Infinity // rejection, refresh, publish
  const unreserved = conflict ? Math.max(publish, raced) : publish
  const reserved = arch === 'isolated' ? 1 + publish + 1 : Infinity
  const finish = direct ? check : 1 + Math.min(unreserved, reserved) // open

  function play(left, pause, timeout) {
    if (!left) return finish
    function acknowledged(canTimeout) {
      const normal = play(left - 1, pause, canTimeout)
      if (!pause || left === 1) return normal
      // A shortest path has a proper intermediate order after every
      // interior edit. In fact, when d > 1 the first edit on *any*
      // possible path is partial, so taking a detour cannot help.
      if (direct && !(mask & 8)) return Infinity
      const resumed = 1 + play(left - 1, false, canTimeout)
      return Math.max(normal, resumed)
    }
    const clear = acknowledged(timeout)
    if (!timeout) return 1 + clear
    const next = acknowledged(false)
    // Choosing the recovery operation must precede learning whether the
    // edit took effect. Reading reveals which world needs a retry. Only
    // a keyed operation can safely retry immediately in both worlds.
    const inspect = 1 + Math.max(next, 1 + next)
    const replay = keyed ? 1 + next : Infinity
    return 1 + Math.max(clear, Math.min(inspect, replay))
  }
  return play(d, Boolean(mask & 1), Boolean(mask & 2))
}

function disturbances(d, mask) {
  const events = []
  const lastPause = mask & 1 ? Math.max(d - 1, 0) : 0
  const lastTimeout = mask & 2 ? d : 0
  for (let pause = 0; pause <= lastPause; pause++) {
    for (let timeout = -lastTimeout; timeout <= lastTimeout; timeout++) {
      for (const note of d && (mask & 4) ? [false, true] : [false]) {
        events.push({pause, timeout: timeout || 0, note})
      }
    }
  }
  return events
}

// Check every charged transition against the independently certified
// permutation at that index. Check both views even when the end state
// would be identical (e.g. an exposed draft or a premature publication).
function checkTrace(result, orders, arch, mask, event) {
  const {trace, cost, status} = result
  const {pause, timeout, note} = event
  const d = orders.length - 1
  const direct = arch === 'direct'
  const keyed = arch === 'verified'
  const held = arch === 'isolated' && Boolean(mask & 4)
  const label = 'trace ' + arch + ' ' + orders[d] + ' mask ' + mask + ' ' + JSON.stringify(event)
  assert.equal(cost, trace.length, label + ' call count')
  let index = 0
  function expect(op, live, draft, value, step = 0, response = 'ok', draftNote = 0) {
    const call = trace[index++]
    assert.ok(call, label + ' missing ' + op)
    assert.equal(call.op, op, label + ' call ' + index)
    assert.equal(call.step, step, label + ' step ' + index)
    assert.equal(call.live, orders[live], label + ' live ' + index)
    assert.equal(call.draft, draft === null ? null : orders[draft], label + ' draft ' + index)
    assert.equal(call.note, value, label + ' note ' + index)
    assert.equal(call.response, response, label + ' observation ' + index)
    assert.equal(call.draftNote, draft === null ? null : draftNote, label + ' draft note ' + index)
    assert.equal(call.queued, held && note && op === 'publish', label + ' queue ' + index)
  }
  function done(expected) {
    assert.equal(index, trace.length, label + ' trailing calls')
    assert.equal(status, expected, label + ' outcome')
    assert.equal(result.fault, expected === 'success' ? null : 'partial', label + ' fault')
    assert.equal(trace.filter(t => t.pause).length, pause ? 1 : 0, label + ' pause count')
    return expected === 'success' ? index : Infinity
  }
  if (d === 0) return done('success')
  if (held) expect('reserve', 0, null, 0)
  if (!direct) expect('open', 0, 0, 0)
  for (let j = 1; j <= d; j++) {
    const value = direct && note && j === d ? 1 : 0
    function work(op, progress, response) {
      expect(op, direct ? progress : 0, direct ? null : progress, value, j, response)
    }
    const applied = timeout === -j ? j - 1 : j
    work('edit', applied, Math.abs(timeout) === j ? 'unknown' : 'ok')
    if (Math.abs(timeout) === j) {
      if (!keyed) work('inspect', applied, orders[applied])
      if (keyed || timeout < 0) work('retry', j)
    }
    if (pause === j) {
      assert.equal(trace[index - 1].pause, true, label + ' pause placement')
      if (direct && !(mask & 8)) return done('unsafe')
      work('resume', j, orders[j])
    }
  }
  if (!direct) {
    if (note && keyed) {
      expect('publish', 0, d, 1, 0, 'stale')
      expect('refresh', 0, d, 1, 0, 'ok', 1)
    }
    expect('publish', d, d, Number(note && keyed), 0, 'ok', Number(note && keyed))
    if (held) expect('release', d, d, Number(note))
  }
  expect('verify', d, direct ? null : d, Number(note), 0, 'ok', Number(note && keyed))
  return done('success')
}

export function verify(model, solver, n) {
  const certificate = certifyOrders(solver, n)
  const source = solver.experiment(n)
  const distances = new Map(source.rows.map(r => [r.target, r.both]))
  const claims = model.experiment(n)
  assert.equal(claims.n, n)
  assert.equal(claims.start, source.start)
  assert.equal(claims.rows.length, certificate.targets)
  assert.deepEqual([...model.masks].sort((a, b) => a - b), masks)
  let replays = 0, limits = 0, stressRuns = 0
  const bounds = new Map()
  for (const [target, d] of distances) {
    // Protocol decisions depend on edit index and length, never on card
    // labels or edit kind. Replay one representative per distance class.
    if (bounds.has(d)) continue
    const orders = [source.start, ...solver.path(n, 'both', target).map(op => op.state)]
    const oracle = {}
    for (const mask of masks) {
      const events = disturbances(d, mask)
      const triples = xs => xs.map(({pause, timeout, note}) => [pause, timeout, note]).sort()
      assert.deepEqual(triples(model.schedules(d, mask)), triples(events), 'schedules d=' + d + ' mask=' + mask)
      oracle[mask] = {}
      for (const arch of architectures) {
        const bound = minimum(d, arch, mask)
        let worst = 0
        for (const event of events) {
          const result = model.run(target, arch, mask, {...event})
          worst = Math.max(worst, checkTrace(result, orders, arch, mask, event))
          replays++
        }
        assert.equal(worst, bound, 'trace worst cost ' + target + ' ' + mask + ' ' + arch)
        oracle[mask][arch] = Number.isFinite(bound) ? bound : null
      }
    }
    bounds.set(d, oracle)
  }
  assert.equal(claims.classes.length, bounds.size, 'Distance classes')
  for (const [d, expected] of bounds) {
    const {count, target, limits} = claims.classes[d]
    assert.equal(claims.classes[d].d, d)
    assert.equal(distances.get(target), d, 'Wrong class representative')
    assert.equal(count, source.rows.filter(r => r.both === d).length, 'Class count')
    assert.deepEqual(limits, expected, 'Class limits at d=' + d)
  }
  for (const row of claims.rows) {
    assert.ok(distances.has(row.target), 'Unknown or repeated target ' + row.target)
    const d = distances.get(row.target)
    assert.equal(row.d, d, 'Distance to ' + row.target)
    assert.deepEqual(row.limits, bounds.get(d), 'limit for ' + row.target)
    // Exercise each concrete sequence too. Drop the first edit, pause at
    // the midpoint and race publication. Repeat with visibility relaxed.
    const event = {pause:Math.floor(d/2), timeout:d ? -1 : 0, note:d > 0}
    const orders = [source.start, ...solver.path(n, 'both', row.target).map(op => op.state)]
    for (const mask of [7,15]) for (const arch of architectures) {
      const result = model.run(row.target, arch, mask, {...event})
      const observed = checkTrace(result, orders, arch, mask, event)
      assert.equal(observed, bounds.get(d)[mask][arch] ?? Infinity, 'joint event ' + row.target)
      stressRuns++
    }
    distances.delete(row.target)
    limits += masks.length * architectures.length
  }
  assert.equal(distances.size, 0)
  return {...certificate, limits, replays, stressRuns}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {default: model} = await import('./model.js')
  const {default: solver} = await import('../10a-interfaces/model.js')
  for (let n = 2; n <= 8; n++) console.log(JSON.stringify(verify(model, solver, n)))
}
