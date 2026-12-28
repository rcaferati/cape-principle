// Independent forward replay. The only model inputs are the reported rows,
// budget summaries and category labels. No 10A solver or action code is used.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const tools = ['swap', 'move', 'both']

function initial(start) {
  return { reached: new Set([start]), frontier: [start] }
}

// Reached is cumulative, so a shorter plan stays legal at a higher budget.
// Only new states need expansion. All outgoing actions from older states
// were already tried. Try adjacent moves too, and let the set remove duplicates.
function advance(layer, tool) {
  const next = []
  function record(cards) {
    const target = cards.join('')
    if (layer.reached.has(target)) return
    layer.reached.add(target)
    next.push(target)
  }
  for (const state of layer.frontier) {
    const cards = [...state]
    for (let i = 0; i < cards.length; i++) {
      if (tool !== 'move') {
        for (let j = i + 1; j < cards.length; j++) {
          cards[i] = state[j]
          cards[j] = state[i]
          record(cards)
          cards[i] = state[i]
          cards[j] = state[j]
        }
      }
      if (tool !== 'swap') {
        const [lifted] = cards.splice(i, 1)
        for (let j = 0; j < state.length; j++) {
          if (j === i) continue
          cards.splice(j, 0, lifted)
          record(cards)
          cards.splice(j, 1)
        }
        cards.splice(i, 0, lifted)
      }
    }
  }
  layer.frontier = next
}

function category(layers, target) {
  const swap = layers.swap.reached.has(target)
  const move = layers.move.reached.has(target)
  if (!layers.both.reached.has(target)) {
    assert.ok(!swap && !move, 'A single-tool plan must also work with both tools')
    return 'out'
  }
  if (swap && move) return 'either'
  if (swap) return 'swapOnly'
  if (move) return 'moveOnly'
  return 'mixed'
}

export function verify(model, n) {
  assert.ok(Number.isInteger(n) && n >= 2 && n <= 8, 'Expected 2 through 8 cards')
  const start = 'ABCDEFGH'.slice(0, n)
  let targets = 1
  for (let i = 2; i <= n; i++) targets *= i

  const result = model.experiment(n)
  assert.equal(result.n, n)
  assert.equal(result.start, start)
  assert.equal(result.rows.length, targets, 'Expected n! target orders')
  assert.equal(result.budgets.length, n, 'Expected budgets 0 through n−1')
  const distinct = new Set()
  for (const row of result.rows) {
    assert.equal(typeof row.target, 'string')
    assert.equal([...row.target].sort().join(''), start, 'Invalid permutation')
    assert.ok(!distinct.has(row.target), 'Duplicate target ' + row.target)
    distinct.add(row.target)
    for (const tool of tools) {
      assert.ok(Number.isInteger(row[tool]) && row[tool] >= 0 && row[tool] < n,
        'Invalid ' + tool + ' distance to ' + row.target)
    }
  }

  const layers = Object.fromEntries(tools.map(tool => [tool, initial(start)]))
  let memberships = 0
  for (let b = 0; b < n; b++) {
    const summary = result.budgets[b]
    assert.equal(summary.b, b)
    const label = n + ' cards, budget ' + b
    for (const tool of tools) {
      const layer = layers[tool]
      if (b > 0) advance(layer, tool)
      const previous = b === 0 ? 0 : result.budgets[b - 1].reach[tool]
      assert.equal(summary.reach[tool], layer.reached.size, label + ' ' + tool + ' reach')
      assert.equal(summary.added[tool], layer.frontier.length, label + ' ' + tool + ' added')
      assert.equal(summary.reach[tool], previous + summary.added[tool], label + ' cumulative reach')
      if (b === n - 1) assert.equal(layer.reached.size, targets, label + ' saturation')
      for (const row of result.rows) {
        if (layer.reached.has(row.target) !== (row[tool] <= b))
          assert.fail(label + ' ' + tool + ' membership for ' + row.target)
        memberships++
      }
    }

    const counts = { either: 0, swapOnly: 0, moveOnly: 0, mixed: 0, out: 0 }
    for (const row of result.rows) {
      const expected = category(layers, row.target)
      if (model.group(row, b) !== expected) assert.fail(label + ' group for ' + row.target)
      counts[expected]++
    }
    assert.deepEqual(summary.groups, counts, label + ' groups')
  }
  return { n, targets, budgets: n, memberships }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {default: model} = await import('./model.js')
  for (let n = 2; n <= 8; n++) console.log(JSON.stringify(verify(model, n)))
}
