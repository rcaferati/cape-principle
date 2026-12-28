// Count subsets analytically without importing the search or its outputs as code.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const results = JSON.parse(readFileSync(new URL('results.json', import.meta.url), 'utf8'))
// The number of ways to select exactly k of the other five cells, k = 0..5.
const chooseFive = [1, 5, 10, 10, 5, 1]
function upTo(limit) {
  return chooseFive.reduce((sum, ways, k) => sum + (k <= limit ? ways : 0), 0)
}

assert.equal(results.length, 7)
for (let budget = 1; budget <= 7; budget++) {
  const keep = upTo(budget - 1)
  const erase = upTo(budget - 2)
  assert.deepEqual(results[budget - 1], { budget, withoutUndo: keep, withUndo: keep + erase })
}
console.log('Verified 14 counts by splitting targets into those with and without A.')
