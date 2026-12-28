// Each corruption is made in a disposable copy. Keep the browser payload in
// sync with a forged result so a simple byte comparison cannot catch it.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'

const source = name => new URL(name, import.meta.url)
const text = name => readFileSync(source(name), 'utf8')
const original = text('results.json')
const browser = text('evidence.js')

test('Independent E01 audit checks content as well as agreement between files', async t => {
  const scratch = mkdtempSync(join(tmpdir(), 'cape-e01-audit-'))
  t.after(() => rmSync(scratch, { recursive: true, force: true }))
  const path = name => join(scratch, name)
  const inputs = text('freeze.sha256').trim().split('\n').map(line => line.split('  ')[1])
  for (const name of ['lock.mjs', 'freeze.sha256', 'results.json', 'evidence.js', ...inputs]) {
    assert.match(name, /^[\w.-]+$/)
    copyFileSync(source(name), path(name))
  }
  function verify() {
    const run = spawnSync('python3', ['-B', 'verify.py'], { cwd: scratch, encoding: 'utf8' })
    assert.ifError(run.error)
    assert.equal(run.signal, null, run.stderr)
    return run
  }
  function rejects(reason) {
    const run = verify()
    assert.equal(run.status, 1, run.stdout)
    assert.ok(run.stderr.includes('ValueError: ' + reason), run.stderr)
  }
  const good = verify()
  assert.equal(good.status, 0, good.stderr)
  assert.deepEqual(JSON.parse(good.stdout).misses, ['P7'])

  const changes = [
    // Reverse trace order, keeping the multiset and aggregate statistics.
    ['cells[0].rows[0]', r => r.cells[0].rows.reverse()],
    ['cells[11].metrics.early.views[1].h', r => { r.cells[11].metrics.early.views[1].h += 0.001 }],
    ['cells[10].metrics.late.views[2].lost', r => { r.cells[10].metrics.late.views[2].lost -= 0.001 }],
    ['cells[11].probes[2].ambiguous', r => { r.cells[11].probes[2].ambiguous++ }],
    // This pair really does diverge. A lexicographically earlier witness exists.
    ['cells[11].probes[8].witness.a', r => {
      Object.assign(r.cells[11].probes[8].witness, { a: '31', b: '32' })
    }],
    ['cells[10].controls.regress.history', r => { r.cells[10].controls.regress.history++ }],
    ['scores[6].pass', r => { r.scores[6].pass = true }],
  ]
  for (const [field, change] of changes) {
    await t.test('rejects forged ' + field, () => {
      const copy = JSON.parse(original)
      change(copy)
      const raw = JSON.stringify(copy)
      writeFileSync(path('results.json'), raw + '\n')
      writeFileSync(path('evidence.js'), 'window.E01=' + raw + ';\n')
      rejects('results.' + field + ':')
    })
  }
  await t.test('rejects browser-only drift', () => {
    writeFileSync(path('results.json'), original)
    writeFileSync(path('evidence.js'), browser + '\n')
    rejects('browser evidence differs')
  })
  await t.test('rejects a changed forecast even with intact results', () => {
    writeFileSync(path('evidence.js'), browser)
    writeFileSync(path('predictions.json'), text('predictions.json') + '\n')
    rejects('frozen input changed: predictions.json')
  })
})
