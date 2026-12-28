import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

// Exercise the actual functions used by the offline page.
const html = readFileSync(new URL('index.html', import.meta.url), 'utf8')
const source = html.split('<script id="model">')[1].split('</script>')[0]
const page = {}
runInNewContext(source, page)

// Independently enumerate all legal continuations from the accidental mark.
for (const undo of [false, true]) {
  const minimum = Array(64).fill(Infinity)
  function visit(print, spent) {
    if (spent >= minimum[print]) return
    minimum[print] = spent
    if (undo && spent === 1) visit(0, 2)
    for (let stamp = 1; stamp < 64; stamp *= 2) {
      if (!(print & stamp)) visit(print + stamp, spent + 1)
    }
  }
  visit(1, 1)
  for (let target = 0; target < 64; target++) {
    assert.equal(page.cost(target, undo), minimum[target])
  }
  for (let budget = 1; budget <= 7; budget++) {
    assert.equal(page.coverage(budget, undo), minimum.filter(cost => cost <= budget).length)
  }
}
console.log('Verified 128 minimum costs and 14 coverage counts.')
