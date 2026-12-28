import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { format } from 'node:util'
import { at, inputs, read, sha, verifyLock } from './lock.mjs'

const original = name => at('../../archives/observatory/' + name)
const records = ['freeze.sha256', 'lock.json', 'run-start.json', 'results.json', 'receipt.json']

function checkOriginal(bytes = name => readFileSync(at(name))) {
  const manifest = readFileSync(original('evidence.sha256'), 'utf8')
  assert.equal(sha(manifest), '185c9759b2874772365016f9961d614950c64454245a199e14cba89576ef49b8')
  const hashes = new Map(manifest.trim().split('\n').map(line => line.split('  ').reverse()))
  for (const name of [...records, ...inputs]) {
    const saved = readFileSync(original(name))
    if (records.includes(name)) assert.equal(sha(saved), hashes.get(name), 'Archived ' + name)
    assert.ok(saved.equals(bytes(name)), 'Changed original ' + name)
  }
  verifyLock() // authenticates the five inputs against the preserved freeze manifest
}

// A crash can also exit 1. Require the complete collector output, including its
// final summary and diagnostic, against the archived observations and receipt.
function checkReplay(run) {
  assert.ifError(run.error)
  assert.equal(run.signal, null)
  assert.equal(run.status, 1)
  const { observed } = JSON.parse(read('results.json'))
  const { errors } = JSON.parse(read('receipt.json'))
  const predicted = JSON.parse(read('predictions.json'))
  assert.deepEqual(errors, [{ name: 'reasoning', actual: observed.reasoning, predicted: predicted.reasoning }])
  const { at: ticks, forcedSums, optionalPairsAtCapTwo } = predicted.reasoning
  assert.deepEqual([ticks[3], forcedSums[3][0], optionalPairsAtCapTwo[3][0]], [12, 96, 96])
  forcedSums[3][0] = optionalPairsAtCapTwo[3][0] = 72
  assert.deepEqual(observed, predicted)
  assert.equal(run.stdout, JSON.stringify(observed, null, 2) + '\nObservatory · 1 discrepancies\n')
  assert.equal(run.stderr, format(errors) + '\n')
}

test('Observatory reproduces only the frozen 12-tick miss (96 predicted, 72 observed in both cells)', () => {
  checkOriginal()
  const run = spawnSync(process.execPath, ['run.mjs', '--check'], {
    cwd: at('.'), encoding: 'utf8', env: { ...process.env, FORCE_COLOR: '0' }
  })
  checkReplay(run)
  for (const change of [
    { status: 0 }, { status: 2 }, { signal: 'SIGTERM' }, { stdout: '', stderr: 'Error' },
    { stdout: run.stdout.replace('72', '73') }, { stderr: run.stderr + 'unexpected failure' }
  ]) assert.throws(() => checkReplay({ ...run, ...change }), assert.AssertionError)
})

test('even a synchronized shift of start and receipt times invalidates the original record', () => {
  const shifted = name => Buffer.from(read(name).replace('17:47:57.602Z', '17:47:57.601Z'))
  assert.throws(() => checkOriginal(shifted), /Changed original run-start.json/)
  assert.throws(() => checkOriginal(name => name === 'receipt.json' ? shifted(name) : readFileSync(at(name))),
    /Changed original receipt.json/)
})
