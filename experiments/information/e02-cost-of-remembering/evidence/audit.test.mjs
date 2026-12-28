// Forge both evidence files together so a cross-file comparison alone cannot
// catch a damaged record. The frozen verifier and manifest stay in place.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const local = name => fileURLToPath(new URL(name, import.meta.url))

test('Independent E02 verifier rejects corrupted evidence at the affected field', async t => {
  const original = readFileSync(local('results.json'), 'utf8')
  const browser = readFileSync(local('evidence.js'), 'utf8')
  const scratch = mkdtempSync(join(tmpdir(), 'cape-e02-audit-'))
  t.after(() => rmSync(scratch, { recursive: true, force: true }))

  function audit(raw, script = 'window.E02=' + raw.trimEnd() + ';\n') {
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
  const { misses, totals } = JSON.parse(baseline.stdout)
  assert.equal(totals, 2160 * 3 * 33)
  const verdict = misses[0] ?? 'P8'
  const cases = [
    ['seal', r => { r.seal = '' }],
    // Swap two inputs, preserving both the set of revisions and its final ranks.
    ['results.logs[5].values[0]', r => {
      const a = r.logs[5].values
      ;[a[0], a[1]] = [a[1], a[0]]
    }],
    ['results.logs[5].steps[4].update[1][2]', r => { r.logs[5].steps[4].update[1][2]-- }],
    ['results.logs[2].steps[3].answers[1][2]', r => { r.logs[2].steps[3].answers[1][2] = 0 }],
    ['results.curves[240][8][19]', r => { r.curves[240][8][19]++ }],
    ['results.curves[0][10][1]', r => { r.curves[0][10][1] = -1 }],
    ['results.controls[2][1]', r => { r.controls[2][1]++ }],
    ['results.observed.P8', r => { r.observed.P8++ }],
    ['results.passed.' + verdict, r => { r.passed[verdict] = !r.passed[verdict] }],
    ['results.curves', r => { r.curves.pop() }],
  ]
  for (const [field, change] of cases) {
    await t.test('rejects a change at ' + field, () => {
      const forged = JSON.parse(original)
      change(forged)
      rejected(audit(JSON.stringify(forged) + '\n'), field + ':')
    })
  }
  await t.test('rejects a duplicate field even if the last value looks correct', () => {
    const duplicate = original.replace('{', '{"seal":"wrong",')
    rejected(audit(duplicate), 'duplicate JSON key')
  })
  await t.test('rejects browser drift with intact source results', () => {
    rejected(audit(original, browser + '\n'), 'evidence.js differs from verified results')
  })
})
