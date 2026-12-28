import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {at, inputs, sha, verifyLock} from './lock.mjs'
import {compare} from './press.mjs'

test('check the adapted browser harness and every unchanged archive entry', () => {
  const original = name => readFileSync(at('../../archives/printing-house/' + name))
  assert.equal(sha(original('evidence.sha256')),
    '06a2006126044ca974f885a2ace4d6994b432471cbc767168dee93a18cbea78b')
  for (const manifest of ['evidence.sha256', 'freeze.sha256']) {
    for (const line of original(manifest).toString().trim().split('\n')) {
      const [digest, name] = line.split('  ')
      const adapted = manifest === 'evidence.sha256' && name === 'check-pages.mjs'
      if (adapted) assert.equal(digest, 'c62e66fb95d49edf4b31c51f763d3a4c0225ac9a4339e73fd10c658897623d48')
      const expected = adapted ? '54335f136d9fdf49755e152e101c0b4a7d570f7e7ff7b27b44283c742743302e' : digest
      assert.equal(sha(original(name)), expected, 'Changed archive file ' + name)
    }
  }
  for (const name of [...inputs, 'freeze.sha256', 'lock.json', 'run-start.json', 'results.json', 'receipt.json']) {
    assert.ok(original(name).equals(readFileSync(at(name))), 'Changed original ' + name)
  }
  verifyLock()
})

const {sweep, price} = JSON.parse(readFileSync(at('results.json')))

// Build the expected ledger by walking the fields in each recorded request.
// Source reads and validation reads are separate even if both touch every field.
function ledger(m, wire, fee, full, copyPrice) {
  const [route, , ...body] = wire
  const row = {route, values: 0, reference: 0, copied: 0, checks: 0,
    reads: 0, writes: 0, setup: 0, total: 0}
  if (route === 'X') {
    assert.equal(body.shift(), 1)
    row.reference++
    row.total++
    for (let i = 0; i < m; i++) {
      row.copied++
      row.reads++
      row.writes++
      row.total += copyPrice
    }
  } else if (route === 'P') {
    row.setup = fee
    row.total += fee
  }
  const assigned = new Set()
  for (const [offset, value] of body.entries()) {
    assigned.add(route === 'R' ? offset : value[0])
    row.values++
    row.writes++
    row.total++
  }
  for (let i = 0; i < m; i++) {
    if (full || assigned.has(i)) {
      row.checks++
      row.reads++
      row.total++
    }
  }
  return row
}

function audit(omitFullCopyReads = false) {
  const prices = []
  let settings = 0, rows = 0, discrepancies = 0, recorded = 0
  for (const [n, k, ...packets] of sweep) {
    const m = n + 1
    for (let fee = 0; fee <= 8; fee++) for (const full of [0, 1])
      for (const ext of [0, 1]) for (const c of [0, 1]) {
        const result = compare(m, k, fee, full, ext, c)
        const expected = {}
        for (const {wire} of packets) {
          if (wire[0] === 'X' && !ext) continue
          const key = wire[0].toLowerCase()
          const row = ledger(m, wire, fee, full, c)
          expected[key] = row
          const actual = {...result[key]}
          if (omitFullCopyReads && full && key === 'x') actual.reads -= actual.copied
          if (actual.reads !== row.reads && omitFullCopyReads) {
            discrepancies++
            if (n === 6) recorded++
            assert.ok(full && key === 'x')
            assert.equal(row.reads, 2 * m)
            assert.deepEqual(actual, {...row, reads: m})
          } else {
            assert.deepEqual(actual, row, JSON.stringify({n, k, fee, full, ext, c, key}))
          }
          rows++
        }
        const best = ext && expected.x.total < expected.r.total ? expected.x : expected.r
        assert.deepEqual(result.best, best)
        if (n === 6) prices.push([k, fee, full, ext, c, result.best.route, result.best.total, result.p.total])
        settings++
      }
  }
  assert.deepEqual([settings, rows], [6480, 16200])
  assert.deepEqual(prices, price)
  return {discrepancies, recorded}
}

test('all 16,200 available route ledgers match field-level accounting across 6,480 settings', () => {
  assert.deepEqual(audit(), {discrepancies: 0, recorded: 0})
})

test('omitting source reads during full validation changes 1,620 ledgers but no prices', () => {
  assert.deepEqual(audit(true), {discrepancies: 1620, recorded: 126})
})
