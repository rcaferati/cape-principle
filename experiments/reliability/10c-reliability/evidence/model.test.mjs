import assert from 'node:assert/strict'
import {test} from 'node:test'
import solver from '../10a-interfaces/model.js'
import model from './model.js'
import {verify} from './verify.mjs'

const architectures = ['direct', 'isolated', 'verified']
const all = 7
const relaxed = 15
const event = (pause = 0, timeout = 0, note = false) => ({pause, timeout, note})
const operations = run => run.trace.map(step => step.op)
const limits = (target, mask) => model.experiment(target.length).rows.find(r => r.target === target).limits[mask]

test('the unchanged order triggers no writes or faults, even at zero budget', () => {
  for (const mask of model.masks) {
    assert.deepEqual(model.schedules(0, mask), [event()])
    const counts = model.at(5, mask, 0)
    for (const arch of architectures) {
      const run = model.run('ABCDE', arch, mask, event())
      assert.equal(counts[arch].success, 1)
      assert.equal(run.status, 'success')
      assert.equal(run.cost, 0)
      assert.deepEqual(run.trace, [])
    }
  }
})

test('clean trials charge for each card edit, draft setup and publication, and final verification', () => {
  const expected = new Map(solver.experiment(5).rows.map(r => [r.target, r.both]))
  for (const {target, d, limits} of model.experiment(5).rows) {
    assert.equal(d, expected.get(target))
    expected.delete(target)
    if (d) assert.deepEqual(limits[0], {direct:d+1, isolated:d+3, verified:d+3})
  }
  assert.equal(expected.size, 0)
  for (const arch of architectures) {
    const run = model.run('BEADC', arch, 0, event())
    assert.deepEqual(operations(run), arch === 'direct'
      ? ['edit', 'edit', 'verify'] : ['open', 'edit', 'edit', 'publish', 'verify'])
    assert.equal(run.trace.at(-1).live, 'BEADC')
  }
})

test('disturbances vary independently, including both meanings of a missing reply', () => {
  assert.deepEqual(model.masks, [0, 1, 2, 3, 4, 5, 6, 7, 9, 11, 13, 15])
  const cases = model.schedules(2, all)
  assert.equal(cases.length, 20)
  for (const pause of [0, 1]) {
    for (const timeout of [-2, -1, 0, 1, 2]) {
      for (const note of [false, true]) {
        assert(cases.some(e => e.pause === pause && e.timeout === timeout && e.note === note))
      }
    }
  }
  assert.deepEqual(model.schedules(2, relaxed), cases)
  assert.deepEqual(model.schedules(1, 1), [event()])
  assert.deepEqual(limits('BACDE', all), {direct:4, isolated:8, verified:7})
})

test('a retry resolves uncertain execution without applying a swap twice', () => {
  for (const arch of architectures) {
    const lost = model.run('BEADC', arch, 2, event(0, 1))
    const dropped = model.run('BEADC', arch, 2, event(0, -1))
    const keyed = arch === 'verified'
    const first = arch === 'direct' ? 0 : 1
    const field = arch === 'direct' ? 'live' : 'draft'
    assert.equal(lost.trace[first][field], 'ABEDC')
    assert.equal(dropped.trace[first][field], 'ABCDE')
    // Identical observations until a paid read or a retry with the same key.
    for (const run of [lost, dropped]) {
      assert.equal(run.trace[first].response, 'unknown')
      assert.equal(run.trace[first + 1].op, keyed ? 'retry' : 'inspect')
      assert.equal(run.trace.at(-1).live, 'BEADC')
      assert.equal(run.status, 'success')
    }
    assert.equal(operations(lost).includes('retry'), keyed)
    assert(operations(dropped).includes('retry'))
    assert.equal(dropped.cost - lost.cost, keyed ? 0 : 1)
  }
})

test('a late note survives in-place edits, queued publication and conditional refresh', () => {
  const late = event(0, 0, true)
  const direct = model.run('BACDE', 'direct', 4, late)
  assert.deepEqual(operations(direct), ['edit', 'verify'])
  assert.equal(direct.trace[0].note, 1)
  const isolated = model.run('BACDE', 'isolated', 4, late)
  assert.deepEqual(operations(isolated), ['reserve', 'open', 'edit', 'publish', 'release', 'verify'])
  assert.deepEqual(isolated.trace.map(s => s.note), [0, 0, 0, 0, 1, 1])
  // The reservation must precede knowledge of the late edit.
  assert.deepEqual(operations(model.run('BACDE', 'isolated', 4, event())), operations(isolated))
  const verified = model.run('BACDE', 'verified', 4, late)
  assert.deepEqual(operations(verified), ['open', 'edit', 'publish', 'refresh', 'publish', 'verify'])
  assert.deepEqual(verified.trace.slice(2).map(s => [s.live, s.note]), [
    ['ABCDE', 1], ['ABCDE', 1], ['BACDE', 1], ['BACDE', 1]
  ])
})

test('a strict pause rejects exposed intermediate work, even if the final order would be right', () => {
  const joint = event(1, -1, true)
  const probe = model.run('BEADC', 'direct', all, joint)
  assert.equal(probe.status, 'unsafe')
  assert.equal(probe.fault, 'partial')
  assert.equal(probe.trace.at(-1).live, 'ABEDC')
  const permissive = model.run('BEADC', 'direct', relaxed, joint)
  assert.equal(permissive.status, 'success')
  assert.deepEqual(operations(permissive), ['edit', 'inspect', 'retry', 'resume', 'edit', 'verify'])
  assert.deepEqual(limits('BEADC', all), {direct:null, isolated:10, verified:9})
  assert.deepEqual(limits('BEADC', relaxed), {direct:6, isolated:10, verified:9})
  for (const arch of ['isolated', 'verified']) {
    const run = model.run('BEADC', arch, all, joint)
    const resume = run.trace.find(s => s.op === 'resume')
    assert.equal(resume.live, 'ABCDE')
    assert.equal(resume.draft, 'ABEDC')
    assert.equal(run.cost, limits('BEADC', all)[arch])
  }
})

