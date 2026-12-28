import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'
import {erase} from './derive.mjs'
import {experiment} from './experiment.mjs'
import {freeze, seal} from './lock.mjs'
import {hash, local, read} from './toolchain.mjs'

const saved = JSON.parse(read('results.json'))
const row = (n,layout,policy,order) => saved.trials.find(t =>
  t.n===n && t.layout===layout && t.policy===policy && t.order===order)

test('the commitment covers all twelve inputs and rejects changes in memory', () => {
  freeze()
  assert.equal(seal, '1928a4ec087325a9129abdec1adde7aa542d3c7d7c95865a057d11fc8252f230')
  const names = read('freeze.sha256').trimEnd().split('\n').map(line => line.split('  ')[1])
  assert.equal(new Set(names).size, 12)
  for (const changed of [...names, 'freeze.sha256']) {
    assert.throws(() => freeze(name => read(name) + (name === changed ? ' ' : '')), /[Cc]hanged/)
  }
})

test('strict compilation, executable twins and both published byte streams replay exactly', async () => {
  assert.equal(erase(), read('fixture.mjs'))
  const replay = await experiment()
  assert.deepEqual(replay.compiler, {strict:[], malformed:[2322], sameProgram:true})
  assert.equal(replay.trials.length, 240)
  assert.equal(replay.comparisons.length, 120)
  for (const t of replay.trials) assert.deepEqual(t.ts, t.js)
  const raw = JSON.stringify(replay)
  assert.equal(hash(raw+'\n'), hash(read('results.json')))
  assert.equal(hash('window.S02='+raw+';\n'), hash(read('evidence.js')))
  assert.equal(hash(read('results.json')), 'f82bba9eb729d8d1125f754fa154e70f46f0bbee3c43e5662c3fbdd6aef86afd')
})

test('every disposer runs once, affects only its own slot and preserves the sentinel', () => {
  for (const {n,order,js,metrics} of saved.trials) {
    const ids = Array.from({length:n}, (_,i) => order==='forward' ? i+1 : n-i)
    assert.deepEqual(js.steps.map(s => s.id), ids)
    assert.deepEqual(metrics.affected, ids)
    let prior = js.initial
    assert.equal(prior.at(-1), -1)
    const changed = []
    for (const {id,write,values} of js.steps) {
      const slot = js.slots[id-1]
      assert.equal(values.length, prior.length)
      assert.equal(values.at(-1), -1)
      for (const [j,v] of values.entries()) {
        if (v === prior[j]) continue
        assert.equal(write, true)
        assert.equal(j, slot)
        changed.push(id)
      }
      prior = values
    }
    assert.deepEqual(metrics.changed, changed)
    assert.equal(metrics.writes, js.steps.filter(s => s.write).length)
  }
})

test('registry always exposes the newest survivor and writes exactly when that winner changes', () => {
  for (const {js,metrics} of saved.trials.filter(t => t.policy==='registry')) {
    assert.ok(metrics.history)
    assert.equal(metrics.writes, metrics.changed.length)
    for (const [i,step] of js.steps.entries()) {
      const expected = js.initial.map((_,j) => j===js.initial.length-1 ? -1 : 0)
      for (const {id} of js.steps.slice(i+1)) {
        const slot = js.slots[id-1]
        expected[slot] = Math.max(expected[slot], id)
      }
      assert.deepEqual(step.values, expected)
    }
  }
})

test('owner and registry publish on the same steps, but differ on 18 histories', () => {
  let writes = 0, repaired = 0
  for (const owner of saved.trials.filter(t => t.policy==='owner')) {
    const live = row(owner.n,owner.layout,'registry',owner.order)
    const schedule = t => t.js.steps.filter(s=>s.write).map(s=>s.id)
    assert.deepEqual(schedule(owner), schedule(live))
    writes += schedule(owner).length
    const changed = !owner.metrics.history
    assert.ok(live.metrics.history)
    if (changed) {
      assert.notDeepEqual(owner.js.steps,live.js.steps)
      assert.ok(owner.metrics.retiredCells > 0)
      repaired++
    } else assert.deepEqual(owner.js.steps,live.js.steps)
  }
  assert.deepEqual({writes,repaired},{writes:522,repaired:18})
})

test('the smallest shared trace distinguishes stale restoration, blind reset, and a live registry', () => {
  const trace = (policy,order='forward') => row(2,'shared',policy,order).js.steps.map(s=>s.values[0])
  assert.deepEqual(trace('restore'), [0,1])
  assert.deepEqual(trace('owner'), [2,1])
  assert.deepEqual(trace('reset'), [0,0])
  assert.deepEqual(trace('pop'), [1,0])
  assert.deepEqual(trace('registry'), [2,0])
  for (const policy of ['restore','owner','pop','registry']) assert.deepEqual(trace(policy,'reverse'), [1,0])
  assert.deepEqual(trace('reset','reverse'), [0,0])
})

