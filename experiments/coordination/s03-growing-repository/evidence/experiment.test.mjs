import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'
import {experiment} from './experiment.mjs'
import {freeze,seal} from './lock.mjs'
import {hash,local,read} from './toolchain.mjs'

const raw = read('results.json')
const {cells,orders} = JSON.parse(raw)
const factorial = n => n < 2 ? 1 : n * factorial(n-1)
const ids = n => '1234567'.slice(0,n)
const publications = (trace,w) => trace.slice(0,w).replace(/[^1-7]/g,'')
const cell = (n,w,k) => cells.find(r=>r.n===n && r.w===w && r.k===k)

test('the pre-run seal rejects mutation of each of the thirteen inputs and their manifest', () => {
  freeze()
  assert.equal(seal,'2e7654172adb8d228add74a2e061e8394fd7197e7f868ad836140b30c2b1e1b4')
  const names = read('freeze.sha256').trimEnd().split('\n').map(line=>line.split('  ')[1])
  assert.equal(new Set(names).size,13)
  for (const changed of [...names,'freeze.sha256']) {
    assert.throws(()=>freeze(name=>read(name)+(changed===name?' ':'')),/[Cc]hanged/)
  }
})

test('strict emit, both runtime recordings and both serialized outputs replay exactly', async () => {
  const replay = await experiment()
  assert.deepEqual(replay.compiler,{strict:[],malformed:[2322],sameProgram:true,modules:270})
  assert.equal(replay.verdicts.length,10)
  assert.ok(replay.verdicts.every(v=>v.match))
  for (const c of replay.cells) {
    assert.equal(c.jsRoles,c.tsRoles)
    for (const policy of c.policies) assert.deepEqual(policy.js,policy.ts)
  }
  const json = JSON.stringify(replay)
  assert.equal(hash(json+'\n'),hash(raw))
  assert.equal(hash('window.S03='+json+';\n'),hash(read('evidence.js')))
  assert.equal(hash(raw),'7f6349c8c0bcd9763a97e592387569d7e0e4779cb8d67a45278809450f6c861d')
})

test('each schedule is a unique complete permutation, with shared sweep anchors counted once', () => {
  assert.equal(cells.length,17)
  assert.equal(new Set(cells.map(c=>[c.n,c.w,c.k].join('/'))).size,17)
  for (let w=2;w<=7;w++) {
    assert.equal(orders[w].length,factorial(w))
    for (const [i,order] of orders[w].entries()) {
      assert.equal([...order].sort().join(''),ids(w))
      if (i) assert.ok(orders[w][i-1]<order)
    }
  }
  for (const n of [8,16,32,64,128,256]) {
    const c = cell(n,3,2)
    assert.equal(c.jsRoles,'PPC'+'.'.repeat(n-3))
    assert.deepEqual(c.policies,cell(8,3,2).policies)
  }
})

test('catalog callbacks use only their own port and the fixture rejects duplicate cache writes', async () => {
  const {run} = await import('./fixture.mjs')
  const files = JSON.parse(read('modules.json'))
  const load = key=>import('data:text/javascript;base64,'+Buffer.from(files[key].js).toString('base64'))
  for (let i=1;i<=7;i++) {
    for (const kind of ['display','cache']) {
      const module = await load(kind+'-'+i)
      const events = []
      module.deliver({propose:id=>events.push(['display',id]),save:id=>events.push(['cache',id])})
      assert.deepEqual(events,[[kind,i]])
    }
  }
  const modules = await Promise.all(['display-1','display-2','cache-3'].map(load))
  for (const name of ['direct','newest','target']) {
    assert.equal(run(modules,2,name,'3'),'c0')
    assert.throws(()=>run(modules,2,name,'33'),/Duplicate cache/)
    assert.equal(run(modules,2,name,'32'),'c202')
  }
  assert.throws(()=>run([{deliver:p=>{p.save(1);p.propose(2)}}],2,'direct','1'),/Multiple publications/)
})

test('all witnesses can be retrieved from legal traces, including one public writer with no order contrast', () => {
  for (const {w,k,policies,witnesses} of cells) {
    const direct = policies[0].js
    assert.equal(witnesses.length,w)
    for (const [i,r] of witnesses.entries()) {
      const id = i+1, rest = ids(w).replace(String(id),'')
      const first = direct[orders[w].indexOf(id+rest)]
      const last = direct[orders[w].indexOf(rest+id)]
      assert.deepEqual(r,{id,without:'',with:String(id),before:0,after:Number(first[w]),
        first:publications(first,w),last:publications(last,w)})
      assert.equal(r.before!==r.after,id<=k)
      assert.equal(r.first!==r.last,id<=k && k>1)
    }
  }
})

