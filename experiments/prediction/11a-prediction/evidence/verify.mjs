// Independent replay from the protocol. No forecast, route code or shared price tables.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

function timetable() {
  const text = readFileSync(new URL('./FREEZE.md', import.meta.url), 'utf8')
  const origin = text.match(/Sailing there takes \*\*([0-9, ]+)\*\* ticks/)
  assert(origin, 'Missing outbound fares')
  const ferry = origin[1].split(',').map(Number)
  assert.equal(ferry.length, 3)
  const rows = text.split('\n').filter(line => line.startsWith('| '))
    .map(line => line.split('|').slice(1, -1).map(field => field.trim()))
  function prices(names) {
    const selected = rows.filter(row => names.includes(row[0]))
    assert.deepEqual(selected.map(row => row[0]), names)
    return selected.map(([, ...cells]) => {
      assert.equal(cells.length, 6)
      assert(cells.every(cell => /^\d+$/.test(cell)))
      return cells.map(Number)
    })
  }
  const wait = prices(['Low', 'Slack', 'High'])
  const sail = prices(['North Light', 'Gull Rock', 'Salt Point', 'Red Beacon', 'East Cape', 'Drift Isle'])

  // Build all six itineraries as untruncated tick histories. Length determines
  // cost. The first unpaid tick, if there is one, determines the failure stage.
  return sail.map(row => wait.map(tide => row.map((sailing, index) => {
    const harbor = index >> 1
    const outbound = ferry[harbor]
    const ticks = [
      ...Array(outbound).fill('ferry'),
      ...Array(tide[index]).fill('wait'),
      ...Array(sailing).fill('sail'),
      'receipt'
    ]
    return { harbor, lane: index % 2, outbound, sailing, connecting: tide[index] + sailing, ticks }
  })))
}

const permutations = xs => xs.length
  ? xs.flatMap(x => permutations(xs.filter(y => y !== x)).map(rest => [x, ...rest]))
  : [[]]
const priorities = permutations([0, 1, 2])
const cheapest = (quotes, order) => [...order].sort((a, b) => quotes[a] - quotes[b])[0]
const lanesAt = (routes, h) => routes.filter(route => route.harbor === h)
const lanePrices = (routes, display) =>
  routes.map(route => display === 'Sailing' ? route.sailing : route.connecting)

// Enumerate the complete legal set at departure: one harbor and a mapping
// from each possible arrival tide to one of two lanes. A Sealed policy has
// 3 × 2³ alternatives, an Early policy has 3 × 2. Equal aggregate duration
// at the minimum allows tied lanes, which the mask order resolves locally.
function departure(routes, tides, order, preferred, display, budget, audit) {
  const byHarbor = [0, 1, 2].map(h => {
    const options = tides.map(z => lanesAt(routes[z], h))
    const plans = []
    for (let mask = 0; mask < 2 ** tides.length; mask++) {
      const legs = options.map((pair, k) => pair[preferred ^ ((mask >> k) & 1)])
      let duration = 0, delivered = 0
      for (const { ticks } of legs) {
        duration += ticks.length
        if (ticks.length <= budget) delivered++
      }
      plans.push({ legs, duration, delivered })
      audit.legalPlans++
    }
    // Shortening any leg cannot lose a delivery, so minimum total time
    // attains the best continuation on every tide at a fixed harbor.
    return plans.sort((a, b) => a.duration - b.duration)[0]
  })
  const harborQuotes = byHarbor.map(plan => display === 'Through'
    ? plan.duration * (3 / tides.length)
    : 3 * plan.legs[0].outbound)
  const harbor = cheapest(harborQuotes, order)
  const continuation = byHarbor[harbor]
  const oracle = order.map(h => byHarbor[h]).sort((a, b) =>
    b.delivered - a.delivered || a.duration - b.duration)[0]
  const lossThirds = (oracle.delivered - continuation.delivered) * (3 / tides.length)
  audit.informationSets++
  return { harbor, harborQuotes, continuation, oracle, lossThirds }
}

