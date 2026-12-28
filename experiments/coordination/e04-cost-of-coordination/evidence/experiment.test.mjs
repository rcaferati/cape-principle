// Post-run deductions over the saved evidence only. No generator or scorer imports.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const sha = text => createHash('sha256').update(text).digest('hex')
const raw = read('results.json')
const { seal, variants, cases, observed, passed } = JSON.parse(raw)
const byKey = new Map(cases.map(row => [row.slice(0, 4).join(), row]))
const at = (...args) => byKey.get(args.join())
const run = (row, variant) => row[7][variants.indexOf(variant)]
const trace = (row, variant) => run(row, variant)[0].split('|')
const meter = (row, variant) => run(row, variant)[1]
const errors = (row, variant) => run(row, variant)[2]
const widths = { private: 1, pairs: 2, shared: 4 }
const slot = (layout, id) => Math.floor((Number(id) - 1) / widths[layout])
const sum = ns => ns.reduce((a, b) => a + b, 0)

test('The original commitment, six frozen inputs and replay payload match', () => {
  assert.equal(seal, 'fbee2d1ceff4e14620eca03a3522c7a00086a1e2f1c7ca0c016bc6cdca1a418c')
  assert.equal(sha(raw), '373465fb8aa132fbdd14a5cada43e9cf20db248c0aacc78641f625a575bb8370')
  const manifest = read('freeze.sha256')
  assert.equal(sha(manifest), seal)
  const entries = manifest.trimEnd().split('\n')
  assert.equal(entries.length, 6)
  for (const line of entries) {
    const [digest, file] = line.split('  ')
    assert.equal(sha(read(file)), digest)
  }
  assert.equal(read('evidence.js'), 'window.E04=' + raw.trimEnd() + ';\n')
  assert.equal(cases.length, 1440)
  assert.equal(byKey.size, cases.length)
})

test('Interrupted commands and their twins have identical commitments and oracle traces', () => {
  const matched = { echo: 0, peer: 0, race: 0 }
  for (const row of cases) {
    const [layout, order, mode, j, sequence, gap, expected] = row
    if (gap === -1) continue
    const reference = { echo: 'repeat', peer: 'plain', race: 'swap' }[mode]
    const twin = at(layout, order, reference, mode === 'peer' ? -1 : j)
    assert.deepEqual(twin.slice(4, 7), [sequence, -1, expected])
    assert.equal(gap, mode === 'peer' ? j : j + 1)
    for (const v of ['local', 'guard', 'scoped', 'broad', 'late']) {
      assert.equal(run(row, v)[0], expected)
      assert.equal(run(twin, v)[0], expected)
      if (['local', 'guard', 'late'].includes(v)) assert.deepEqual(meter(row, v), meter(twin, v))
    }
    matched[mode]++
  }
  assert.deepEqual(matched, { echo: 288, peer: 216, race: 288 })
})

test('Version scope trades stored counters for extra predicate evaluations and transfers', () => {
  const repairs = {}
  for (const layout of Object.keys(widths)) {
    const width = widths[layout], slots = 4 / width
    const totals = { scoped: 0, broad: 0, late: 0 }
    for (const row of cases.filter(r => r[0] === layout)) {
      const [, , mode, , sequence, gap] = row
      const local = meter(row, 'local')
      const commands = sequence.replace('9', '').length
      const liveChecks = commands - (sequence.includes('9') ? 4 - sequence.indexOf('9') : 0)
      assert.deepEqual(local.slice(0, 9), [commands, liveChecks, 0, commands, 0, 0, 5 + slots, 0, 0])
      assert.deepEqual(local, meter(row, 'guard'))
      for (const variant of Object.keys(totals)) {
        const globalStamp = variant === 'broad'
        const early = variant !== 'late' && gap >= 0
        const affected = mode !== 'peer' || slot(layout, sequence[gap - 1]) === slot(layout, sequence[gap])
        const retry = Number(early && (globalStamp || affected))
        const decisions = commands + retry
        const m = meter(row, variant)
        // At an account race the first test passes on A and fails on B.
        // The speculative plan therefore adds one live check in this case too.
        assert.deepEqual(m, [
          decisions, liveChecks + retry, commands, commands, (width + 2) * decisions,
          4 * decisions, 5 + slots + (globalStamp ? 1 : slots),
          early && mode !== 'race' ? 2 : 1, retry, local[9], local[10]
        ])
        totals[variant] += m[8]
      }
    }
    repairs[layout] = totals
  }
  assert.deepEqual(repairs, {
    private: { scoped: 192, broad: 264, late: 0 },
    pairs: { scoped: 216, broad: 264, late: 0 },
    shared: { scoped: 264, broad: 264, late: 0 }
  })
  const total = v => sum(Object.values(repairs).map(t => t[v]))
  assert.deepEqual([total('broad') - total('scoped'), total('scoped')], [observed.P5, observed.P6])
})

