import assert from 'node:assert/strict'
import test from 'node:test'
import { checkLock } from './lock.mjs'
import { verify } from './verify.mjs'

checkLock()
const { default: model } = await import('./model.js')
const clean = model.sweep()

// A forged record must fail where it was altered, regardless of the totals.
function reject(change, expected, weight = 0) {
  const copy = clean.slice()
  copy[weight] = structuredClone(clean[weight])
  change(copy[weight])
  assert.throws(() => verify(copy), expected)
}

test('audit covers every selected and counterfactual press at each cure', () => {
  const decisions = 101 * 9 * 6
  const runs = decisions * 3 * 3
  assert.deepEqual(verify(clean), {
    panels: 101, decisions, chosenOutcomes: decisions * 3, runs,
    ticks: runs * 3, receipts: runs, cells: runs * 100 * 2
  })
})

test('missing and duplicate weights, briefs and cure runs are invalid', () => {
  assert.throws(() => verify(clean.slice(1)), /101 weight panels/)
  assert.throws(() => verify([clean[1], ...clean.slice(1)]), /Weight 0 settings/)
  reject(p => p.rows.pop(), /54 rows/)
  reject(p => p.traces.shift(), /54 histories/)
  reject(p => { p.traces[1] = p.traces[0] }, /brief 1 .* decision/)
  reject(p => p.traces[0].runs.pop(), /nine executions/)
  reject(p => { p.traces[0].runs[2] = p.traces[0].runs[1] }, /route A\/warm/)
})

test('an extra signal, modified losing offer or incorrect presentation order is detected', () => {
  reject(p => p.traces[0].offers[1].push(0), /brief 0 .* decision/)
  reject(p => { p.traces[0].futureCondition = 'cool' }, /brief 0 .* decision/)
  reject(p => { p.traces[0].offers[2][2]++ }, /brief 0 .* decision/)
  reject(p => p.traces[1].offers.reverse(), /brief 1 .* decision/)
})

test('changing the lower ranks fails even if the winning press stays the same', () => {
  reject(p => {
    const t = p.traces[0]
    t.ranking = t.ranking[0] + t.ranking[2] + t.ranking[1]
    p.rows[0][0] = t.ranking
    assert.equal(t.chosen, t.ranking[0])
  }, /brief 0 .* decision/)
})

test('a tie must be resolved in presentation order, even after a coordinated row edit', () => {
  reject(p => {
    const i = p.traces.findIndex(t => t.stock === 'Glassine' && t.order === 'ABC')
    assert.equal(p.rows[i][3][0], p.rows[i][3][1])
    const t = p.traces[i]
    assert.equal(t.chosen, 'A')
    t.chosen = 'B'
    t.ranking = p.rows[i][0] = 'BAC'
  }, /Glassine ABC.*decision/, 50)
})

test('an alternative optimum at a true tie costs zero but is a distinct identity', () => {
  reject(p => {
    const i = p.traces.findIndex(t => t.stock === 'Rag' && t.order === 'ABC')
    const row = p.rows[i]
    assert.equal(row[5][1], row[5][2])
    assert.equal(row[9], 1)
    assert.equal(row[10], 0)
    assert.equal(row[13], 0)
    // Falsify the canonical comparison without touching the selected route.
    row[9] = 0
  }, /Rag ABC.*row/, 100)
})

test('relocating ink preserves totals but invalidates either sheet image', () => {
  for (const field of ['fresh', 'cured']) {
    reject(p => {
      const t = p.traces[0].runs[8]
      const original = t[field]
      assert(original.includes('10'))
      t[field] = original.replace('10', '01')
    }, /brief 0 .* route C\/warm/)
  }
})

test('a skipped or reordered tick, forged confirmation or changed reference fails', () => {
  reject(p => p.traces[0].runs[0].ticks.pop(), /route A\/cool/)
  reject(p => p.traces[0].runs[0].ticks.reverse(), /route A\/cool/)
  reject(p => { p.traces[0].runs[4].receipt.count++ }, /route B\/normal/)
  reject(p => { p.traces[0].runs[4].receipt.id = p.traces[0].runs[5].id }, /route B\/normal/)
  reject(p => { p.traces[0].runs[4].reference = 'replaced' }, /route B\/normal/)
  reject(p => { delete p.traces[0].runs[6].receipt }, /route C\/cool/)
})

test('one wrong outcome at the same mean, or a flipped error sign, fails the row check', () => {
  reject(p => {
    const outcomes = p.rows[0][6][0]
    outcomes[0]++
    outcomes[2]--
  }, /brief 0 .* row/)
  reject(p => {
    const errors = p.rows[0][4]
    assert.notEqual(errors[0], 0)
    errors[0] *= -1
  }, /brief 0 .* row/)
})

test('every count and identity in the record is independently reconstructed', () => {
  for (const [index, value] of clean[0].rows[0].entries()) {
    reject(p => {
      const row = p.rows[0]
      if (typeof value === 'string') row[index] = 'invalid'
      else if (typeof value === 'number') row[index]++
      else row[index].pop()
    }, /brief 0 .* row/)
  }
  for (const key of Object.keys(clean[0].totals)) {
    reject(p => { p.totals[key]++ }, /Weight 0 totals/)
  }
})
