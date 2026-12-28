// Cross-check the actual browser code, then score the locally frozen predictions.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import '../research/mathematics/observation/model.js'

const protocol = new URL('../research/mathematics/observation/predictions.md', import.meta.url)
assert.equal(createHash('sha256').update(readFileSync(protocol)).digest('hex'),
  '860e1f0a0a76898d24be39b7db89dfe2b8d249d202156f74d3cb16f779f12fab', 'X05 prediction record')
const enumerate = fileURLToPath(new URL('observation_window.py', import.meta.url))
const expected = JSON.parse(execFileSync('python3', ['-B', enumerate, '--json']))
const grid = []
const rows = []
for (let n = 1; n <= 8; n++) for (let fee = 0; fee <= 4; fee++) for (let b = 1; b <= 10; b++) {
  const result = globalThis.observationWindow.compare(n, fee, b)
  const where = [n, fee, b]
  assert.equal(result.total, 2 ** (n + 1))
  assert.equal(Boolean(result.receipt), b >= fee + 2)
  grid.push({ n, fee, b, ...result })
  for (const s of [result.reads, result.receipt].filter(Boolean)) {
    const row = [...where, s.name, s.delivered, s.both, s.byObservation, s.byCall]
    assert.deepEqual(row, expected[rows.length], 'Transcript mismatch at ' + [...where, s.name])
    rows.push(row)
  }
}
assert.equal(rows.length, expected.length)
assert.equal(rows.length, 680)

let paired = 0, flips = 0, paidCheckpoints = 0, checkpoints = 0
for (const { n, fee, b, total, reads, receipt } of grid) {
  const at = ' at ' + [n, fee, b].join('/')
  for (const s of [reads, receipt].filter(Boolean)) {
    assert.ok(s.both * 2 <= s.delivered && s.delivered <= 2 * total, 'P ≤ A' + at)
    for (const curve of [s.byObservation, s.byCall]) {
      checkpoints += curve.length
      assert.ok(curve.every((q, i) => q >= (curve[i - 1] ?? 0) && q <= s.both), 'Q order' + at)
      assert.equal(curve.at(-1), s.both, 'terminal Q' + at)
    }
  }
  assert.equal(reads.byCall[0] === total, b >= n + 2, 'universal reads' + at)
  if (!receipt) continue
  paired++
  assert.equal(receipt.byCall[0] === total, n === 1 || b >= fee + 3, 'universal receipt' + at)
  if (b === fee + 2) assert.equal(receipt.both, total / 2 + 2, 'count alone' + at)
  const difference = receipt.both - reads.both
  const first = receipt.byObservation[1] - reads.byObservation[1]
  const flip = difference * first < 0
  assert.equal(flip, n >= 3 && fee >= 1 && fee < n && b === fee + 2, 'first observation' + at)
  if (flip) {
    flips++
    assert.equal(first, 2, 'receipt lead' + at)
    assert.ok(reads.delivered > receipt.delivered, 'delivery' + at)
  }
  for (let c = 0; c <= b; c++) {
    paidCheckpoints++
    assert.ok(difference * (receipt.byCall[c] - reads.byCall[c]) >= 0, 'call ' + c + at)
  }
  if (n === 2 && fee === 1 && b === 3) {
    assert.deepEqual([reads.byCall[2], receipt.byCall[2]], [4, 0])
    assert.deepEqual([reads.byCall[3], receipt.byCall[3]], [6, 6])
  }
}
assert.equal(flips, 21)
assert.equal(paired, 280)
console.log('X05 verified.', grid.length, 'settings,', rows.length, 'schedules,', checkpoints,
  'checkpoints.', paired, 'pairs,', flips, 'first-observation reversals, none at',
  paidCheckpoints, 'matched call checkpoints.')