test('P7–P9 peer failures depend on whether the leader or runner-up departs first', () => {
  const counts = { private: [0, 0, 0], pairs: [0, 0, 0], shared: [0, 0, 0] }
  for (const row of cases.filter(r => r[2] === 'peer')) {
    const [layout, order, , j] = row
    const first = order[j - 1], second = order[j]
    const remaining = [...order.slice(j - 1)].filter(x => slot(layout, x) === slot(layout, first))
    const [leader, runner] = remaining.sort().reverse()
    const hiddenFirst = first === runner && second === leader
    const leaderFirst = first === leader && second === runner
    const blind = errors(row, 'blind'), visible = errors(row, 'visible')
    assert.equal(blind[0] > 0, hiddenFirst || leaderFirst)
    assert.equal(visible[0] > 0, hiddenFirst)
    assert.equal(visible[7] > 0, hiddenFirst && remaining.length === 2)
    counts[layout][0] += Number(blind[0] > 0)
    counts[layout][1] += Number(visible[0] > 0)
    counts[layout][2] += Number(visible[0] > 0 && !visible[7])
  }
  // For a shared slot, the two highest ranks can depart in one specified
  // order in 24/(k*(k-1)) permutations, with k remaining before the pair.
  const bySize = [4, 3, 2].map(k => 24 / (k * (k - 1)))
  assert.deepEqual(counts, {
    private: [0, 0, 0], pairs: [24, 12, 0],
    shared: [2 * sum(bySize), sum(bySize), sum(bySize.slice(0, 2))]
  })
  assert.deepEqual([0, 1, 2].map(i => sum(Object.values(counts).map(x => x[i]))),
    [observed.P7, observed.P8, observed.P9])
  const hidden = at('shared', '3412', 'peer', 1)
  const screens = v => trace(hidden, v).map(step => step.slice(3)).join('')
  assert.equal(screens('scoped'), '4220')
  assert.equal(screens('visible'), '4330')
  const exposed = at('shared', '4312', 'peer', 1)
  assert.equal(errors(exposed, 'blind')[4], 1)
  assert.equal(errors(exposed, 'visible')[0], 0)
})

test('P10 wrong slot-steps add exactly, even when the failing history sets overlap', () => {
  const sites = [1, 2, 3, 4].map(k => 'local-account-' + k)
  const cells = { private: 0, pairs: 0, shared: 0 }
  const sharedSites = [0, 0, 0, 0]
  let singleHistories = 0, combinedHistories = 0
  for (const row of cases) {
    const [layout, , , , sequence, , expected] = row
    const locals = sites.map(name => trace(row, name))
    const joint = trace(row, 'guard-account')
    const switchAt = sequence.indexOf('9')
    singleHistories += sum(sites.map(v => Number(errors(row, v)[0] > 0)))
    combinedHistories += Number(errors(row, 'guard-account')[0] > 0)
    for (const [step, snapshot] of expected.split('|').entries()) {
      const stale = switchAt < 0 || step <= switchAt ? '' : sequence.slice(switchAt + 1, step + 1)
      // Only an omitted check at the currently required owner's site can
      // remove that owner. Removing lower claims cannot change this slot.
      for (let c = 3; c < snapshot.length; c++) {
        const required = Number(snapshot[c]) - 4
        const removed = required > 0 && stale.includes(String(required))
        const differences = locals.map(tr => tr[step][c] !== snapshot[c])
        assert.deepEqual(differences, sites.map((_, i) => removed && i + 1 === required))
        assert.equal(joint[step][c] !== snapshot[c], removed)
        cells[layout] += Number(removed)
        if (layout === 'shared') differences.forEach((bad, i) => { sharedSites[i] += Number(bad) })
      }
    }
  }
  // The shared setting requires 4 during the stale suffix and 3 after
  // each new retirement. For suffix length k, each position admits 3!
  // permutations for its specified owner. There are two switch modes.
  const ks = [1, 2, 3, 4]
  const leader4 = 2 * 6 * sum(ks.map(k => k * (k + 1) / 2))
  const leader3 = 2 * 6 * sum(ks.map(k => 2 * k))
  assert.deepEqual(sharedSites, [0, 0, leader3, leader4])
  assert.deepEqual(cells, { private: 1560, pairs: 960, shared: 480 })
  assert.deepEqual([singleHistories, combinedHistories], [1440, 576])
  assert.equal(sum(sharedSites) - cells.shared, observed.P10)
  assert.equal(passed.P10, false)
})

test('P11 correct visible endings may conceal incorrect live membership', () => {
  const visibleEnd = { private: 0, pairs: 0, shared: 0 }
  const fullEnd = { private: 0, pairs: 0, shared: 0 }
  for (const row of cases) {
    const [layout, , , , sequence] = row
    const [badSteps, , , , , , , badState, badDisplay] = errors(row, 'guard-account')
    const switched = sequence.includes('9')
    assert.equal(badSteps > 0, switched)
    if (!switched) continue
    const stale = sequence.split('9')[1].slice(0, -2)
    const wrongLive = stale.includes('1') || stale.includes('3')
    assert.equal(Boolean(badState), wrongLive)
    assert.equal(Boolean(badDisplay), layout === 'shared' ? stale.includes('3') : wrongLive)
    visibleEnd[layout] += Number(!badDisplay)
    fullEnd[layout] += Number(!badState)
  }
  // B intentionally retires 4 and 2. Suffixes containing only those IDs
  // have length 1 (12 permutations) or 2 (4). In one shared slot only
  // the absence of 3 matters, allowing 6*(4-k) orders at suffix length k.
  const both = 2 * (12 + 4)
  const shared = 2 * sum([1, 2, 3, 4].map(k => 6 * (4 - k)))
  assert.deepEqual(visibleEnd, { private: both, pairs: both, shared })
  assert.deepEqual(fullEnd, { private: both, pairs: both, shared: both })
  assert.equal(sum(Object.values(visibleEnd)), observed.P11)
  assert.equal(shared - both, 40)
  assert.equal(passed.P11, false)
})
