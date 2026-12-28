// Post-run deductions. These checks read the frozen evidence without importing
// the implementation or verifier. No additional forecast credit is assigned.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const sha = text => createHash('sha256').update(text).digest('hex')
const source = read('results.json')
const { seal, rows, views, controls, guesses, observed, passed } = JSON.parse(source)
const byView = new Map(views.map(row => [row.slice(0, 4).join(), row.slice(4)]))
const view = (...args) => byView.get(args.join())
const fact = n => n < 2 ? 1 : n * fact(n - 1)
const choose = (m,n) => fact(m) / fact(n) / fact(m - n)

test('Original commitment, replay and exact browser payload remain intact', () => {
  const manifest = read('freeze.sha256')
  assert.equal(seal, '6ca13f36ce23560f9d9bc341207b541bb28090c8edbe5ae94e2b629f22aac4c6')
  assert.equal(sha(manifest), seal)
  for (const line of manifest.trimEnd().split('\n')) {
    const [digest, file] = line.split('  ')
    assert.equal(sha(read(file)), digest)
  }
  assert.equal(sha(source), '1432b1de5da73db8b163c75be02c2732fcdb23aa8cd76d5cced1db9e0316a1d9')
  assert.equal(read('evidence.js'), 'window.E03=' + source.trimEnd() + ';\n')
  const bounds = JSON.parse(read('predictions.json'))
  assert.equal(Object.keys(bounds).length, 12)
  for (const [key,[lo,hi]] of Object.entries(bounds))
    assert.equal(passed[key], lo <= observed[key] && observed[key] <= hi)
})

test('Every ordered subset has the right snapshots, active set, writes and first sufficient depths', () => {
  const seen = new Set()
  for (const [s,screen,rank,writes,dw,da] of rows) {
    const n = s.length
    assert.match(s, /^[1-8]{2,6}$/)
    assert.equal(new Set(s).size,n)
    seen.add(s)
    const m = Math.max(...s)
    assert.equal(rank, Array.from(s).sort().reverse().join(''))
    assert.equal(screen, Array.from(s,(_,j) => Math.max(...s.slice(0,j+1))).join(''))
    // Each ascending pair causes one shift in a descending compact array.
    let shifts = 0
    for (let i=0; i<n; ++i) for (let j=i+1; j<n; ++j) shifts += Number(s[i] < s[j])
    assert.equal(writes,n+shifts)
    // Beyond the forced full lower range, reading m-1 is sufficient. If
    // unseen, it can still replace an unknown lower ID. The only other way
    // to exhaust the lower IDs early is for the first arrival to be m.
    const neighbor = s.indexOf(String(m-1))
    const allLower = n - Number(+s[0] === m)
    assert.equal(dw, m === n ? 0 : Math.min(allLower, n-neighbor))
    // Two unknown positions can always be exchanged. A sole unknown is
    // fixed if the full range is present or it must contain the leader.
    assert.equal(da,n - Number(n === m || +s[0] === m))
  }
  assert.equal(seen.size,rows.length)
  assert.equal(seen.size,[2,3,4,5,6].reduce((sum,n) => sum + fact(8)/fact(8-n),0))
  assert.deepEqual(controls,[[seen.size,seen.size],[0,0],[seen.size,0]])
})

test('No hidden prefix can affect the decision to stop at an equal suffix', () => {
  // Partition by observables at each possible stopping time. Each class has
  // zero, one or many distinct answers. Only a singleton justifies a reply.
  for (let d = 0; d <= 6; ++d) {
    const classes = new Map()
    for (const row of rows) {
      const s = row[0]
      if (s.length < d) continue
      const key = [s.length,Math.max(...s),s.slice(s.length-d)].join()
      if (!classes.has(key)) classes.set(key,[])
      classes.get(key).push(row)
    }
    for (const group of classes.values()) {
      const uniqueRunner = new Set(group.map(r => r[2][1])).size === 1
      const uniqueOrder = group.length === 1
      for (const [,,,,dw,da] of group) {
        assert.equal(dw <= d,uniqueRunner)
        assert.equal(da <= d,uniqueOrder)
        assert.equal(Math.min(dw,d),Math.min(group[0][4],d))
        assert.equal(Math.min(da,d),Math.min(group[0][5],d))
      }
    }
  }
})

