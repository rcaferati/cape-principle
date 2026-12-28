// Post-run deductions. None of these comparisons adds a forecast to the sealed run.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {submit} from './press.mjs'

const {scope, sweep, price} = JSON.parse(readFileSync(new URL('results.json', import.meta.url)))

test('saving assignments can cost bytes in the recorded correction sweep', () => {
  const sparse = sweep.filter(([, , r, p]) => p.values < r.values)
  assert.equal(sparse.length, 78)
  const margins = sparse.map(([, , r, p]) => {
    assert.equal(r.bytes, Buffer.byteLength(JSON.stringify(r.wire)))
    assert.equal(p.bytes, Buffer.byteLength(JSON.stringify(p.wire)))
    return r.bytes - p.bytes
  })
  assert.deepEqual([1, 0, -1].map(s => margins.filter(x => Math.sign(x) === s).length), [22, 4, 52])
  assert.deepEqual(sparse.filter((_, i) => margins[i] === 0).map(([n, k]) => [n, k]),
    [[2, 1], [5, 2], [8, 3], [11, 4]])
})

test('the mandatory year change spends the first assignment on every 1897 edition', () => {
  const base = {revision: 1, fields: [1896, 0, 0, 0, 1, 0, 0]}
  for (const [q, patch, replacement, expected] of [
    [2, 'B', 'A', [1, 7, 22, 42, 57, 63, 64]],
    [8, 'D', 'C', [1, 43, 778, 7638, 43653, 144495, 262144]]
  ]) {
    const editions = q ** 6
    for (const press of [patch, replacement]) {
      assert.equal(scope.find(([n, id]) => n === 6 && id === press)[2], editions)
    }
    // Decode all labelled editions in base q. Count field differences against
    // revision 1, including the year. Replacement must supply every position.
    const distance = Array(8).fill(0)
    for (let code = 0; code < editions; code++) {
      const target = [1897]
      let remaining = code, fields = 1
      for (let i = 1; i <= 6; i++) {
        target.push(remaining % q)
        if (target[i] !== base.fields[i]) fields++
        remaining = Math.floor(remaining / q)
      }
      assert.equal(submit(base, target, 'P').length - 2, fields)
      assert.equal(submit(base, target, 'R').length - 2, 7)
      distance[fields]++
    }
    let covered = 0, choices = 1
    for (let b = 1; b <= 7; b++) {
      // Exactly b assignments means b−1 changed borders with q−1 options each.
      assert.equal(distance[b], choices * (q - 1) ** (b - 1))
      choices = choices * (7 - b) / b
      covered += distance[b]
      assert.equal(covered, expected[b - 1])
    }
    assert.equal(covered, editions)
  }
})

// Index by the five recorded knobs so that each pair changes only one policy.
const fees = new Map(price.map(([k, fee, full, ext, c, ...row]) =>
  [[k, fee, full, ext, c].join(), row]))
const bill = (...settings) => fees.get(settings.join())

test('full validation reverses 11 of 63 comparisons without the copy extension', () => {
  assert.equal(fees.size, 504)
  let pairs = 0, reversals = 0
  for (let k = 1; k <= 7; k++) for (let f = 0; f <= 8; f++) {
    const delta = bill(k, f, 0, 0, 0), full = bill(k, f, 1, 0, 0)
    // Copy price is inactive here. Count each (k, f) once.
    assert.deepEqual(delta, bill(k, f, 0, 0, 1))
    assert.deepEqual(full, bill(k, f, 1, 0, 1))
    assert.deepEqual(delta, ['R', 14, 2 * k + f])
    assert.deepEqual(full, ['R', 14, 7 + k + f])
    if (delta[2] < delta[1] && full[2] > full[1]) reversals++
    pairs++
  }
  assert.deepEqual([pairs, reversals], [63, 11])
})

test('free copying reverses 36 of 126 comparisons and paid copying never beats patch on this grid', () => {
  const reversals = [0, 0]
  let pairs = 0
  for (let k = 1; k <= 7; k++) for (let f = 0; f <= 8; f++) for (const full of [0, 1]) {
    const [, r, p] = bill(k, f, full, 0, 0)
    const [route, best, patch] = bill(k, f, full, 1, 0)
    assert.equal(patch, p)
    if (p < r && best < p) {
      assert.equal(route, 'X')
      reversals[full]++
    }
    // Paid X adds one reference and seven copies in place of the patch fee.
    const paid = p + 8 - f
    assert.ok(paid >= p)
    assert.deepEqual(bill(k, f, full, 1, 1), [paid < r ? 'X' : 'R', Math.min(r, paid), p])
    pairs++
  }
  assert.deepEqual([pairs, ...reversals, reversals[0] + reversals[1]], [126, 26, 10, 36])
})