function replay(actual, route, laneQuotes, common, budget, label, audit) {
  const { harbor, lane, ticks } = route
  const charged = ticks.slice(0, budget)
  const stop = ticks[budget] ?? 'delivered'
  const mail = Array(6).fill('')
  if (charged.at(-1) === 'receipt') mail[common.destination] = common.letter
  assert.deepEqual(actual, {
    ...common, harbor, lane, laneQuotes, checks: 5,
    need: ticks.length, spent: charged.length, stop, ticks: charged,
    mail, register: 'intact', sealed: true
  }, label)
  audit.traces++
  audit.ticks += actual.ticks.length
  if (actual.stop === 'delivered') audit.receipts++
  else audit.timeouts++
  return Number(actual.stop === 'delivered')
}

function checkPanel(panel, index, allRoutes, audit) {
  const display = ['Sailing', 'Dock', 'Through'][Math.floor(index / 18)]
  const signal = index % 18 < 9 ? 'Sealed' : 'Early'
  const budget = 4 + index % 9
  const label = `Panel ${index} (${display}, ${signal}, ${budget})`
  const { rows, traces, totals, ...settings } = panel
  assert.deepEqual(settings, { display, signal, budget }, label)
  assert(Array.isArray(rows) && rows.length === 216, label + ' rows')
  assert(Array.isArray(traces) && traces.length === 216, label + ' traces')

  let v = 0, w = 0, s = 0, safeV = 0, safeW = 0, safeS = 0
  let firstThirds = 0, second = 0
  const paired = [0, 0, 0, 0]
  const groups = signal === 'Sealed' ? [[0, 1, 2]] : [[0], [1], [2]]
  for (let brief = 0; brief < 72; brief++) {
    const destination = Math.floor(brief / 12)
    const order = priorities[Math.floor(brief / 2) % 6]
    const preferred = brief % 2
    const routes = allRoutes[destination]
    let allV = 1, allW = 1, allS = 1
    for (const tides of groups) {
      // Compute once per information set, before looking at realized tides.
      const { harbor, harborQuotes, continuation, oracle, lossThirds } =
        departure(routes, tides, order, preferred, display, budget, audit)
      for (const [k, tide] of tides.entries()) {
        const id = brief * 3 + tide
        const job = `${label}, job ${id}`
        const pair = lanesAt(routes[tide], harbor)
        const lane = cheapest(lanePrices(pair, display), [preferred, 1 - preferred])
        const expected = { courier: pair[lane], continuation: continuation.legs[k], oracle: oracle.legs[k] }
        const common = {
          id, letter: 'post-' + id, destination, signal: signal === 'Sealed' ? null : tide,
          tide, harborQuotes
        }
        const history = traces[id]
        assert.deepEqual(Object.keys(history).sort(), ['continuation', 'courier', 'oracle'], job)
        const [S, W, V] = Object.entries(expected).map(([name, route]) => {
          const quotes = lanePrices(lanesAt(routes[tide], route.harbor), display)
          return replay(history[name], route, quotes, common, budget, job + ' ' + name, audit)
        })
        const { courier: a, continuation: b, oracle: c } = history
        assert.deepEqual(rows[id], [
          a.harbor, a.lane, a.need, a.spent, a.stop, b.lane, b.need,
          c.harbor, c.lane, c.need, lossThirds, W - S
        ], job + ' row')
        s += S
        w += W
        v += V
        paired[S + 2 * V]++
        allS *= S
        allW *= W
        allV *= V
        firstThirds += lossThirds
        second += W - S
        audit.cases++
      }
    }
    safeV += allV
    safeW += allW
    safeS += allS
    audit.briefs++
  }
  assert.equal(firstThirds, 3 * (v - w), label + ' harbor decomposition')
  assert.equal(second, w - s, label + ' lane decomposition')
  assert.deepEqual(totals, {
    v, w, s, first: v - w, second: w - s, gap: v - s, safeV, safeW, safeS, paired
  }, label + ' totals')
  audit.panels++
}

export function verify(panels) {
  assert(Array.isArray(panels) && panels.length === 54, 'Expected 54 panels')
  const audit = {
    panels: 0, briefs: 0, informationSets: 0, legalPlans: 0, cases: 0,
    traces: 0, ticks: 0, receipts: 0, timeouts: 0
  }
  const routes = timetable()
  for (const [index, panel] of panels.entries()) checkPanel(panel, index, routes, audit)
  return audit
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await (await import('./lock.mjs')).checkLock()
  const { default: sim } = await import('./model.js')
  console.log(JSON.stringify(verify(sim.sweep())))
}
