// Independent certificate checker. The only model inputs are the reported
// distances and witness paths. No search or transition helpers are imported.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const modes = ['swap', 'move', 'both']

// A transposition splits or joins two cycles. Splitting each cycle down to
// singleton cycles attains n minus the number of cycles, including fixed points.
function swapDistance(start, target) {
  const seen = new Set()
  let cycles = 0
  for (const card of start) {
    if (seen.has(card)) continue
    cycles++
    for (let x = card; !seen.has(x); x = target[start.indexOf(x)]) seen.add(x)
  }
  return start.length - cycles
}

// The untouched cards must be an increasing subsequence of the target.
// Keep a longest one and insert every other card once in its target gap.
function moveDistance(target) {
  const lengths = Array(target.length).fill(1)
  for (let j = 1; j < target.length; j++) {
    for (let i = 0; i < j; i++) {
      if (target[i] < target[j]) lengths[j] = Math.max(lengths[j], lengths[i] + 1)
    }
  }
  return target.length - Math.max(...lengths)
}

// Replay by tracing each destination slot back to its source slot.
function replay(start, target, mode, path, cost) {
  const label = mode + ' → ' + target
  assert.ok(Array.isArray(path), label + ' needs a path')
  assert.equal(path.length, cost, label + ' length')
  let cards = start
  for (const {kind, from, to, state} of path) {
    assert.ok(kind === 'swap' || kind === 'move', label + ' unknown operation')
    assert.ok(mode === 'both' || mode === kind, label + ' forbidden operation')
    for (const index of [from, to])
      assert.ok(Number.isInteger(index) && index >= 0 && index < start.length, label + ' invalid slot')
    assert.notEqual(from, to, label + ' no-op')
    let next = ''
    for (let i = 0; i < cards.length; i++) {
      if (i === to) next += cards[from]
      else if (kind === 'swap') next += cards[i === from ? to : i]
      else if (from <= i && i < to) next += cards[i + 1]
      else if (to < i && i <= from) next += cards[i - 1]
      else next += cards[i]
    }
    assert.equal(state, next, label + ' intermediate state')
    cards = next
  }
  assert.equal(cards, target, label + ' destination')
}

// A label starting at zero that increases by at most one along every
// edge is a lower bound on the cost of reaching that vertex. Replaying a
// witness of exactly that length above gives the matching upper bound.
function checkEdges(labels) {
  let edges = 0
  for (const [s, cost] of labels) {
    function check(cards) {
      const neighbor = cards.join('')
      if (!(Math.abs(labels.get(neighbor) - cost) <= 1))
        assert.fail('Combined distance violates the unit edge bound for ' + s + ' → ' + neighbor)
      edges++
    }
    for (let i = 0; i < s.length - 1; i++) {
      for (let j = i + 1; j < s.length; j++) {
        const swapped = [...s]
        swapped[i] = s[j]
        swapped[j] = s[i]
        check(swapped)
        // Moving one place is the same transition as an adjacent swap.
        // Longer moves rotate the closed interval left or right by one.
        if (j > i + 1) {
          const forward = [...s], backward = [...s]
          forward.splice(j, 0, forward.splice(i, 1)[0])
          backward.splice(i, 0, backward.splice(j, 1)[0])
          check(forward)
          check(backward)
        }
      }
    }
  }
  return edges
}

export function verify(model, n) {
  assert.ok(Number.isInteger(n) && n >= 2 && n <= 8, 'Expected 2 through 8 cards')
  const start = 'ABCDEFGH'.slice(0, n)
  let targets = 1
  for (let k = 2; k <= n; k++) targets *= k
  const result = model.experiment(n)
  assert.equal(result.n, n)
  assert.equal(result.start, start)
  assert.equal(result.rows.length, targets, 'Expected n! targets')
  const labels = new Map()
  for (const row of result.rows) {
    const {target, swap, move, both} = row
    assert.equal(typeof target, 'string')
    assert.equal([...target].sort().join(''), start, 'Invalid permutation')
    assert.ok(!labels.has(target), 'Duplicate target ' + target)
    assert.equal(swap, swapDistance(start, target), 'Swap cycle count for ' + target)
    assert.equal(move, moveDistance(target), 'Move subsequence length for ' + target)
    assert.ok(Number.isInteger(both) && both >= 0 && both <= Math.min(swap, move),
      'Invalid combined cost for ' + target)
    labels.set(target, both)
    for (const mode of modes) replay(start, target, mode, model.path(n, mode, target), row[mode])
  }
  assert.equal(labels.size, targets)
  assert.equal(labels.get(start), 0)
  const edges = checkEdges(labels)
  assert.equal(edges, targets * (n - 1) * (3 * n - 4) / 2)
  return {n, targets, paths: targets * modes.length, edges}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {default: model} = await import('./model.js')
  for (let n = 2; n <= 8; n++) console.log(JSON.stringify(verify(model, n)))
}
