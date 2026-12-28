import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { inventory } from './inventory.mjs'

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'cape-check-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

test('local tools stay outside the study inventory and fail a release check', t => {
  const dir = fixture(t)
  writeFileSync(join(dir, 'README.md'), 'study')
  const clean = inventory(dir, true)
  assert.deepEqual(clean.errors, [])
  assert.deepEqual([...clean.files], [join(dir, 'README.md')])
  mkdirSync(join(dir, 'node_modules'))
  writeFileSync(join(dir, 'node_modules', 'README.md'), '[external dependency](missing)')
  mkdirSync(join(dir, '__pycache__'))
  writeFileSync(join(dir, '.DS_Store'), '')
  assert.deepEqual(inventory(dir, false), clean)
  const dirty = inventory(dir, true)
  for (const name of ['node_modules', '__pycache__', '.DS_Store'])
    assert.ok(dirty.errors.includes('Local artifact ' + name))
})

test('private inputs are rejected in both modes, even with a log extension', t => {
  const dir = fixture(t)
  const names = ['.env.local', '.env.log', 'private.key', 'example-firebase-adminsdk-test.json']
  for (const name of names) writeFileSync(join(dir, name), '')
  for (const release of [false, true]) {
    const { files, errors } = inventory(dir, release)
    assert.equal(files.size, 0)
    for (const name of names) assert.ok(errors.includes('Local artifact ' + name))
  }
})

test('an export cannot include a worktree pointer or Git history', t => {
  for (const asDirectory of [false, true]) {
    const dir = fixture(t)
    const git = join(dir, '.git')
    if (asDirectory) mkdirSync(git)
    else writeFileSync(git, 'gitdir: elsewhere')
    assert.deepEqual(inventory(dir, false).errors, [])
    assert.deepEqual(inventory(dir, true).errors, ['Local artifact .git'])
  }
})

test('study checks explain missing or invalid tools before running a fixture', t => {
  const dir = fixture(t)
  const runner = fileURLToPath(new URL('./extended.py', import.meta.url))
  const reject = (code, mode, hint, settings = {}) => {
    const result = spawnSync('python3', ['-IB', runner, code, mode], {
      cwd: dir, encoding: 'utf8', env: { PATH: process.env.PATH, ...settings }
    })
    assert.equal(result.status, 1, result.error?.message)
    assert.equal(result.stdout, '')
    assert.match(result.stderr, hint)
    assert.doesNotMatch(result.stderr, /Traceback/)
  }
  reject('S01', '--browser', /^Set PLAYWRIGHT_ENTRY /)
  reject('S01', '--browser', /^Set CHROME_PATH /, { PLAYWRIGHT_ENTRY: runner, CHROME_PATH: dir })
  reject('S06.4', '--browser', /^No browser harness/)
  reject('E01', '--native', /^No additional compiler check/)
  reject('S05', '--native', /^Set S063_TYPESCRIPT /)
  mkdirSync(join(dir, 'lib'))
  writeFileSync(join(dir, 'lib', 'typescript.js'), '')
  writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'typescript', version: '5.9.2' }))
  const ts = { S063_TYPESCRIPT: '.' }
  reject('S06.3', '--native', /^Set TIKTOKEN_ROOT /, ts)
  reject('S07', '--native', /^Set KOKA /, ts)
  reject('S14', '--native', /^KOKA does not match/, { ...ts, KOKA: process.execPath })
})
