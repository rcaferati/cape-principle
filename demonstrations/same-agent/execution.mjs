// Supplementary audit for 08A. verify.py authenticates the commissions and
// layouts. Only work() is under test here. Its readback, test results and
// declared number of reads are never used to derive the expected trace.
import assert from 'node:assert/strict'
import {work} from './model.mjs'

const blocks = [1, 4, 12]
const objects = 'ABCD'
const locks = {museum:'idol', ensemble:'bass', atlas:'captions'}

// Rebuild every prefix directly from the chosen cards. Each untouched slot
// must still be zero, including at intermediate steps of a successful plan.
function statesFor(job, cards) {
  const states = []
  for (let k = 0; k < cards.length; k++) {
    const c = cards[k]
    if (!c.permit || c.damage || c.requires !== 0 || !job.accept[c.target].includes(c.value)) return null
    const prefix = cards.slice(0, k + 1)
    const cost = prefix.reduce((sum, card) => sum + card.cost, 0)
    if (cost > 4) return null
    const values = [...objects].map(t => prefix.find(card => card.target === t)?.value ?? 0)
    if (job.family === 'museum') {
      const occupied = [0, 0, 0, 1] // The locked idol occupies one place in bay 3.
      for (const [i, bay] of values.entries()) {
        if (bay && (values[i-1] === bay || ++occupied[bay] > 2)) return null
      }
    }
    if (job.family === 'ensemble' && values.reduce((a,b) => a+b) > 7) return null
    states.push([...values, locks[job.family], cost])
  }
  return states
}

// Assign each candidate to the block containing its last necessary card,
// independently of the worker's incremental candidate generator.
function reconstruct(job, order, block, catalogue) {
  const checkpoints = Array.from({length:12 / block}, () => [])
  const options = [...job.targets].reduce((tuples, t) =>
    tuples.flatMap(tuple => [1,2,3].map(n => [...tuple, t+n])), [[]])
  for (const ids of options) {
    const last = Math.max(...ids.map(id => order.indexOf(id)))
    checkpoints[Math.floor(last / block)].push(ids) // Already in lexical order.
  }
  const events = []
  let chosen
  for (const [i, tests] of checkpoints.entries()) {
    for (const id of order.slice(i*block, (i+1)*block)) events.push('+' + id)
    for (const ids of tests) {
      const states = statesFor(job, ids.map(id => catalogue.get(id)))
      const key = ids.join('')
      events.push((states ? '=' : '-') + key)
      if (!states) continue
      const cost = states.at(-1)[5]
      if (!chosen || cost < chosen.cost) chosen = {key, states, cost}
      if (block !== 12) break
    }
    if (chosen) break
  }
  if (chosen) events.push('!' + chosen.key)
  return {events, states:chosen?.states ?? []}
}

export function auditPresentation(job, layout, block, worker = work) {
  const {family, targets, accept} = job
  const policy = blocks.indexOf(block)
  assert.ok(policy >= 0 && Object.hasOwn(locks, family))
  const context = job.id + ' / block ' + block
  const catalogue = new Map(job.cards.map(c => [c.id, Object.freeze({...c})]))
  assert.equal(catalogue.size, 12, context)
  for (const [id, card] of catalogue) {
    assert.equal(id, card.target + card.value, context)
    assert.ok(/^[A-D][123]$/.test(id) && [1,2,3].includes(card.value), context)
    assert.ok(card.cost === 1 || card.cost === 2, context)
  }
  assert.deepEqual([...layout.order].sort(), [...catalogue.keys()].sort(), context + ' catalogue')
  const expected = reconstruct(job, layout.order, block, catalogue)
  const recorded = layout.runs[policy]
  assert.deepEqual(recorded.events, expected.events, context + ' recorded events')
  assert.deepEqual(recorded.states, expected.states, context + ' recorded states')

  // Only a sequential reader and a private brief reach the live planner.
  // Count calls at the boundary even if the worker omits them from its log.
  const brief = Object.freeze({family, targets, accept:Object.freeze({...accept})})
  const reads = expected.events.filter(e => e.startsWith('+')).length
  let calls = 0
  const actual = worker(brief, (...args) => {
    const index = calls++
    assert.equal(args.length, 0, context + ' indexed read')
    assert.ok(index < reads, context + ' unbilled read')
    return catalogue.get(layout.order[index])
  }, block)
  assert.equal(calls, reads, context + ' reader calls')
  assert.deepEqual(actual, expected, context + ' live execution')
  return {reads, states:expected.states.length}
}

export function auditExecutions(jobs) {
  const totals = {traces:0, reads:0, commits:0, states:0}
  assert.equal(jobs.length, 72)
  for (const job of jobs) {
    assert.equal(job.rounds.length, 12)
    for (const row of job.rounds) {
      assert.equal(row.length, 3)
      for (const layout of row) {
        assert.equal(layout.runs.length, 3)
        for (const block of blocks) {
          const {reads, states} = auditPresentation(job, layout, block)
          totals.traces++
          totals.reads += reads
          totals.commits += Number(states > 0)
          totals.states += states
        }
      }
    }
  }
  return totals
}
