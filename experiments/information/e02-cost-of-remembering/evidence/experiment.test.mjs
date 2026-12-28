// Post-run deductions. These checks never call the generator or the scorer.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const sha = text => createHash('sha256').update(text).digest('hex')
const raw = read('results.json')
const { logs, curves, observed, passed, seal } = JSON.parse(raw)
const table = new Map(curves.map(row => [row.slice(0, 6).join(), row]))
const at = (...args) => table.get(args.join())
const ranks = { latest: [1,1,1,1], mostly: [1,1,1,2], varied: [1,2,3,4] }
const cost = ([r,c,l,s], p) => r + c + p*l + s
const fee = (access, p) => access === 'slot' ? p : 4*p
const total = xs => xs.reduce((a,b) => a+b, 0)
const strict = (setup, saving) => saving > 0 ? Math.floor(setup/saving) + 1 : Infinity
const measured = q => q <= 32 ? q : null

test('Distinguish identical requested answers from identical top-four states', () => {
  let changed = 0, sameQueries = 0, sameFour = 0, impossible = 0
  for (const [i,mode,t,mix,a,p] of curves) {
    if (mode==='static'||t!=='even') continue
    const [first,last] = ['early','late'].map(when => at(i,mode,when,mix,a,p)[10][0])
    if (first===last) continue
    changed++
    const early = logs[i].steps[1].top, late = logs[i].steps[8].top
    if (early.every((v,j) => v===late[j])) sameFour++
    if (ranks[mix].every(r => early[r-1]===late[r-1])) {
      sameQueries++
      if (first===null) impossible++
    }
  }
  assert.deepEqual([changed,sameQueries,sameFour,impossible],[252,119,90,24])
})

test('The frozen inputs, browser evidence and forecast decisions agree', () => {
  const manifest = read('freeze.sha256')
  assert.equal(seal, '7848a1e27cb0c7b775c25c7e18377afcc128cbb96d18ea415be55081d88aeda9')
  assert.equal(sha(manifest), seal)
  for (const line of manifest.trimEnd().split('\n')) {
    const [digest, name] = line.split('  ')
    assert.equal(sha(read(name)), digest, name)
  }
  assert.equal(sha(raw), 'e37777c30985b007c1a0b40ea4fe78dae8ee7ff07e8ba12bc32409d1333f6775')
  assert.equal(read('evidence.js'), 'window.E02=' + raw.trimEnd() + ';\n')
  assert.equal(table.size, 2160)
  const bounds = JSON.parse(read('predictions.json'))
  for (const [id,[lo,hi]] of Object.entries(bounds))
    assert.equal(passed[id], lo <= observed[id] && observed[id] <= hi, id)
  assert.deepEqual(Object.keys(passed).filter(k => !passed[k]), ['P10','P11'])
})

test('P3 static latest savings follow the strict inequality, including ties', () => {
  let points = 0
  for (const [i,scheme,,mix,access,p,scan,max,index] of curves) {
    if (scheme !== 'static' || mix !== 'latest') continue
    const { build, scan: prices } = logs[i].steps[0]
    for (const [j, series] of [max, index].entries()) {
      const first = strict(cost(build[j],p), cost(prices[0],p) - (j ? fee(access,p) : p))
      for (let q=0; q<=32; q++) {
        assert.equal(series[q] < scan[q], q >= first)
        points++
      }
    }
  }
  assert.equal(points, 72*2*33)
})

// Each additional four requests per batch adds precisely the same four ranks.
// No update or request depends on previous queries. For each residue j,
// Index minus Rescan at 4k+j is gap[j] - k*gain. This resolves censored wins.
function threshold(row) {
  const scan = row[6], index = row[8]
  const gap = index.slice(0,4).map((price,j) => price - scan[j])
  const gain = gap[0] - (index[4] - scan[4])
  if (gain <= 0) {
    assert.ok(gap.every(g => g >= 0))
    return [Infinity, Infinity]
  }
  const firstByResidue = gap.map((g,j) => j + 4*Math.max(0, strict(g, gain)))
  return [Math.min(...firstByResidue), 1 + Math.max(...firstByResidue.map(q => q - 4))]
}

test('The four-request period identifies exact first and lasting Index wins', () => {
  let within = 0, later = 0, never = 0, reversals = 0, last = 0
  for (const row of curves) {
    for (const series of row.slice(6,9)) {
      assert.equal(series.length, 33)
      for (let q=4; q<=32; q++) assert.equal(series[q]-series[q-4], series[4]-series[0])
    }
    const [first, lasting] = threshold(row)
    assert.equal(row[10][0], measured(first))
    // A first win at 32 could be followed by a loss just beyond the grid.
    if (first !== lasting) reversals++
    if (first === Infinity) never++
    else {
      last = Math.max(last, first)
      if (first > 32) later++
      else within++
    }
    const flags = row[8].map((x,q) => x < row[6][q])
    assert.equal(row[10][1], measured(1 + flags.lastIndexOf(false)))
  }
  assert.deepEqual([within,later,never,reversals,last], [1460,16,684,0,71])
  assert.equal(observed.P11, 0)
})

