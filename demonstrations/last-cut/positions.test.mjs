import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {extract, moves} from './silk.mjs'
import {at, inputs, sha, verifyLock} from './lock.mjs'

test('the original edition, sealed inputs and first-run records remain intact', () => {
  const archived = name => readFileSync(at('../../archives/last-cut/' + name))
  const manifest = archived('evidence.sha256')
  assert.equal(sha(manifest), 'ecb8edbcd4a4e5ea6a1ad6de6b2aa4bcdf30f749fc481b14632aeb90fa7d7d44')
  for (const line of manifest.toString().trim().split('\n')) {
    const [digest, name] = line.split('  ')
    assert.equal(sha(archived(name)), digest, 'Changed archive file ' + name)
  }
  for (const name of [...inputs, 'freeze.sha256', 'lock.json', 'run-start.json', 'results.json', 'receipt.json']) {
    assert.ok(archived(name).equals(readFileSync(at(name))), 'Changed original ' + name)
  }
  verifyLock()
})

// Number each original metre. A cut breaks an existing adjacency between
// a delivered cell and a retained cell. Gaps from previous cuts stay gaps.
function pieces(cells) {
  const runs = []
  for (const cell of cells) {
    if (runs.at(-1)?.at(-1) !== cell - 1) runs.push([])
    runs.at(-1).push(cell)
  }
  return runs.sort((a, b) => a.length - b.length)
}

function placements(cells, size) {
  const out = []
  for (const [i, piece] of pieces(cells).entries()) {
    for (let x = 0; x + size <= piece.length; x++) {
      const taken = new Set(piece.slice(x, x + size))
      const cuts = cells.filter((m, j) => cells[j+1] === m+1 && taken.has(m) !== taken.has(m+1)).length
      const left = cells.filter(m => !taken.has(m))
      out.push({i, x, cuts, left, stock: pieces(left).map(run => run.length)})
    }
  }
  return out
}

function check(cells, size, enumerate = moves) {
  const stock = pieces(cells).map(run => run.length)
  const expected = placements(cells, size)
  const actual = enumerate(stock, size)
  const indexed = new Map(actual.map(m => [[m.i, m.x].join(), m]))
  assert.equal(actual.length, expected.length)
  for (const {i, x, cuts, stock: remaining} of expected) {
    const where = `stock ${stock.join('+')}, strip ${i}, offset ${x}, length ${size}`
    assert.deepEqual(indexed.get([i, x].join()), {i, x, cuts, stock: remaining}, where)
    assert.deepEqual(extract(stock, i, x, size), {cuts, stock: remaining}, where)
  }
  return expected
}

const roll = length => Array.from({length}, (_, i) => i)

test('all 468 starts and 4,632 second placements agree with original metre coordinates', () => {
  let starts = 0, seconds = 0, workshop = 0
  for (let L = 10; L <= 18; L++) for (let b = 1; b <= 4; b++) {
    for (const first of check(roll(L), 2)) {
      starts++
      const count = check(first.left, b).length
      seconds += count
      if (L === 12 && b === 2) workshop += count
    }
  }
  assert.deepEqual([starts, seconds, workshop], [468, 4632, 90])
})

test('swapping mirrored interior placements preserves stock totals but fails the position check', () => {
  const cells = roll(12).filter(m => m !== 3 && m !== 4)
  const swap = (stock, size) => moves(stock, size).map(m =>
    m.i === 1 ? {...m, x: [0, 2, 1, 4, 3, 5][m.x]} : m)
  const summary = enumerate => enumerate([3, 7], 2).map(m => [m.cuts, ...m.stock].join()).sort()
  assert.deepEqual(summary(swap), summary(moves))
  assert.throws(() => check(cells, 2, swap), /stock 3\+7, strip 1, offset 1, length 2/)
})