test('reset errors equal summed distances between paired departures in both orders', () => {
  for (const n of [2,4,8,16,24,32]) for (const order of ['forward','reverse']) {
    for (const layout of ['pairs','woven']) {
      const {js,metrics} = row(n,layout,'reset',order)
      const positions = Array.from({length:n/2}, () => [])
      js.steps.forEach(({id},i) => positions[js.slots[id-1]].push(i))
      assert.ok(positions.every(pair => pair.length===2))
      const distance = positions.reduce((sum,[first,last]) => sum + last - first, 0)
      assert.equal(distance, layout==='pairs' ? n/2 : (n/2)**2)
      assert.equal(metrics.badCells, distance)
      assert.equal(metrics.writes, n)
      assert.equal(metrics.changed.length, n/2)
      assert.ok(metrics.final && !metrics.history)
    }
  }
})

test('in forward order owner and reset fail on disjoint cells that together account for every restore fault', () => {
  for (const {n,layout,js} of saved.trials.filter(t => t.policy==='restore' && t.order==='forward')) {
    const steps = policy => row(n,layout,policy,'forward').js.steps
    const owner = steps('owner'), reset = steps('reset'), registry = steps('registry')
    for (const [i,expected] of registry.entries()) {
      for (const [j,want] of expected.values.entries()) {
        const wrong = sequence => Number(sequence[i].values[j] !== want)
        assert.equal(wrong(js.steps), wrong(owner)+wrong(reset))
      }
    }
  }
})

test('both and either retain the exact intersection and inclusive union of predicate IDs', () => {
  for (const {n,layout,policy,both,either} of saved.comparisons) {
    const conditions = order => new Set(row(n,layout,policy,order).metrics.conditions)
    const a = conditions('forward'), b = conditions('reverse')
    assert.deepEqual([...both].sort(), [...a.intersection(b)].sort())
    assert.deepEqual([...either].sort(), [...a.union(b)].sort())
  }
})

test('Python rejects changed histories, writes, conditions, forecasts and provenance before browser comparison', t => {
  const audit = (...args) => spawnSync('python3', ['-B',local('verify.py'),...args], {encoding:'utf8'})
  const valid = audit()
  assert.equal(valid.status, 0, valid.stderr)
  assert.deepEqual(JSON.parse(valid.stdout), {pairs:240,snapshots:6880,comparisons:120,misses:[],seal})
  const dir = mkdtempSync(join(tmpdir(), 's02-negative-'))
  t.after(() => rmSync(dir,{recursive:true,force:true}))
  const file = join(dir,'altered.json')
  for (const [field,mutate] of [
    ['trials[0].js.steps[0].values[0]', r => {
      for (const lang of ['js','ts']) r.trials[0][lang].steps[0].values[0] = 1
      assert.deepEqual(r.trials[0].js, r.trials[0].ts)
    }],
    ['trials[0].ts.steps[0].write', r => { r.trials[0].ts.steps[0].write = false }],
    ['trials[0].js.steps[0].values[2]', r => { r.trials[0].js.steps[0].values[2] = 0 }],
    ['trials[0].metrics.writes', r => { r.trials[0].metrics.writes++ }],
    ['trials[0].metrics.conditions', r => { r.trials[0].metrics.conditions.pop() }],
    ['trials[0].metrics.final', r => { r.trials[0].metrics.final = 1 }],
    ['comparisons[0].both[0]', r => { r.comparisons[0].both[0] = 'base:999' }],
    ['comparisons[0].either', r => { r.comparisons[0].either.pop() }],
    ['verdicts[9].predicted.woven[5]', r => {
      r.verdicts[9].predicted.woven[5]++
      r.verdicts[9].observed.woven[5]++
    }],
    ['verdicts[0].match', r => { r.verdicts[0].match = false }],
    ['compiler.malformed', r => { r.compiler.malformed = [] }],
    ['seal', r => { r.seal = '0'.repeat(64) }],
    ['trials', r => { r.trials.pop() }]
  ]) {
    const altered = structuredClone(saved)
    mutate(altered)
    writeFileSync(file,JSON.stringify(altered))
    const rejected = audit(file)
    assert.equal(rejected.status, 1, field)
    assert.ok(rejected.stderr.includes('ValueError: results.'+field+' '), rejected.stderr)
  }
})