test('P8 reversals change retrieval only, including the 16-record stride example', () => {
  let pairs = 0, flips = 0
  for (const [i,scheme,time,mix,access,p,s,m,x] of curves) {
    if (scheme === 'static' || access !== 'slot' || p !== 16) continue
    const block = at(i,scheme,time,mix,'block',p)
    pairs++
    assert.deepEqual(block[6], s)
    assert.deepEqual(block[7], m)
    assert.equal(block[8][8] - x[8], 3*p*64)
    if (x[8] < Math.min(s[8],m[8]) && block[8][8] > Math.max(s[8],m[8])) flips++
    if (logs[i].n === 16 && logs[i].order === 'stride' &&
        scheme === 'steady' && time === 'even' && mix === 'varied') {
      assert.ok(x[8] < Math.min(s[8],m[8]) && block[8][8] > Math.max(s[8],m[8]))
      assert.deepEqual([s[8],m[8],x[8],block[8][8]], [3930,3699,1640,4712])
    }
  }
  assert.deepEqual([pairs,flips,observed.P8], [243,63,63])
})

test('P10 early and late have a constant marginal saving and an exact threshold', () => {
  let pairs = 0, moved = 0, stableAnswers = 0, unlocked = 0, fallingUnlocked = 0, beyond = 0
  for (const [i,scheme,time,mix,access,p] of curves) {
    if (time !== 'early') continue
    pairs++
    const { steps, order } = logs[i]
    const [early, late] = ['early','late'].map((when, k) => {
      const row = at(i,scheme,when,mix,access,p)
      const scans = steps[k ? 8 : 1].scan
      const saving = 2*total(ranks[mix].map(rank => cost(scans[rank-1],p))) - 8*fee(access,p)
      const setup = row[8][0] - row[6][0]
      const qStar = strict(setup, saving)
      assert.deepEqual(threshold(row), [qStar, qStar])
      assert.deepEqual(row[10], [measured(qStar),measured(qStar)])
      if (Number.isFinite(qStar) && qStar > 32) beyond++
      return qStar
    })
    assert.ok(late <= early)
    if (measured(early) !== measured(late)) {
      moved++
      if (order === 'falling') {
        stableAnswers++
        assert.deepEqual(steps[1].answers, steps[8].answers)
      }
    }
    if (early === Infinity && Number.isFinite(late)) {
      unlocked++
      if (order === 'falling') fallingUnlocked++
    }
  }
  assert.deepEqual([unlocked,fallingUnlocked,beyond], [66,24,0])
  assert.deepEqual([pairs,moved,stableAnswers,observed.P10], [648,252,90,252])
})

test('Moving the same 64 requests can change payback while every reply stays the same', () => {
  const i = logs.findIndex(log => log.n === 4 && log.order === 'falling')
  for (const step of logs[i].steps)
    for (const answer of step.answers) assert.deepEqual(answer, [12,11,10,9])
  const [early, late] = ['early','late'].map(t => at(i,'steady',t,'varied','slot',16))
  assert.deepEqual(early[8], late[8])
  assert.deepEqual([early[6][8],late[6][8],early[8][8]], [968,2536,1594])
  assert.deepEqual(threshold(early), [Infinity,Infinity])
  assert.deepEqual(threshold(late), [3,3])
})

test('P12 the initial snapshot overstates payback at one query per update', () => {
  let positives = 0, falsePositives = 0, falseNegatives = 0
  for (const [i,scheme,,mix,access,p,scan,,index] of curves) {
    if (scheme === 'static') continue
    const snapshot = at(i,'static','even',mix,access,p)
    // Static q=8 executes the same two cycles at step 0, with one build.
    const predicted = snapshot[8][8] < snapshot[6][8]
    const actual = index[1] < scan[1]
    if (predicted) positives++
    if (predicted && !actual) falsePositives++
    if (!predicted && actual) falseNegatives++
  }
  assert.deepEqual([positives,falsePositives,falseNegatives,observed.P12], [1215,734,1,734])
})

test('Post-run interpolation at price 43 produces a temporary win outside the P11 grid', () => {
  const i = logs.findIndex(log => log.n === 16 && log.order === 'falling')
  const step = logs[i].steps[0]
  const prices = step.scan.map(v => cost(v,43))
  const setup = cost(step.build[1],43)
  assert.deepEqual(prices, [32,47,61,74])
  assert.equal(setup, 78)
  const scan = at(i,'static','even','varied','slot',16)[6]
  const saved = scan.map((x,q) => x - setup - 43*q)
  assert.deepEqual(saved.slice(8,12), [6,-5,-1,17])
  assert.equal(saved.findIndex(x => x > 0), 8)
  assert.equal(saved.findLastIndex(x => x <= 0) + 1, 11)
  assert.equal(passed.P11, false)
})
