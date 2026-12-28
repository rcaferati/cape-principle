// Deterministic reanalysis. The only write is an explicit, exclusive --save.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const here = name => new URL(name, import.meta.url)
const read = name => readFileSync(here(name))
const sha = data => createHash('sha256').update(data).digest('hex')
const count = (items, test) => items.filter(test).length
const total = 20160

function pinned(name, digest) {
  const bytes = read(name)
  assert.equal(sha(bytes), digest, name)
  return JSON.parse(bytes)
}

function* orders(prefix = '') {
  if (prefix.length === 6) {
    yield prefix
  } else {
    for (const id of '87654321') {
      if (!prefix.includes(id)) yield* orders(prefix + id)
    }
  }
}

// Codes are assigned by the builder, before it sees which branch is requested.
// The order generator puts prefixes in descending order within each suffix.
function partition(histories, reads) {
  const cells = new Map()
  for (const h of histories) {
    const key = h.leader + h.order.slice(6 - reads)
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key).push(h)
  }
  return Array.from(cells.values())
}

function decode(cells, reads, bits) {
  const k = 2 ** bits
  let withdraw = 0, audit = 0, both = 0, promised = 0, upper = 0
  const beforeRead = new Map()
  for (const group of cells) {
    upper += group.length <= k ? group.length : k - 1
    const messages = new Map()
    for (const [rank, h] of group.entries()) {
      const message = Math.min(rank, k - 1)
      if (!messages.has(message)) messages.set(message, [])
      messages.get(message).push(h)
    }
    // All members of a bucket expose exactly the same evidence at the limit.
    for (const [message, bucket] of messages) {
      const first = bucket[0]
      const w = bucket.every(h => h.second === first.second)
      const a = bucket.every(h => h.order === first.order)
      if (w) withdraw += bucket.length
      if (a) audit += bucket.length
      if (w && a) both += bucket.length
      // Before any paid read the reader sees only the public leader and tag.
      const publicKey = first.leader + '/' + message
      const early = beforeRead.get(publicKey) ?? {size: 0, safe: true}
      early.size += bucket.length
      early.safe &&= w && a
      beforeRead.set(publicKey, early)
    }
  }
  for (const {size, safe} of beforeRead.values()) if (safe) promised += size
  assert.equal(both, upper)
  assert(promised <= both && both === audit && audit <= withdraw && withdraw <= total)
  return {reads, bits, withdraw, audit, both, promised}
}

function memory() {
  const record = pinned('../explorations/Case Study 3 Energy/E03-the-cost-of-forgetting/results.json',
    '1432b1de5da73db8b163c75be02c2732fcdb23aa8cd76d5cced1db9e0316a1d9')
  const originals = new Map(record.rows.filter(r => r[0].length === 6).map(r => [r[0], r]))
  const histories = Array.from(orders(), order => {
    const [leader, second] = [...order].sort().reverse()
    assert.equal(originals.get(order)[2].slice(0, 2), leader + second)
    return {leader, second, order}
  })
  assert.equal(histories.length, total)
  assert.equal(new Set(histories.map(h => h.order)).size, total)
  assert.equal(originals.size, total)
  const cells = [], frontier = []
  for (let reads = 0; reads <= 6; reads++) {
    const groups = partition(histories, reads)
    const sizes = {}
    for (const g of groups) sizes[g.length] = (sizes[g.length] ?? 0) + 1
    const bitsForAll = Math.ceil(Math.log2(Math.max(...Object.keys(sizes).map(Number))))
    cells.push({reads, sizes, bitsForAll})
    for (let bits = 0; bits <= 14; bits++) {
      const row = decode(groups, reads, bits)
      assert.equal(row.both === total, bits >= bitsForAll)
      if (!bits) {
        assert.equal(row.withdraw, count([...originals.values()], r => r[4] <= reads))
        assert.equal(row.audit, count([...originals.values()], r => r[5] <= reads))
      }
      frontier.push(row)
    }
  }
  const five = frontier.filter(x => x.reads === 5)
  assert.deepEqual(five.slice(0, 3).map(x => [x.withdraw, x.both, x.promised]),
    [[13560, 3960, 720], [20160, 11760, 11760], [20160, 20160, 20160]])
  assert.deepEqual(cells.map(r => r.bitsForAll), [14, 12, 9, 6, 4, 2, 0])
  assert.deepEqual(cells[5].sizes, {1: 3960, 2: 1800, 3: 4200})
  return {cells, frontier}
}

function placements() {
  const {encodings, sessions} = pinned('../explorations/Case Study 1 Figma/F09-the-canon/results.json',
    '4cf6691555530ad962d6065e95d2fdc3bc89c2f1c04a3f2f7569d64b3ae9f9a1')
  assert.equal(encodings[0], 'o200k_base')
  assert.equal(sessions.length, 128)
  assert.equal(new Set(sessions.map(x => x.groups.join('|'))).size, 128)
  const cost = step => step.prices[0][0] + step.prices[0][1]
  const bins = Array.from({length: 8}, (_, i) => ({
    groups: i + 1, sequences: 0, native: 0, reserve: 0, completeCost: 32 + 20 * (i + 1)
  }))
  for (const {groups, plans} of sessions) {
    assert.equal(groups.join(''), 'ABCDEFGH')
    const row = bins[groups.length - 1]
    row.sequences++
    const single = groups[0].length === 1
    for (const key of ['native', 'reserve']) {
      const steps = plans[key]
      assert.deepEqual(steps.map(s => s.group), groups.slice(0, steps.length))
      assert(steps[0].result.ok)
      if (single) assert.equal(cost(steps[0]), 24)
      const done = steps.length === groups.length && steps.every(s => s.result.ok)
      assert.equal(done, key === 'reserve' || !single)
      if (done) {
        assert.equal(steps.reduce((n, s) => n + cost(s), 0), row.completeCost)
        row[key]++
      }
    }
  }
  const choose = (n, k) => k > n ? 0 : k === 0 ? 1 : choose(n - 1, k - 1) * n / k
  for (const row of bins) {
    assert.equal(row.native, choose(6, row.groups - 1))
    assert.equal(row.reserve, choose(7, row.groups - 1))
    assert.equal(row.reserve, row.sequences)
  }
  return bins
}

assert(process.argv.length === 2 || (process.argv.length === 3 && process.argv[2] === '--save'))
const report = {...memory(), f09: placements()}
const data = JSON.stringify(report, null, 2) + '\n'
if (process.argv[2] === '--save') writeFileSync(here('results.json'), data, {flag: 'wx'})
else assert.equal(read('results.json').toString(), data)
console.log('Matched E03, bounds and F09. Result SHA-256', sha(data))
console.table(report.frontier.filter(x => x.reads === 5 && x.bits <= 2))
