// The verifier reads disposable copies. Except for the browser-only test,
// both copies contain the same corruption, so byte equality is insufficient.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const local = name => fileURLToPath(new URL(name, import.meta.url))

test('Independent E04 verifier rejects corruption at the affected field', async t => {
  const original = readFileSync(local('results.json'), 'utf8')
  const browser = readFileSync(local('evidence.js'), 'utf8')
  const scratch = mkdtempSync(join(tmpdir(), 'cape-e04-audit-'))
  t.after(() => rmSync(scratch, { recursive: true, force: true }))

  function audit(raw, script = 'window.E04=' + raw.trimEnd() + ';\n') {
    writeFileSync(join(scratch, 'results.json'), raw)
    writeFileSync(join(scratch, 'evidence.js'), script)
    const run = spawnSync('python3', ['-B', local('verify.py'), scratch], { encoding: 'utf8' })
    assert.ifError(run.error)
    assert.equal(run.signal, null, run.stderr)
    return run
  }
  function rejected(run, reason) {
    assert.equal(run.status, 1, run.stdout)
    assert.ok(run.stderr.includes('ValueError: ' + reason), run.stderr)
  }

  const baseline = audit(original, browser)
  assert.equal(baseline.status, 0, baseline.stderr)
  const { cases, variants, passed } = JSON.parse(original)
  const position = (layout, mode) => cases.findIndex(c => c[0] === layout && c[2] === mode)
  const peer = position('private', 'peer')
  const echo = position('shared', 'echo')
  const race = position('pairs', 'race')
  const guarded = variants.indexOf('guard')
  const scoped = variants.indexOf('scoped')
  const blind = variants.indexOf('blind')
  for (const i of [peer, echo, race, guarded, scoped, blind]) assert.ok(i >= 0)
  const verdict = Object.keys(passed).find(k => !passed[k]) ?? 'P8'
  const path = (c, v) => 'results.cases[' + c + '][7][' + v + ']'

  // Preserve the final snapshot. A checker that only inspects endings
  // will miss both an unrelated slot change and a premature acceptance.
  function replaceStep(result, c, v, step, mutate) {
    const run = result.cases[c][7][v]
    const steps = run[0].split('|')
    assert.ok(step < steps.length - 1)
    const old = steps[step]
    steps[step] = mutate(old)
    assert.notEqual(old, steps[step])
    run[0] = steps.join('|')
  }
  const mutations = [
    ['seal', r => { r.seal = '' }],
    ['results.cases[' + peer + '][0]', r => { r.cases[peer][0] = 'shared' }],
    ['results.cases[' + echo + '][1]', r => {
      r.cases[echo][1] = r.cases[echo][1].split('').reverse().join('')
    }],
    ['results.cases[' + race + '][5]', r => { r.cases[race][5] = -1 }],
    [path(peer, guarded) + '[0]', r => {
      const protectedSlot = Number(cases[peer][4][0]) % 4
      const slotDigit = 3 + protectedSlot
      replaceStep(r, peer, guarded, 0, s => s.slice(0, slotDigit) + '0' + s.slice(slotDigit + 1))
    }],
    [path(echo, scoped) + '[0]', r => {
      replaceStep(r, echo, scoped, cases[echo][5], s => 'y' + s.slice(1))
    }],
    [path(race, scoped) + '[1][8]', r => { r.cases[race][7][scoped][1][8]-- }],
    [path(peer, scoped) + '[1][6]', r => { r.cases[peer][7][scoped][1][6]-- }],
    [path(echo, scoped) + '[1][4]', r => { r.cases[echo][7][scoped][1][4]++ }],
    [path(echo, blind) + '[2][3]', r => { r.cases[echo][7][blind][2][3]-- }],
    ['results.controls[2][1]', r => { r.controls[2][1]++ }],
    ['results.observed.P10', r => { r.observed.P10++ }],
    ['results.passed.' + verdict, r => { r.passed[verdict] = !r.passed[verdict] }]
  ]
  for (const [field, change] of mutations) {
    await t.test('rejects a change at ' + field, () => {
      const forged = JSON.parse(original)
      change(forged)
      rejected(audit(JSON.stringify(forged) + '\n'), field + ':')
    })
  }
  await t.test('rejects duplicate fields even if the last value is correct', () => {
    rejected(audit(original.replace('{', '{"seal":"wrong",')), 'duplicate JSON key')
  })
  await t.test('rejects browser drift with intact source results', () => {
    rejected(audit(original, browser + '\n'), 'evidence.js differs from verified results')
  })
})
