// Keep the manifest, verifier and original evidence untouched. With one
// exception, change both copies together so a byte comparison cannot suffice.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const local = name => fileURLToPath(new URL(name, import.meta.url))

test('Independent E03 audit rejects corrupted evidence at the affected field', async t => {
  const original = readFileSync(local('results.json'), 'utf8')
  const browser = readFileSync(local('evidence.js'), 'utf8')
  const scratch = mkdtempSync(join(tmpdir(), 'cape-e03-audit-'))
  t.after(() => rmSync(scratch, { recursive: true, force: true }))

  function audit(raw, script = 'window.E03=' + raw.trimEnd() + ';\n') {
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
  const data = JSON.parse(original)
  const verdict = Object.keys(data.passed).find(k => !data.passed[k]) ?? 'P8'
  const row = data.rows.findIndex(([order]) => order === '52')
  const view = store => data.views.findIndex(([n,b,task,s]) =>
    n === 6 && b === 2 && task === 'withdraw' && s === store)
  const maximum = view('max'), log = view('log')
  const guess = data.guesses.findIndex(([n,task]) => n === 6 && task === 'withdraw')
  for (const index of [row, maximum, log, guess]) assert.ok(index >= 0)

  const cases = [
    ['seal', r => { r.seal = '' }],
    // Same active IDs, different order. A set check cannot detect this change.
    ['results.rows[' + row + '][0]', r => { r.rows[row][0] = '25' }],
    ['results.rows[' + row + '][1]', r => { r.rows[row][1] = '25' }],
    ['results.rows[' + row + '][2]', r => { r.rows[row][2] = '53' }],
    ['results.rows[' + row + '][3]', r => { r.rows[row][3]++ }],
    ['results.rows[' + row + '][4]', r => { r.rows[row][4] = 0 }],
    ['results.rows[' + row + '][5]', r => { r.rows[row][5] = 2 }],
    // Both changes below preserve their totals while changing the explanation.
    ['results.views[' + maximum + '][5]', r => {
      r.views[maximum][5]--
      r.views[maximum][6]++
    }],
    ['results.guesses[' + guess + '][2]', r => {
      r.guesses[guess][2]++
      r.guesses[guess][3]--
    }],
    ['results.views[' + log + '][7]', r => { r.views[log][7]-- }],
    ['results.views[' + log + '][8]', r => { r.views[log][8]++ }],
    ['results.controls[2][1]', r => { r.controls[2][1]++ }],
    ['results.observed.P12', r => { r.observed.P12++ }],
    ['results.passed.' + verdict, r => { r.passed[verdict] = !r.passed[verdict] }],
    ['results.rows', r => { r.rows.pop() }],
  ]
  for (const [field, change] of cases) {
    await t.test('rejects a change at ' + field, () => {
      const forged = JSON.parse(original)
      change(forged)
      rejected(audit(JSON.stringify(forged) + '\n'), field + ':')
    })
  }
  await t.test('rejects a duplicate field even if the last value looks correct', () => {
    rejected(audit(original.replace('{', '{"seal":"wrong",')), 'duplicate JSON key')
  })
  await t.test('rejects browser drift with intact source results', () => {
    rejected(audit(original, browser + '\n'), 'evidence.js differs from verified results')
  })
})
