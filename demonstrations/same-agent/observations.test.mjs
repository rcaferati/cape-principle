// Post-collection calculations. These do not enter the six frozen forecasts.
import assert from 'node:assert/strict'
import test from 'node:test'
import {read} from './lock.mjs'
import {work} from './model.mjs'

const {jobs, observed} = JSON.parse(read('results.json'))
const families = ['museum', 'ensemble', 'atlas']
const local = jobs.filter(j => j.targets.length === 1)
const distributed = jobs.filter(j => j.targets.length === 3)
const committed = (run, budget) => run.events.length <= budget && run.events.at(-1).startsWith('!')

test('P1 entails P2 here, and both P3 and P4 follow from any feasible local job', () => {
  let feasible = 0, gains = 0, losses = 0, localNetAt12 = 0
  for (const job of local) {
    const possible = job.min !== null && job.min <= 4
    const outcomes = [0, 0, 0, 0] // kept, gained, lost, missed
    let net = 0
    for (const [i, g] of job.rounds) {
      const a = committed(i.runs[0], 8), b = committed(g.runs[0], 8)
      outcomes[a ? (b ? 0 : 2) : (b ? 1 : 3)]++
      net += Number(committed(g.runs[0], 12)) - Number(committed(i.runs[0], 12))
    }
    assert.deepEqual(outcomes, possible ? [3, 2, 2, 5] : [0, 0, 0, 12])
    assert.equal(net, Number(possible))
    feasible += Number(possible)
    gains += outcomes[1]
    losses += outcomes[2]
    localNetAt12 += net
  }
  assert.equal(feasible, 13)
  const net = [0, 0, 0]
  for (const job of distributed) for (const [i, g] of job.rounds) {
    // Three distinct targets require at least seven grouped reads plus test and commitment.
    assert.equal(committed(g.runs[0], 8), false)
    if (committed(i.runs[0], 8)) {
      net[families.indexOf(job.family)]--
      losses++
    }
  }
  assert.deepEqual(net, [-31, -42, -51])
  assert.equal(net.filter(d => Math.abs(d) >= 29).length >= 2, observed.P1)
  assert.equal(net.reduce((a, b) => a + b) < 0, observed.P2)
  assert.deepEqual([gains, losses, localNetAt12], [26, 150, 13])
  assert.equal(gains > 0 && losses > 0, observed.P3)
  assert.equal(localNetAt12 > 0, observed.P4)
  assert.equal(observed.P3, feasible > 0)
  assert.equal(observed.P4, feasible > 0)
})

function permutations(s) {
  return s ? [...s].flatMap(c => permutations(s.replace(c, '')).map(t => c + t)) : ['']
}

// Full tests every tuple. Use its audited passing set only for this retrospective
// calculation. At eight units, interleaved Scan can test the first tuple, then
// at most one more. Only card five (a second option for the first object)
// can rescue a rejection in time for two tests and one final commitment.
const triples = distributed.map(job => ({
  job, family: families.indexOf(job.family),
  valid: new Set(job.rounds[0][0].runs[2].events.filter(e => e[0] === '=').map(e => e.slice(1)))
}))

function succeeds({job, valid}, firstFour, fifth) {
  const tuple = [...job.targets].map(t => firstFour[t])
  if (valid.has(tuple.join(''))) return true
  const k = job.targets.indexOf(fifth[0])
  if (k < 0) return false
  tuple[k] = fifth
  return valid.has(tuple.join(''))
}

test('2,580 of 2,592 alternative shared rotation schedules clear the family criterion', () => {
  for (const triple of triples) for (const [i] of triple.job.rounds) {
    const first = Object.fromEntries(i.order.slice(0, 4).map(id => [id[0], id]))
    assert.equal(succeeds(triple, first, i.order[4]), committed(i.runs[0], 8))
  }
  // Fix A in row one and A1 in column one to choose one representative
  // per orbit. Each starting matrix is shared across all 72 jobs. Local
  // net is always zero and distributed grouped deliveries are always zero.
  const digits = permutations('123'), matrices = new Set()
  const histogram = [0, 0, 0, 0], sums = [0, 0, 0]
  for (const tail of permutations('BCD')) for (const a of ['123', '132'])
    for (const b of digits) for (const c of digits) for (const d of digits) {
      const order = 'A' + tail, variants = {A:a, B:b, C:c, D:d}
      const losses = [0, 0, 0]
      for (let v = 0; v < 3; v++) {
        const first = Object.fromEntries([...order].map(t => [t, t + variants[t][v]]))
        for (let u = 0; u < 4; u++) {
          const rows = order.slice(u) + order.slice(0, u)
          matrices.add([...rows].map(t => t + variants[t].slice(v) + variants[t].slice(0, v)).join(''))
          const fifth = rows[0] + variants[rows[0]][(v + 1) % 3]
          for (const triple of triples) if (succeeds(triple, first, fifth)) losses[triple.family]++
        }
      }
      histogram[losses.filter(n => n >= 29).length]++
      losses.forEach((n, i) => sums[i] += n)
    }
  assert.equal(matrices.size, 24 * 6 ** 4)
  assert.deepEqual(histogram, [0, 12, 1194, 1386])
  assert.equal(histogram[2] + histogram[3], 2580)
  assert.deepEqual(sums, [75744, 116928, 129024])
  assert.deepEqual(sums.map(n => (-100 * n / (2592 * 288)).toFixed(2)), ['-10.15', '-15.66', '-17.28'])

  // Independent aggregate check without constructing schedules. A first
  // tuple occurs in 1/27 of all matrices. A particular rescue from a failed
  // neighbour also requires the right object first (1/4) and second option
  // (1/2). Count those directed edges by walking backwards from valid tuples.
  const counts = families.map(() => 0)
  for (const {family, valid} of triples) {
    counts[family] += valid.size * matrices.size / 27
    for (const tuple of valid) for (const k of [1, 3, 5]) for (const digit of '123') {
      const neighbour = tuple.slice(0, k) + digit + tuple.slice(k + 1)
      if (!valid.has(neighbour)) counts[family] += matrices.size / (27 * 4 * 2)
    }
  }
  assert.deepEqual(counts, sums)
})

