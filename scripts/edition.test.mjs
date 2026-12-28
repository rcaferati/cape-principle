import assert from 'node:assert/strict'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative } from 'node:path'
import { test } from 'node:test'
import { root } from './collection.mjs'
import { verifyEvidence } from './evidence.mjs'
import { inventory } from './inventory.mjs'

test('the published inventory rejects missing, altered and unregistered evidence', t => {
  const dir = mkdtempSync(join(tmpdir(), 'cape-evidence-'))
  t.after(() => rmSync(dir, {recursive: true, force: true}))
  const {files, errors} = inventory(root, false)
  assert.deepEqual(errors, [])
  for (const file of files) {
    const dest = join(dir, relative(root, file))
    mkdirSync(dirname(dest), {recursive: true})
    copyFileSync(file, dest)
  }
  const verify = () => verifyEvidence(dir, inventory(dir, true).files)
  const before = verify()
  const manifest = 'scripts/adaptations.json'
  const ledger = JSON.parse(readFileSync(join(dir,manifest)))
  const study = 'experiments/verification/s06-3-distinct-decisions/evidence/'
  const check = (name, value) => {
    const path = join(dir, name)
    if (value === undefined) rmSync(path)
    else writeFileSync(path, value)
    assert.throws(verify, error => error.message.endsWith(name), name)
    copyFileSync(join(root,name), path)
  }
  check(study + 'predictions.json')
  for (const name of [
    'demonstrations/conductor/predictions.json', 'demonstrations/conductor/results.json',
    'scripts/evidence.sha256', study + 'freeze.sha256', study + 'toolchain.mjs',
    'scripts/extended.py', 'scripts/reproduce.mjs',
    'docs/series/adversarial/source/README.md.adapted',
    'demonstrations/printing-house/provenance/initial/check-pages.mjs.adapted'
  ]) check(name, Buffer.concat([readFileSync(join(dir,name)), Buffer.from('\n')]))

  // Changing a permitted digest must fail at the inventory itself.
  ledger.adapted[study+'toolchain.mjs'].sha256 = '0'.repeat(64)
  check(manifest, JSON.stringify(ledger))
  for (const name of [ledger.withheld[0], study+'edition.json']) {
    const path = join(dir, name)
    mkdirSync(dirname(path), {recursive: true})
    writeFileSync(path, '{}')
    assert.throws(verify, error => error.message.endsWith(name), name)
    rmSync(path)
  }
  assert.deepEqual(verify(), before)
})