test('P10 equal weighting gives 15 full-access log wins and one partial-access win', () => {
  const wins = [], ties = []
  for (let n=2; n<=6; n++) {
    const sets = choose(8,n), all = sets*fact(n)
    // Collapse adjacent top two ranks into a single rank, leaving n-1 of 7.
    // Exclude the forced range for which withdrawal never needs a read.
    const adjacent = choose(7,n-1)-1, others = sets-1-adjacent
    for (let b=0; b<=6; b++) {
      // Before full access, the adjacent runner-up may occupy any paid
      // position. In the other sets an unread first leader also suffices
      // exactly when n-1 entries are visible.
      const w = b>=n ? all : fact(n) + (b*adjacent + (b===n-1 ? others : 0))*fact(n-1)
      const a = b>=n ? all : b===n-1 ? fact(n)+(sets-1)*fact(n-1) : 0
      const index = b===0 ? fact(n) : all
      assert.equal(view(n,b,'withdraw','log')[0],w)
      assert.equal(view(n,b,'audit','log')[0],a)
      assert.equal(view(n,b,'withdraw','index')[0],index)
      assert.equal(view(n,b,'audit','index')[0],0)
      for (const store of ['log','index','max'])
        assert.deepEqual(view(n,b,'arrive',store),[all,0,0,0,all,0])
      if (w+a>index) wins.push([n,b])
      if (w+a===index) ties.push([n,b])
    }
  }
  assert.deepEqual(wins.filter(([n,b])=>b<n),[[2,1]])
  assert.equal(wins.length,16)
  assert.equal(observed.P10,wins.length)
  assert.deepEqual(ties,[[2,0],[3,0],[4,0],[5,0],[6,0]])
})

test('P11 match the entire display and active IDs, then also require equal index writes', t => {
  const sets = new Map()
  for (const [s,screen,rank,writes,dw] of rows) {
    if (s.length !== 6) continue
    if (!sets.has(rank)) sets.set(rank,new Map())
    const screens = sets.get(rank)
    if (!screens.has(screen)) screens.set(screen,[])
    screens.get(screen).push({s,writes,ready:dw<=2})
  }
  // Count each unordered pair directly. Preparation is never an observation
  // used by a controller, including in this tighter post-run comparison.
  const partitions = new Map()
  let example
  for (const [rank,screens] of sets) {
    let changed=0, sameWrites=0
    for (const [screen,group] of screens)
      for (let j=1; j<group.length; ++j) for (let i=0; i<j; ++i) {
        const x = group[i], y = group[j]
        if (x.ready === y.ready) continue
        changed++
        if (x.writes !== y.writes) continue
        sameWrites++
        example ??= {rank,screen,x,y}
      }
    if (+rank[0]===6 || +rank[0]-rank[1]!==1) assert.equal(changed,0)
    else partitions.set(rank,[changed,sameWrites])
  }
  assert.equal(partitions.size,choose(7,5)-1)
  const [pairs,equal] = partitions.values().next().value
  for (const counts of partitions.values()) assert.deepEqual(counts,[pairs,equal])
  assert.equal(pairs,4192)
  assert.equal(pairs*partitions.size,observed.P11)
  assert.equal(observed.P11,83840)
  assert.equal(equal,433)
  assert.equal(equal*partitions.size,8660)
  assert.deepEqual(rows.filter(([s]) => s==='127463' || s==='127634'),[
    ['127463','127777','764321',16,2,6],
    ['127634','127777','764321',16,3,6]
  ])
  t.diagnostic(JSON.stringify({pairs,equal,allEqual:equal*partitions.size,example}))
})

test('At six arrivals a 75% guess rate includes only 1/28 guaranteed answers', () => {
  const [, , guaranteed,lucky,wrong] = guesses.find(([n,t])=>n===6 && t==='withdraw')
  const total = choose(8,6)*fact(6)
  const hits = choose(7,5)*fact(6)
  assert.deepEqual([guaranteed,lucky,wrong],[fact(6),hits-fact(6),total-hits])
  assert.equal((guaranteed+lucky)/total,0.75)
  assert.equal(guaranteed/total,1/28)
  assert.equal(lucky,observed.P9)
  assert.equal(wrong+lucky,observed.P5)
})

test('P6, P7, P8 and P12 account for partial reads, abstentions and missed recoveries', () => {
  const n=6, total=choose(8,n)*fact(n)
  for (const [task,k] of [['withdraw',4],['audit',5]]) {
    let spent=0
    for (let b=0; b<=n; b++) {
      if (b>0) spent+=total-view(n,b-1,task,'log')[0]
      const count = rows.filter(row=>row[0].length===n && row[k]<=b).length
      const free = task==='withdraw' ? fact(n) : 0
      const bulk = b===n ? total : free
      assert.deepEqual(view(n,b,task,'log'),[count,0,total-count,spent,bulk,(bulk-free)*n])
    }
  }
  const [delivered,,,spent] = view(6,2,'withdraw','log')
  const [available,,,,bulk] = view(6,3,'withdraw','log')
  assert.deepEqual([delivered,spent,view(6,5,'audit','log')[0],available-bulk],
    [observed.P6,observed.P7,observed.P8,observed.P12])
  assert.deepEqual([available,bulk,available-bulk],[7920,720,7200])
})