test('the sealed Scan implementation reproduces a balanced counterexample', () => {
  const variants = {A:'132', B:'123', C:'132', D:'132'}
  const wins = families.map(() => [0, 0])
  for (const job of jobs) for (let u = 0; u < 4; u++) for (let v = 0; v < 3; v++) {
    const rows = Array.from({length:4}, (_, i) => {
      const t = 'ABCD'[(u + i) % 4]
      return Array.from({length:3}, (_, k) => job.cards.find(c => c.id === t + variants[t][(v + k) % 3]))
    })
    const layouts = [[0, 1, 2].flatMap(k => rows.map(row => row[k])), rows.flat()]
    for (const [layout, cards] of layouts.entries()) {
      const reader = cards.values()
      const {family, targets, accept} = job
      const run = work({family, targets, accept}, () => reader.next().value, 1)
      if (committed(run, 8)) wins[families.indexOf(job.family)][layout]++
    }
  }
  assert.deepEqual(wins, [[41, 20], [43, 15], [78, 30]])
  assert.equal(wins.filter(([a, b]) => Math.abs(a - b) >= 29).length, 1)
})

test('reweighting only the distributed share sets the two-family threshold at 16/35', () => {
  // For w = n/d and zero local net, 10 percentage points means
  // 10 * n * absolute distributed difference >= d * distributed trials.
  const groups = families.map(family => {
    const rows = distributed.filter(j => j.family === family).flatMap(j => j.rounds)
    const loss = rows.reduce((n, [i, g]) => n + Number(committed(i.runs[0], 8)) - Number(committed(g.runs[0], 8)), 0)
    return [loss, rows.length]
  })
  assert.deepEqual(groups, [[31, 192], [42, 192], [51, 192]])
  const count = (n, d) => groups.filter(([loss, size]) => 10 * n * loss >= d * size).length
  assert.equal(10 * 16 * groups[1][0], 35 * groups[1][1])
  assert.equal(count(16, 35), 2)
  assert.equal(count(15999, 35000), 1)
  assert.deepEqual([count(2, 5), count(1, 2), count(2, 3)], [1, 2, 3])
})

test('equal delivery at 40 can conceal different plans and different charges', () => {
  const totals = [0, 1, 2].map(policy => {
    let both = 0, changed = 0, cheaper = 0, dearer = 0
    for (const job of jobs) for (const [i, g] of job.rounds) {
      const a = i.runs[policy], b = g.runs[policy]
      const possible = job.min !== null && job.min <= 4
      assert.equal(committed(a, 40), possible)
      assert.equal(committed(b, 40), possible)
      if (!possible) continue
      both++
      const price = run => run.events.at(-1).slice(1).match(/../g)
        .reduce((cost, id) => cost + job.cards.find(c => c.id === id).cost, 0)
      const difference = price(b) - price(a)
      assert.equal(difference, b.states.at(-1)[5] - a.states.at(-1)[5])
      changed += Number(a.events.at(-1) !== b.events.at(-1))
      cheaper += Number(difference < 0)
      dearer += Number(difference > 0)
    }
    return [both, changed, cheaper, dearer]
  })
  assert.deepEqual(totals, [[552, 174, 11, 29], [552, 191, 11, 34], [552, 0, 0, 0]])
  assert.equal(observed.P6, true)
})

test('P5 decomposes into 88 shared first-test hits and 36 Scan recoveries', () => {
  let shared = 0
  const rescues = [0, 0, 0]
  for (const job of distributed) for (const [i, g] of job.rounds) {
    const [scan, batch] = i.runs
    assert.equal(committed(g.runs[0], 8) || committed(g.runs[1], 8), false)
    const hit = committed(scan, 8)
    const firstPass = hit && !scan.events.some(e => e.startsWith('-'))
    assert.equal(committed(batch, 8), firstPass)
    if (firstPass) {
      assert.equal(scan.events.at(-1), batch.events.at(-1))
      shared++
    } else if (hit) {
      assert.equal(scan.events.length, 8)
      assert.equal(scan.events.filter(e => e.startsWith('+')).length, 5)
      assert.equal(scan.events.filter(e => e.startsWith('-')).length, 1)
      assert.ok(scan.events[5].startsWith('+'))
      assert.deepEqual(scan.events.slice(6).map(e => e[0]), ['=', '!'])
      rescues[families.indexOf(job.family)]++
    }
  }
  assert.equal(shared, 88)
  assert.deepEqual(rescues, [11, 14, 11])
  const localRows = local.flatMap(j => j.rounds)
  const localHits = [0, 1].map(p => [0, 1].map(k => localRows.filter(row => committed(row[k].runs[p], 8)).length))
  assert.deepEqual(localHits, [[65, 65], [52, 52]])
  const scanNet = -shared - rescues.reduce((a, b) => a + b)
  assert.deepEqual([scanNet, -shared], [-124, -88])
  assert.equal(observed.P5, scanNet !== -shared)
})