test('negative controls expose duplicated edits and an overwritten note', () => {
  for (const arch of ['direct', 'isolated']) {
    const blind = model.run('BACDE', arch, 2, event(0, 1), 'blind')
    assert.equal(blind.status, 'unsafe')
    assert.equal(blind.fault, 'duplicate')
    assert.equal(blind.trace.at(-1).live, 'ABCDE')
    assert.equal(model.run('BACDE', arch, 2, event(0, -1), 'blind').status, 'success')
  }
  const keyed = model.run('BACDE', 'verified', 2, event(0, 1), 'blind')
  assert.equal(keyed.status, 'success')
  assert.equal(keyed.trace.at(-1).live, 'BACDE')
  const lostNote = model.run('BACDE', 'isolated', 4, event(0, 0, true), 'unreserved')
  assert.equal(lostNote.status, 'unsafe')
  assert.equal(lostNote.fault, 'overwrite')
  assert.equal(lostNote.trace.at(-1).live, 'BACDE')
  assert.equal(lostNote.trace.at(-1).note, 0)
})

test('invalid budgets and events outside the contract are rejected', () => {
  for (const b of [-1, 0.5, '2', Infinity, NaN]) assert.throws(() => model.at(4, 0, b), RangeError)
  for (const mask of [8, 10, 12, 14, 16]) assert.throws(() => model.schedules(2, mask), RangeError)
  for (const fault of [event(1), event(0, -1), event(0, 0, true)])
    assert.throws(() => model.run('BEADC', 'isolated', 0, fault), RangeError)
  for (const fault of [event(2), event(0, 3), event(0, -3)])
    assert.throws(() => model.run('BEADC', 'verified', all, fault), RangeError)
})

test('reported bounds hold on every schedule and a witness attains each finite bound', () => {
  for (const target of ['AB', 'BA', 'BEADC', 'BGFAEDC']) {
    const d = solver.path(target.length, 'both', target).length
    for (const mask of model.masks) {
      for (const arch of architectures) {
        let max = 0, unsafe = false
        for (const fault of model.schedules(d, mask)) {
          const run = model.run(target, arch, mask, fault)
          assert.equal(run.cost, run.trace.length)
          if (run.status === 'unsafe') {
            unsafe = true
            continue
          }
          assert.equal(run.status, 'success')
          if (d) {
            const end = run.trace.at(-1)
            assert.equal(end.op, 'verify')
            assert.equal(end.live, target)
            assert.equal(end.note, Number(fault.note))
          }
          max = Math.max(max, run.cost)
        }
        assert.equal(limits(target, mask)[arch], unsafe ? null : max)
      }
    }
  }
})

test('eight cards distinguish refusal from budget exhaustion and expose a coverage reversal', () => {
  const coverage = (mask, budget) => {
    const counts = model.at(8, mask, budget)
    return architectures.map(arch => counts[arch].success)
  }
  assert.deepEqual(coverage(0, 5), [38710, 1681, 1681])
  assert.deepEqual(model.at(8, all, 3).direct, {success:1, refused:40249, over:70})
  assert.deepEqual(coverage(all, 4), [71, 1, 1])
  assert.deepEqual(coverage(all, 11), [71, 14897, 38710])
  assert.deepEqual(coverage(all, 12), [71, 38710, 40320])
  assert.deepEqual(coverage(all, 13), [71, 40320, 40320])
  assert.deepEqual(coverage(relaxed, 9), [40320, 71, 1681])
})

test('a fixed budget cannot cover more targets under a stronger disturbance contract', () => {
  const {rows} = model.experiment(5)
  for (let b = 0; b <= 11; b++) {
    const results = new Map(model.masks.map(mask => [mask, model.at(5, mask, b)]))
    for (const [mask, counts] of results) {
      for (const arch of architectures) {
        const {success, refused, over} = counts[arch]
        assert.equal(success + refused + over, rows.length)
        const costs = rows.map(r => r.limits[mask][arch])
        assert.equal(success, costs.filter(c => c !== null && c <= b).length)
        assert.equal(refused, costs.filter(c => c === null).length)
        for (const bit of [1, 2, 4]) {
          const stronger = results.get(mask | bit)
          assert(stronger[arch].success <= success)
        }
        if (mask & 8) assert(results.get(mask - 8)[arch].success <= success)
      }
    }
  }
})

test('the independent verifier rejects incorrect target limits, missing schedules and stale state', () => {
  verify(model, solver, 4)
  const changed = structuredClone(model.experiment(4))
  const near = changed.rows.find(r => r.target === 'BACD')
  const far = changed.rows.find(r => r.target === 'DCBA')
  // Swap whole records so aggregate counts cannot reveal which target is wrong.
  const original = near.limits
  near.limits = far.limits
  far.limits = original
  assert.throws(() => verify({...model, experiment: () => changed}, solver, 4), /limit/i)
  const incomplete = (d, mask) => model.schedules(d, mask).filter(e => e.timeout >= 0)
  assert.throws(() => verify({...model, schedules: incomplete}, solver, 4), /schedule/i)
  function stale(...args) {
    const run = structuredClone(model.run(...args))
    if (args[1] === 'verified' && args[3].note) run.trace.at(-1).note = 0
    return run
  }
  assert.throws(() => verify({...model, run: stale}, solver, 4), /trace/i)
})
