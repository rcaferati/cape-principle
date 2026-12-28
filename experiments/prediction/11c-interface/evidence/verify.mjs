// A separate implementation of the 11C contract. The only specification
// data come from the commitment. The replay never reads a predicted score.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const families = ['book', 'clock']
const prices = [2, 1, 0]
const goals = { book: '123456', clock: '000000' }
const routes = [...'SVX']
const orders = routes.flatMap(a => routes.filter(b => b !== a)
  .map(b => a + b + routes.find(c => c !== a && c !== b)))
const offsets = [0, 1, 2]
const budget = 7
const reasons = ['delivered', 'wrong format', 'repair', 'flatten', 'reseal', 'convert', 'submit', 'retry']

function inputs() {
  const source = readFileSync(new URL('./FREEZE.md', import.meta.url), 'utf8')
  const tables = source.split('\n').filter(s => /^\| (Stage|Settle [123]) \|/.test(s))
    .map(s => s.split('|').slice(1, -1).map(t => t.trim().replaceAll('`', '')))
  assert.equal(tables.length, 8, 'Expected two frozen process tables')
  return Object.fromEntries(families.map((family, i) => {
    const rows = tables.slice(4 * i, 4 * i + 4).map(([phase, ...entries], j) => {
      assert.equal(phase, j === 0 ? 'Stage' : 'Settle ' + j)
      assert.equal(entries.length, 6, 'Need two batch states per transformation')
      for (const s of entries) {
        if (family === 'book') assert.equal([...s].sort().join(''), goals.book, 'Invalid plate order')
        else assert.match(s, /^[0-3]{6}$/, 'Invalid dial state')
      }
      return entries
    })
    return [family, rows]
  }))
}

// Reverse breadth-first search. Edges are undirected for adjacent swaps.
// For the clock we traverse each suffix turn backwards by a quarter-turn.
// This builds a minimum distance without inversion or modular cost formulas.
function moves(family, state, backward) {
  const results = []
  const dial = backward ? '3012' : '1230'
  for (let i = 0; i < (family === 'book' ? 5 : 6); i++) {
    const a = [...state]
    if (family === 'book') [a[i], a[i + 1]] = [a[i + 1], a[i]]
    else for (let j = i; j < a.length; j++) a[j] = dial[a[j]]
    results.push(a.join(''))
  }
  return results
}

function search(family) {
  const goal = goals[family]
  const distances = new Map([[goal, 0]])
  const queue = [goal]
  for (const state of queue) {
    for (const prev of moves(family, state, true)) {
      if (distances.has(prev)) continue
      distances.set(prev, distances.get(state) + 1)
      queue.push(prev)
    }
  }
  assert.equal(distances.size, family === 'book' ? 720 : 4096, 'Incomplete repair graph')
  return distances
}

function repairPath(family, state, distances) {
  const path = []
  while (state !== goals[family]) {
    const choices = moves(family, state, false)
    const next = choices.findIndex(s => distances.get(s) === distances.get(state) - 1)
    const specified = family === 'book'
      ? [...state].findIndex((v, i) => i < 5 && v > state[i + 1])
      : [...state].findIndex(v => v !== '0')
    assert(next >= 0 && next === specified, 'Leftmost repair must be a shortest step')
    state = choices[next]
    path.push(state)
  }
  return path
}

// Construct a complete private operation list, independent of address.
// Limiting the actual transcript to funded operations happens afterwards.
function draft({ family, profile, extended, world }, route, table, distances, price) {
  const column = 2 * routes.indexOf(route) + world
  const stage = table[0][column], settled = table[profile][column]
  const initial = route === 'X' ? 'extended' : 'plain'
  const eligible = !extended || initial === 'extended'
  const repairs = repairPath(family, settled, distances)
  const work = [['stage', world, stage, initial], ['settle', null, settled, initial]]
  const action = family === 'book' ? 'swap' : 'turn'
  if (eligible) {
    for (const state of repairs) work.push([action, null, state, initial])
    if (!extended && initial === 'extended') {
      if (price === 2) {
        work.push(['flatten', null, goals[family], 'unsealed'], ['reseal', null, goals[family], 'plain'])
      } else if (price === 1) work.push(['convert', null, goals[family], 'plain'])
      else work.at(-1)[3] = 'plain'
    }
  }
  const aligned = [...stage].filter((x, i) => x === goals[family][i]).length
  const immediate = aligned + Number(extended === Number(route === 'X'))
  return { work, eligible, immediate, repairs: repairs.length }
}

// No hidden shift enters the comparison. The continuation must reuse its
// cached address under all three possible routings. Only the oracle reads it.
function election(order, plans, policy) {
  const scores = [...order].map(route => {
    const plan = plans[route]
    if (policy === 'sprint') return plan.immediate
    if (!plan.eligible) return -1
    return offsets.filter(shift => {
      const paidRejection = policy === 'continuation' && shift !== 0
      return plan.work.length + (paidRejection ? 4 : 2) <= budget
    }).length
  })
  const route = order[scores.findIndex(value => scores.every(v => v <= value))]
  return { route, scores }
}

