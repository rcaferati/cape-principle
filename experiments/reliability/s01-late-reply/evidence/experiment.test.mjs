import assert from 'node:assert/strict'
import test from 'node:test'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {freeze as originalFreeze, seal as originalSeal} from './preflight/lock.mjs'
import {freeze, seal} from './lock.mjs'
import {compile, hash, local, read} from './toolchain.mjs'
import {erase} from './derive.mjs'
import {experiment} from './experiment.mjs'

const saved = JSON.parse(read('results.json'))
const rows = policy => saved.trials.filter(t => t.policy === policy)
const publications = t => t.js.filter(s => s.wrote).map(s => s.value)

test('the amendment preserves every frozen input except a single comment in both twins', () => {
  originalFreeze()
  freeze()
  assert.equal(originalSeal, '2478fef4b4ea92b418d5d7744f8cfb5551edb8b87d20210f424c710569b64454')
  assert.equal(seal, '57530b0026ced9c5f6e87f6388399017e3b09c35f80f0ed33a846f1ba7216296')
  const names = file => read(file).trimEnd().split('\n').map(line => line.split('  ')[1])
  const original = names('preflight/freeze.sha256')
  assert.deepEqual(names('freeze.sha256'), [...original, 'AMENDMENT.md'])
  const comment = '// S01. Deferred promises give the caller control over arrival order.'
  for (const name of original) {
    const before = read('preflight/' + name)
    const after = read(name)
    if (['fixture.ts', 'fixture.mjs'].includes(name)) {
      assert.ok(after.startsWith('\n'))
      assert.equal(before, comment + after)
    } else assert.equal(before, after, name)
  }
})

test('altering a forecast, the verifier, executable inputs or the manifest breaks the freeze', () => {
  for (const name of ['FORECAST.md', 'predictions.json', 'verify.py',
                      'fixture.mjs', 'score.mjs', 'freeze.sha256']) {
    assert.throws(() => freeze(f => read(f) + (f === name ? ' ' : '')), /[Cc]hanged/)
  }
})

test('type erasure reproduces JS and only the wrong-shaped control fails strict checks', () => {
  assert.equal(erase(), read('fixture.mjs'))
  const {compiler} = compile()
  assert.deepEqual(compiler, {strict: [], malformed: [2322], sameProgram: true})
})

test('a serial replay reproduces the frozen language pairs and browser payload byte for byte', async () => {
  const replay = await experiment()
  const raw = JSON.stringify(replay)
  assert.equal(hash(raw + '\n'), hash(read('results.json')))
  assert.equal(hash('window.S01=' + raw + ';\n'), hash(read('evidence.js')))
  assert.equal(replay.trials.length, 576)
  for (const row of replay.trials) assert.deepEqual(row.js, row.ts)
})

test('the route example hides a stale write in AB and ends stale in BA', () => {
  const base = rows('always').filter(t => t.scene === 'route' && !t.repeat && t.a === 'ok' && t.b === 'ok')
  assert.deepEqual(base.map(t => [t.order, publications(t), t.metrics.final, t.metrics.history]), [
    ['AB', ['A:ok', 'B:ok'], true, false],
    ['BA', ['B:ok', 'A:ok'], false, false]
  ])
})

test('partial guards fail on the exact events outside their protection', () => {
  for (const t of rows('mounted')) assert.equal(t.metrics.history, t.scene === 'unmount')
  for (const t of rows('route')) assert.equal(t.metrics.stale, Number(['account','refresh'].includes(t.scene)))
  for (const t of rows('identity')) assert.equal(t.metrics.stale, Number(t.scene === 'refresh'))
  for (const t of rows('success')) {
    assert.equal(t.js.find(s => s.reply === 'A').wrote, t.a === 'error')
    if (t.scene !== 'unmount') assert.ok(publications(t).includes('B:' + t.b))
  }
})

test('current always finishes correctly but publishes every open duplicate', () => {
  const current = rows('current')
  assert.equal(current.filter(t => t.metrics.final).length, 64)
  assert.equal(current.filter(t => t.metrics.history).length, 40)
  for (const t of current) {
    const repeats = t.repeat && t.scene !== 'unmount'
    assert.equal(t.metrics.duplicate, Number(repeats))
    assert.equal(t.metrics.history, !repeats)
  }
})

test('both complete guards publish exactly one current outcome on open screens, silence misses all 48', () => {
  for (const policy of ['distributed','guarded']) {
    assert.equal(rows(policy).length, 64)
    for (const t of rows(policy)) {
      assert.deepEqual(publications(t), t.scene === 'unmount' ? [] : ['B:' + t.b])
      assert.ok(t.metrics.history)
    }
  }
  assert.equal(rows('silent').filter(t => t.metrics.missed).length, 48)
  for (const t of rows('silent')) assert.equal(t.metrics.history, t.scene === 'unmount')
})

test('Python reconstructs all observations and rejects corrupted traces, counts and verdicts', t => {
  const python = (...args) => spawnSync('python3', ['-B', local('verify.py'), ...args], {encoding:'utf8'})
  const check = python()
  assert.equal(check.status, 0, check.stderr)
  assert.deepEqual(JSON.parse(check.stdout), {pairs:576, snapshots:2880, misses:[], seal})
  const dir = mkdtempSync(join(tmpdir(), 's01-audit-'))
  t.after(() => rmSync(dir, {recursive:true, force:true}))
  const path = join(dir, 'altered.json')
  for (const [field, change] of [
    ['trials[0].js[0].wrote', r => { r.trials[0].js[0].wrote = false }],
    ['trials[0].ts[0].value', r => { r.trials[0].ts[0].value = null }],
    ['trials[0].metrics.history', r => { r.trials[0].metrics.history = true }],
    ['trials', r => { r.trials.pop() }],
    ['totals.current.history', r => { r.totals.current.history++ }],
    ['verdicts.P7', r => { r.verdicts.P7 = false }],
    ['compiler.malformed', r => { r.compiler.malformed = [] }]
  ]) {
    const altered = structuredClone(saved)
    change(altered)
    assert.equal(altered.trials[0].js.at(-1).value, 'B:ok')
    writeFileSync(path, JSON.stringify(altered))
    const rejection = python(path)
    assert.equal(rejection.status, 1, field)
    assert.ok(rejection.stderr.includes('ValueError: results.' + field), rejection.stderr)
  }
})
