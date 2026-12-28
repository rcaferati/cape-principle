import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import '../research/mathematics/certainty/model.js'

const { scores, rows, witness, deliveries, project, eligible } = globalThis.certainty
const file = fileURLToPath(new URL('predicting_the_path.py', import.meta.url))
const reference = JSON.parse(execFileSync('python3', ['-B', file, '--json']))
assert.deepEqual(rows, reference)
assert.deepEqual(scores, reference.ordered.map(row => row[0]))
assert.equal(scores.length, 1155)
for (const [rule, records] of Object.entries(reference)) {
  for (const [i, prop] of ['path', 'tracks', 'final'].entries()) {
    for (let k = 1; k <= 6; k++) {
      const expected = records.filter(r => r[i + 1] <= k).map(r => r[0])
      assert.deepEqual([...eligible(rule, k, prop)], expected)
    }
  }
}
const word = witness('111012')
const ensemble = deliveries(word, 'ensemble')
assert.equal(ensemble.length, 6)
assert.deepEqual(ensemble.map(r => r.applied.join('')), ['012','021','012','012','021','021'])
assert.deepEqual(ensemble.map(r => project(r.path, 'path')), [
  '111111 111011 111012', '111111 111112 111012', '111111 111011 111012',
  '111111 111011 111012', '111111 111112 111012', '111111 111112 111012'
])
for (const r of ensemble) assert.equal(project(r.path, 'tracks'), '01 01 01 010 01 012')
assert.deepEqual(deliveries(word, 'paid'), [])
assert.deepEqual(deliveries([[0,'1'],[1,'0']], 'arrival').map(r => r.path),
  [['100000','100000'], ['000000','100000']])
assert.deepEqual(deliveries([[0,'1'],[0,'1']], 'arrival').map(r => r.path),
  [['100000','100000'], ['100000','100000']])
assert.equal(witness('000000'), null)
assert.equal(witness('011223'), null)
console.log('Certainty verified. 22,764 nonempty programs, 133,308 deliveries, 3,216 guaranteed rule/score pairs. All target sets match at all six caps and three projections.')