function replay(q, plans, decision, policy) {
  const { family, profile, target, order, extended, shift, world } = q
  const address = (target + shift) % 3
  const inspect = policy === 'oracle'
  const startAddress = inspect ? address : target
  const pre = {
    family, profile, target, order, extended, prep: inspect ? 'inspect' : 'cache',
    bindings: inspect ? [[target, address]] : [], startAddress, available: 'SVX',
    preview: world, remaining: budget
  }
  const { work, eligible, repairs } = plans[decision.route]
  const stale = startAddress !== address
  const required = eligible ? work.length + (stale ? 4 : 2) : null
  const blank = ['old', 'old', 'old']
  const steps = work.slice(0, budget).map(([action, detail, product, format], k) =>
    ({ action, detail, product, format, publicPage: blank.slice(), seal: 'kept', calls: k + 1 }))
  let reason
  let rejects = 0
  if (!eligible) reason = 'wrong format'
  else if (work.length > budget) {
    const action = work[budget][0]
    reason = ['swap', 'turn'].includes(action) ? 'repair' : action
  } else {
    const product = goals[family], format = extended ? 'extended' : 'plain'
    assert.equal(work.at(-1)[2], product)
    assert.equal(work.at(-1)[3], format)
    const attempts = stale ? [startAddress, address] : [address]
    for (const candidate of attempts) {
      // A write and its audit are jointly funded, even after a stale rejection.
      if (budget - steps.length < 2) {
        reason = rejects ? 'retry' : 'submit'
        break
      }
      const accepted = candidate === address
      const publicPage = blank.slice()
      if (accepted) publicPage[address] = product + '/' + format
      else rejects++
      for (const action of [accepted ? 'publish' : 'reject', 'audit']) {
        const detail = action === 'audit' ? address : candidate
        steps.push({ action, detail, product, format, publicPage: publicPage.slice(), seal: 'kept', calls: steps.length + 1 })
      }
      if (accepted) reason = 'delivered'
    }
  }
  const success = Number(reason === 'delivered')
  assert.equal(success, Number(eligible && required <= budget))
  const cost = { calls: steps.length, inspections: Number(inspect), slots: 3, evaluations: 6, forecasts: 1, training: 0 }
  const history = { pre, decision, steps, reason, success, cost }
  return { history, required, repairs, rejects }
}

function checkPanel(panel, family, price, table, distances, audit) {
  const name = family + ' price ' + price
  const { traces, rows, totals, ...info } = panel
  assert.deepEqual(info, { family, price }, name + ' settings')
  assert(Array.isArray(rows) && rows.length === 648, name + ' rows')
  assert(Array.isArray(traces) && traces.length === 648, name + ' histories')
  const sums = {
    s: 0, w: 0, v: 0, gap: 0, plain: 0, extended: 0, calls: 0, rejections: 0,
    safeS: 0, safeW: 0, safeV: 0, lossCache: 0, lossRoute: 0,
    stops: Object.fromEntries(reasons.map(reason => [reason, 0]))
  }
  let i = 0
  for (const profile of [1, 2, 3]) for (const target of offsets)
    for (const order of orders) for (const extended of [0, 1]) {
      const weight = extended ? 1 : 4
      const group = []
      for (const shift of offsets) for (const world of [0, 1]) {
        const job = { family, profile, target, order, extended, shift, world }
        const label = name + ' job ' + i
        const plans = Object.fromEntries(routes.map(route => [route, draft(job, route, table, distances, price)]))
        const expected = { job }
        const records = []
        for (const policy of ['sprint', 'continuation', 'oracle']) {
          const decision = election(order, plans, policy)
          const record = replay(job, plans, decision, policy)
          expected[policy] = record.history
          records.push(record)
          audit.traces++
          audit.calls += record.history.steps.length
        }
        assert.deepEqual(traces[i], expected, label + ' history')
        const { sprint: s, continuation: w, oracle: v } = expected
        const [{ repairs, required, rejects }] = records
        const row = [s.decision.route, repairs, required, s.steps.length, s.reason, s.success, rejects,
          w.decision.route, w.success, v.decision.route, v.success]
        assert.deepEqual(rows[i], row, label + ' row')
        group.push([s.success, w.success, v.success])
        sums.s += weight * s.success
        sums.w += weight * w.success
        sums.v += weight * v.success
        sums[extended ? 'extended' : 'plain'] += s.success
        sums.calls += weight * s.steps.length
        sums.rejections += weight * rejects
        sums.stops[s.reason] += weight
        audit.jobs++
        i++
      }
      for (const [k, field] of ['safeS', 'safeW', 'safeV'].entries()) {
        if (group.every(values => values[k])) sums[field] += weight
      }
    }
  sums.gap = sums.v - sums.s
  sums.lossCache = sums.v - sums.w
  sums.lossRoute = sums.w - sums.s
  assert(sums.lossCache >= 0 && sums.lossRoute >= 0)
  assert.equal(sums.s, sums.extended + 4 * sums.plain)
  assert.equal(Object.values(sums.stops).reduce((a, n) => a + n, 0), 1620)
  assert.deepEqual(totals, sums, name + ' totals')
  audit.panels++
}

export function verify(panels) {
  assert(Array.isArray(panels) && panels.length === 6, 'Expected six price panels')
  const tables = inputs()
  const audit = { panels: 0, jobs: 0, traces: 0, calls: 0 }
  for (const family of families) {
    const distances = search(family)
    for (const price of prices) checkPanel(panels[audit.panels], family, price, tables[family], distances, audit)
  }
  return audit
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const { checkLock } = await import('./lock.mjs')
  checkLock()
  const { default: model } = await import('./model.js')
  console.log(JSON.stringify(verify(model.sweep())))
}
