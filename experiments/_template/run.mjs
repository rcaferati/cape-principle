// Grow the set of possible prints one action at a time. Stopping is free.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

function count(budget, undo) {
  const prints = new Set(['A']) // The accidental stamp is action 1.
  for (let action = 2; action <= budget; action++) {
    const previous = [...prints]
    if (undo && action === 2) prints.add('')
    for (const print of previous) {
      for (const cell of 'ABCDEF') {
        if (!print.includes(cell)) prints.add([...print, cell].sort().join(''))
      }
    }
  }
  return prints.size
}

const rows = [1, 2, 3, 4, 5, 6, 7].map(budget => ({
  budget, withoutUndo: count(budget, false), withUndo: count(budget, true)
}))

if (process.argv.length === 2) {
  console.log(JSON.stringify(rows, null, 2))
} else {
  assert.deepEqual(process.argv.slice(2), ['--check'], 'Usage: node run.mjs [--check]')
  const saved = JSON.parse(readFileSync(new URL('results.json', import.meta.url), 'utf8'))
  assert.deepEqual(rows, saved)
  console.log('Replay matches all seven saved comparisons.')
}
