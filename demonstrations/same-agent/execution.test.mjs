import test from 'node:test'
import assert from 'node:assert/strict'
import {read} from './lock.mjs'
import {work} from './model.mjs'
import {auditExecutions, auditPresentation} from './execution.mjs'

const {jobs} = JSON.parse(read('results.json'))
const museum = jobs.find(j => j.id === 'M09')
const first = museum.rounds[0][0]

test('Live reads, complete tests, commitments and every intermediate state agree with the independent replay', () => {
  assert.deepEqual(auditExecutions(jobs), {traces:7776, reads:81502, commits:4968, states:12096})
})

test('Reject forged charges, temporary writes, damage, adjacent bays and altered selection', () => {
  for (const change of [
    r => { r.states.at(-1)[5] = 0 },
    r => { r.states[0][5]++ },
    r => { r.states[0][3] = 1 }, // D was never requested. The final state still looks right.
    r => { r.states[1][4] = 'broken' },
    r => { r.states.at(-1)[0] = 2 }, // Museums cannot place A and B in bay 2 together.
    r => { r.states.splice(1,1) },
    r => { r.events[r.events.length-1] = '!A2B1C3' },
    r => { r.events.splice(r.events.indexOf('-A3B3C2'),1) }
  ]) {
    const copy = structuredClone(first)
    change(copy.runs[0])
    assert.throws(() => auditPresentation(museum, copy, 1), /recorded (states|events)/)
    // Check live readback as well, even when the archived trace is untouched.
    assert.throws(() => auditPresentation(museum, first, 1, (...args) => {
      const trace = work(...args)
      change(trace)
      return trace
    }), /live execution/)
  }
})

test('A matching plan ID and state cannot certify an illegal assignment', () => {
  for (const [family, digits, cost] of [
    ['museum','112',1],  // adjacency
    ['museum','313',1],  // the idol occupies one place in bay 3
    ['ensemble','323',1], // eight beats
    ['atlas','123',2]     // six execution units
  ]) {
    const targets = 'ABC', accept = {A:'123', B:'123', C:'123'}
    const cards = museum.cards.map(c => ({...c, permit:true, damage:false, cost}))
    const job = {id:'fixture', family, targets, accept, cards}
    const ids = [...targets].map((t,i) => t+digits[i])
    const order = ids.concat(cards.map(c => c.id).filter(id => !ids.includes(id)))
    const key = ids.join('')
    const events = [...ids.map(id => '+'+id), '='+key, '!'+key]
    const lock = {museum:'idol', ensemble:'bass', atlas:'captions'}[family]
    const states = ids.map((_,i) => [...Array.from('ABCD', (t,j) => j<=i ? +digits[j] : 0), lock, cost*(i+1)])
    assert.throws(() => auditPresentation(job, {order, runs:[{events,states}]}, 1), /recorded events/)
  }
})

test('Unlogged access after a later winning block fails even with an unchanged result', () => {
  const overread = (brief, next, block) => {
    const actual = work(brief, next, block)
    next()
    return actual
  }
  const counts = [0,0]
  for (const job of jobs) for (const layout of job.rounds.flat()) {
    for (const [p, block] of [1,4].entries()) {
      const r = layout.runs[p], reads = r.events.filter(e => e.startsWith('+')).length
      if (!r.states.length || reads <= block || reads === 12) continue
      assert.throws(() => auditPresentation(job, layout, block, overread), /unbilled read/)
      counts[p]++
    }
  }
  assert.deepEqual(counts, [1482,625])
})

test('Reject a substituted log with no reader calls and any attempt to request a card by ID', () => {
  assert.throws(() => auditPresentation(museum, first, 1, () => first.runs[0]), /reader calls/)
  assert.throws(() => auditPresentation(museum, first, 1, (_,next) => next('A2')), /indexed read/)
})
