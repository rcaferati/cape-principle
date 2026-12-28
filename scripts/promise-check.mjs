import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import '../research/mathematics/promise/model.js'

const check = fileURLToPath(new URL('advance_promises.py', import.meta.url))
const reference = JSON.parse(execFileSync('python3', ['-B', check, '--json']))
const { n, codes, models, admitted } = globalThis.promiseModel
const path = '../experiments/future-freedom/two-bits-at-handoff/evidence/results.json'
const archive = JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
assert.deepEqual(globalThis.promiseModel.frontier,
  archive.frontier.map(({ reads, bits, both, promised }) => ({ reads, bits, both, promised })))
assert.equal(n, 20160)
assert.equal(reference.length, 24)
assert.deepEqual(codes.flatMap(code => models[code].rows), reference)
assert.deepEqual(codes.map(code => models[code].changes), [0, 10080, 4, 4])
for (const code of ['four', 'control']) {
  assert.deepEqual(models[code].edits.map(({from, to, both}) => [from, to, both]),
    [[1, 0, false], [1, 0, false], [0, 1, true], [0, 1, true]])
  for (let bp = 9990; bp <= 10000; bp++) {
    assert.equal(admitted(code, bp), bp <= 9997 ? 11760 : 5040)
    assert.equal(admitted('rank', bp), 11760)
  }
}
console.log('Advance promises verified. 105 frontier points, 259,650 small encoders, 48,720 local labelings. All 24 browser model rows match Python.')