test('erasing private deliveries preserves public decisions, snapshots and their order in every embedding', () => {
  for (const {w,k,policies} of cells) {
    for (const p of policies) {
      const projections = new Map()
      for (const [i,schedule] of orders[w].entries()) {
        const trace = p.js[i]
        let input = '', output = ''
        assert.equal(trace.length,2*w)
        for (let t=0;t<w;t++) {
          const id = Number(schedule[t])
          if (id<=k) {
            input+=id
            output+=trace[t]+trace[w+t]
          } else {
            assert.equal(trace[t],String.fromCharCode(96+id))
            assert.equal(trace[w+t],t ? trace[w+t-1] : '0')
          }
        }
        const group = projections.get(input) ?? {output,count:0}
        assert.equal(output,group.output)
        group.count++
        projections.set(input,group)
      }
      assert.equal(projections.size,factorial(k))
      for (const {count} of projections.values()) assert.equal(count,factorial(w)/factorial(k))
    }
  }
})

test('each subset of lower records is forced by a legal order, with exact multiplicity', () => {
  for (let k=1;k<=7;k++) {
    const latest = cell(64,7,k).policies.find(p=>p.name==='newest')
    const counts = new Map()
    for (const trace of latest.js) {
      const word = publications(trace,7)
      counts.set(word,(counts.get(word)??0)+1)
    }
    for (let mask=0;mask<2**(k-1);mask++) {
      let prefix='', other='', expected=factorial(7)/factorial(k)
      // Insert lower revisions among the larger ones. To be a record, i must
      // precede all of them. Otherwise there are k-i possible insertion gaps.
      for (let i=1;i<k;i++) {
        if (mask & (1<<(i-1))) prefix+=i
        else {other+=i; expected*=k-i}
      }
      const required = prefix+k
      const order = required + other + ids(7).slice(k)
      const witness = latest.js[orders[7].indexOf(order)]
      assert.equal(publications(witness,7),required)
      assert.equal(witness.slice(7),required+String(k).repeat(7-required.length))
      assert.equal(counts.get(required),expected)
      counts.delete(required)
    }
    assert.equal(counts.size,0)
  }
})

test('a complete history publishes every new high exactly once without accepting a regression', () => {
  for (const {w,k,policies} of cells) {
    const [direct,newest,target] = policies
    let extra=0, missing=0, required=0
    for (const [i,order] of orders[w].entries()) {
      let peak=0
      for (let t=0;t<w;t++) {
        const id = Number(order[t])
        if (id<=k) {
          assert.equal(direct.js[i][t],String(id))
          assert.equal(target.js[i][t],id===k ? String(k) : '.')
          if (id>peak) {
            assert.equal(newest.js[i][t],String(id))
            required++
            if (id<k) missing++
            peak=id
          } else {
            assert.equal(newest.js[i][t],'.')
            extra++
          }
        }
        assert.equal(Number(newest.js[i][w+t]),peak)
      }
    }
    assert.equal(direct.metrics.publicWrites,required+extra)
    assert.equal(newest.metrics.publicWrites,required)
    assert.equal(target.metrics.publicWrites,required-missing)
    if (k===7) assert.deepEqual({extra,missing,required},{extra:22212,missing:8028,required:13068})
  }
})

test('Python rejects forged records at the altered field, even for matching languages and correct endpoints', t => {
  const audit = (...args)=>spawnSync('python3',['-B',local('verify.py'),...args],{encoding:'utf8'})
  const valid = audit()
  assert.equal(valid.status,0,valid.stderr)
  assert.deepEqual(JSON.parse(valid.stdout),{cells:17,pairs:108546,snapshots:1512528,misses:[],seal})
  const dir = mkdtempSync(join(tmpdir(),'s03-negative-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file = join(dir,'altered.json')
  for (const [field,mutate] of [
    ['cells[0].policies[1].js[0]',r=>{
      const p = r.cells[0].policies[1]
      assert.equal(p.js[0],'12c122')
      p.js[0]=p.ts[0]='.2c022'
    }],
    ['cells[0].policies[0].ts[0]',r=>{r.cells[0].policies[0].ts[0]='12.122'}],
    ['cells[0].policies[2].metrics.missed',r=>{r.cells[0].policies[2].metrics.missed--}],
    ['cells[0].jsRoles',r=>{r.cells[0].jsRoles='PPP.....'}],
    ['cells[0].witnesses[2].after',r=>{r.cells[0].witnesses[2].after=false}],
    ['orders.7[1]',r=>{r.orders[7][1]=r.orders[7][0]}],
    ['verdicts[4].predicted.newest[6]',r=>{
      r.verdicts[4].predicted.newest[6]++
      r.verdicts[4].observed.newest[6]++
    }],
    ['verdicts[9].match',r=>{r.verdicts[9].match=false}],
    ['compiler.malformed',r=>{r.compiler.malformed=[]}],
    ['seal',r=>{r.seal='0'.repeat(64)}],
    ['cells',r=>{r.cells.pop()}]
  ]) {
    const altered = JSON.parse(raw)
    mutate(altered)
    writeFileSync(file,JSON.stringify(altered))
    const rejected = audit(file)
    assert.equal(rejected.status,1,field)
    assert.ok(rejected.stderr.includes('ValueError: results.'+field+' '),rejected.stderr)
  }
})
