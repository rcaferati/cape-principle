import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { checkFolder, contributions, root, testFolder } from './contribution.mjs'
import { byId, records } from './collection.mjs'
import { checkF07Budget } from './f07-budget.mjs'
import { demoCommands } from './reproduce.mjs'

test('the replay schedules every inherited demonstration test exactly once', () => {
  const isTest = name => name.endsWith('.test.mjs') || /^test_.*\.py$/.test(name)
  for (const { id, path } of records.filter(r => r.scope === 'Demonstration')) {
    const scheduled = []
    for (const [program, ...args] of demoCommands(id)) {
      if (program === process.execPath && args[0] === '--test') scheduled.push(...args.slice(1))
      if (program === 'python3' && args[2] === 'unittest') scheduled.push(...args.slice(3))
      // The sealed atlas packer invokes its own test before comparing the page.
      if (args[0] === 'pack-atlas.mjs') scheduled.push('atlas.test.mjs')
    }
    assert.deepEqual(scheduled.sort(), readdirSync(join(root, path)).filter(isTest).sort(), id)
  }
})

test('F07 rejects 37 primary tokens even when the retry still fits the 40-token ceiling', () => {
  const data = JSON.parse(readFileSync(join(root, byId.get('F07').path, 'evidence/data.json'), 'utf8'))
  checkF07Budget(data)
  for (const policy of ['repeat', 'keyed']) {
    const changed = structuredClone(data)
    changed.drafts.H[policy].at(-1).tokens[0][1]++
    assert.throws(() => checkF07Budget(changed), {
      name: 'AssertionError', message: /o200k_base tokens/, expected: 36, actual: 37
    })
  }
  checkF07Budget(data)
})

function copy(t, parent) {
  const base = mkdtempSync(join(tmpdir(), 'cape contributor '))
  t.after(() => rmSync(base, { recursive: true, force: true }))
  const name = parent + (parent === 'experiments' ? '/future-freedom' : '') + '/undo-cost'
  cpSync(join(root, parent, '_template'), join(base, name), { recursive: true })
  return { base, name }
}

test('a contributor can copy each starter without registering or renumbering it', t => {
  const { base, name } = copy(t, 'demonstrations')
  const study = 'experiments/future-freedom/print-recovery'
  cpSync(join(root, 'experiments/_template'), join(base, study), { recursive: true })
  assert.deepEqual(contributions(base), [name, study])
  for (const path of contributions(base)) testFolder(path, base)
})

test('a static check does not run submitted code and requires a verifier', t => {
  const { base, name } = copy(t, 'demonstrations')
  const verifier = join(base, name, 'verify.mjs')
  writeFileSync(verifier, 'throw Error("must never run")')
  checkFolder(name, base)
  writeFileSync(verifier, '')
  assert.throws(() => checkFolder(name, base), /verify.mjs/)
})

test('an experiment must have a plan and readable results', t => {
  const { base, name } = copy(t, 'experiments')
  writeFileSync(join(base, name, 'results.json'), '{')
  assert.throws(() => checkFolder(name, base), SyntaxError)
  writeFileSync(join(base, name, 'PLAN.md'), '')
  assert.throws(() => checkFolder(name, base), /PLAN.md/)
})

test('local caches are ignored, nested Git data and reserved names are rejected', t => {
  const { base, name } = copy(t, 'demonstrations')
  mkdirSync(join(base, name, 'node_modules'))
  writeFileSync(join(base, name, '.DS_Store'), '')
  checkFolder(name, base)
  writeFileSync(join(base, name, '.git'), '')
  assert.throws(() => checkFolder(name, base), /Local artifact/)
  assert.throws(() => checkFolder('demonstrations/coverage', base), /reserved/)
})

test('the runner only accepts the two approved path shapes', () => {
  for (const name of ['../work', 'research/records', 'demonstrations/../scripts',
    'demonstrations/my--example', 'research/experiments/My Draft', '/tmp/example'])
    assert.throws(() => checkFolder(name), /Expected demonstrations/)
})
