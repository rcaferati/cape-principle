import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {existsSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'
import {experiment} from './experiment.mjs'
import {freeze,seal} from './lock.mjs'
import {hash,local,read} from './toolchain.mjs'

const raw=read('results.json')
const {cells}=JSON.parse(raw)
const catalog=JSON.parse(read('modules.json'))
const factorial=n=>n===0?1:n*factorial(n-1)
const variant=(d,kind,site=0)=>d.variants.find(v=>v.kind===kind && v.site===site).conditions
const sameRecord=(a,b)=>assert.equal(hash(a),hash(b))
const moduleFor=key=>import('data:text/javascript;base64,'+Buffer.from(catalog[key].js).toString('base64'))

test('thirteen independent input mutations and an altered manifest fail the local commitment',()=>{
  freeze()
  assert.equal(seal,'7c290e003ddd5f69e06027f7d87203e01249465ba13984dbba2b5be233ea4d1d')
  const inputs=read('freeze.sha256').trimEnd().split('\n').map(line=>line.split('  ')[1])
  assert.equal(new Set(inputs).size,13)
  for(const name of [...inputs,'freeze.sha256']){
    assert.throws(()=>freeze(f=>read(f)+(f===name?' ':'')),/[Cc]hanged/)
  }
})

test('strict compiler diagnostics, independent runtimes and both published byte streams replay exactly',async()=>{
  const replay=await experiment()
  assert.deepEqual(replay.compiler,{strict:[],malformed:[2322],sameProgram:true,modules:111})
  assert.equal(Object.keys(catalog).length,111)
  assert.deepEqual(replay.verdicts.filter(v=>!v.match),[])
  const json=JSON.stringify(replay)
  assert.equal(hash(raw),'b8609f181e7b6ad803cb6836083b470c4edb69d7629072a19156f578bfb2988c')
  sameRecord(json+'\n',raw)
  sameRecord('window.S04='+json+';\n',read('evidence.js'))
})

test('every build has complete paired traces, one delivery per writer and one snapshot per step',()=>{
  let pairs=0, snapshots=0
  for(const {n,orders,designs} of cells){
    const ids='1234567'.slice(0,n)
    assert.equal(orders.length,factorial(n))
    for(const [i,order] of orders.entries()){
      if(i) assert.ok(orders[i-1]<order)
      assert.equal([...order].sort().join(''),ids)
    }
    for(const d of designs) for(const v of d.variants) for(const c of v.conditions){
      sameRecord(c.js,c.ts)
      assert.equal(c.js.length,orders.length*2*n)
      pairs+=orders.length
      snapshots+=c.js.length
      assert.equal(c.metrics.decisions,n*orders.length)
      assert.equal(c.metrics.transitions,d.name==='pure'?c.metrics.decisions:0)
      assert.equal(c.metrics.effects,d.name==='pure'?c.metrics.writes:0)
    }
  }
  assert.deepEqual({pairs,snapshots},{pairs:646181,snapshots:8868242})
})

test('all corrected writers preserve the original service and every eligible high under account changes',()=>{
  for(const {n,orders,designs} of cells){
    const baseline=variant(designs[0],'prior')[0].js
    for(const d of designs){
      sameRecord(variant(d,'prior')[0].js,baseline)
      sameRecord(variant(d,'fixed')[0].js,baseline)
      for(const {foreign,js,metrics} of variant(d,'fixed')){
        assert.equal(metrics.correct,orders.length)
        assert.equal(metrics.invalidWrites+metrics.missedWrites,0)
        assert.equal(metrics.permissions,n*orders.length)
        assert.equal(metrics.comparisons,(n-Number(foreign>0))*orders.length)
        for(const [i,order] of orders.entries()){
          const offset=i*2*n
          let peak=0
          for(let t=0;t<n;t++){
            const r=Number(order[t])
            const take=r!==foreign && r>peak
            if(take) peak=r
            assert.equal(js[offset+t],take?order[t]:'.')
            assert.equal(Number(js[offset+n+t]),peak)
          }
        }
      }
    }
  }
})

test('all updated clean histories match the shared-writer projection of archived S03 recordings',t=>{
  const path='../S03-the-growing-repository/results.json'
  if(!existsSync(local(path))) return t.skip('S03 archive unavailable')
  const archived=read(path)
  assert.equal(hash(archived),'7f6349c8c0bcd9763a97e592387569d7e0e4779cb8d67a45278809450f6c861d')
  const study=JSON.parse(archived)
  for(const {n,orders,designs} of cells){
    const c=study.cells.find(x=>x.n===64&&x.w===7&&x.k===n)
    const policy=c.policies.find(p=>p.name==='newest')
    const indexes=new Map(orders.map((s,i)=>[s,i]))
    for(const lang of ['js','ts']){
      const recordings=designs.map(d=>variant(d,'fixed')[0][lang])
      for(const [i,order] of study.orders[7].entries()){
        const publicSteps=Array.from({length:order.length},(_,j)=>j).filter(j=>Number(order[j])<=n)
        const project=word=>publicSteps.map(j=>word[j]).join('')
        const start=indexes.get(project(order))*2*n
        const expected=project(policy[lang][i])+project(policy[lang][i].slice(7))
        for(const recording of recordings) assert.equal(recording.slice(start,start+2*n),expected)
      }
    }
  }
})

test('the transition returns deterministic plans without publishing, the executor alone makes them visible',async()=>{
  for(const {n} of cells){
    const {transition,create}=await moduleFor('pure-'+n+'-fixed-0')
    const meter={decisions:0,permissions:0,comparisons:0,transitions:0,effects:0}
    const visible=[]
    const store=create(meter,x=>visible.push(x))
    assert.deepEqual(Object.keys(store).sort(),['read','writers'])
    for(let revision=1;revision<=n;revision++){
      const active=Object.freeze({account:'active',revision})
      const foreign=Object.freeze({account:'previous',revision})
      const previous=store.read()
      const snapshot=structuredClone(meter)
      const first=transition(previous,active)
      assert.deepEqual(first,{next:revision,effect:{revision},permissions:1,comparisons:1})
      first.effect.revision=999
      assert.equal(transition(previous,active).effect.revision,revision)
      assert.deepEqual(transition(previous,foreign),{next:previous,effect:null,permissions:1,comparisons:0})
      assert.deepEqual(transition(revision,active),{next:revision,effect:null,permissions:1,comparisons:1})
      assert.equal(store.read(),previous)
      assert.deepEqual(meter,snapshot)
      assert.equal(visible.length,revision-1)
      store.writers[revision-1](foreign)
      assert.equal(store.read(),previous)
      store.writers[revision-1](active)
      assert.equal(store.read(),revision)
      assert.equal(visible.at(-1),revision)
      assert.equal(visible.length,revision)
    }
    assert.deepEqual(meter,{decisions:2*n,permissions:2*n,comparisons:n,transitions:2*n,effects:n})
  }
})

test('single local omissions partition exactly the unsafe histories from a shared omission',()=>{
  for(const {n,orders,designs:[local,guard,pure]} of cells){
    const missed=site=>n===1?variant(local,'prior'):variant(local,'miss',site)
    const sites=Array.from({length:n},(_,i)=>missed(i+1))
    for(let f=1;f<=n;f++){
      const required=variant(local,'fixed')[f].js
      const shared=variant(guard,'prior')[f].js
      sameRecord(shared,variant(pure,'prior')[f].js)
      for(const [i,rows] of sites.entries()){
        sameRecord(rows[f].js,i+1===f?shared:required)
      }
      // A missed permission changes exactly those schedules on which the
      // foreign rank precedes all larger ranks. Witness each individual site.
      const unsafe=orders.filter(order=>[...order].find(x=>Number(x)>=f)===String(f)).length
      assert.equal(unsafe,factorial(n)/(n-f+1))
      assert.equal(sites[f-1][f].metrics.unsafe,unsafe)
      assert.equal(variant(guard,'prior')[f].metrics.unsafe,unsafe)
      assert.ok(unsafe>0)
    }
  }
})

test('a denied local writer gives the same display as legitimate exclusion but fails the clean contract',()=>{
  for(const {n,orders,designs:[local,guard,pure]} of cells){
    const clean=variant(local,'fixed')[0]
    let losses=0
    for(let site=1;site<=n;site++){
      const denied=variant(local,'deny',site)[0]
      sameRecord(denied.js,variant(local,'fixed')[site].js)
      assert.equal(denied.metrics.unsafe,0)
      assert.equal(denied.metrics.blocked,orders.length/(n-site+1))
      assert.equal(denied.metrics.missedWrites,denied.metrics.blocked)
      losses+=denied.metrics.missedWrites
    }
    assert.equal(losses,clean.metrics.writes)
    for(const d of [guard,pure]){
      const denied=variant(d,'deny',1)[0]
      assert.equal(denied.metrics.blocked,orders.length)
      assert.equal(denied.metrics.missedWrites,losses)
      assert.equal(denied.metrics.writes,0)
    }
  }
})

test('one foreign write can suppress multiple required updates even when the endpoint passes',()=>{
  const {n,orders,designs}=cells.at(-1)
  const counts=Array(n).fill(0)
  let hiddenMaximum=0
  for(const row of variant(designs[1],'prior').slice(1)){
    const clean=variant(designs[1],'fixed')[row.foreign]
    for(const i of orders.keys()){
      const start=i*2*n
      const got=row.js.slice(start,start+n)
      if(!got.includes(String(row.foreign))) continue
      const want=clean.js.slice(start,start+n)
      const losses=[...want].filter((x,j)=>x!=='.' && got[j]!==x).length
      counts[losses]++
      if(row.js[start+2*n-1]===clean.js[start+2*n-1]){
        hiddenMaximum=Math.max(hiddenMaximum,losses)
      }
    }
  }
  assert.deepEqual(counts,[7794,3297,1357,482,120,17,1])
  assert.equal(hiddenMaximum,5)
})

test('the independent verifier rejects changes at the affected field even with matching languages',t=>{
  const interpreters=process.env.S04_PYTHON?[process.env.S04_PYTHON]:
    ['python3','python3.14','python3.13','python3.12','python3.11','python3.10']
  const python=interpreters.find(cmd=>spawnSync(cmd,['-B','-c',
    'import sys; sys.exit(sys.version_info < (3,10))']).status===0)
  assert.ok(python,'Set S04_PYTHON to a Python 3.10+ interpreter')
  const audit=(...args)=>spawnSync(python,['-B',local('verify.py'),...args],{encoding:'utf8'})
  const valid=audit()
  assert.equal(valid.status,0,valid.stderr)
  assert.deepEqual(JSON.parse(valid.stdout),{cells:7,pairs:646181,snapshots:8868242,misses:[],seal})
  const dir=mkdtempSync(join(tmpdir(),'s04-negative-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const file=join(dir,'altered.json')
  const fixed='cells[1].designs[1].variants[1].conditions[0]'
  const clean=r=>r.cells[1].designs[1].variants[1].conditions[0]
  for(const [field,mutate] of [
    [fixed+'.js',r=>{
      const record=clean(r)
      assert.equal(record.js.slice(0,4),'1212')
      record.js=record.ts='.202'+record.js.slice(4)
    }],
    [fixed+'.ts',r=>{clean(r).ts='.'+clean(r).ts.slice(1)}],
    [fixed+'.metrics.permissions',r=>{clean(r).metrics.permissions--}],
    [fixed+'.metrics.unsafe',r=>{clean(r).metrics.unsafe=false}],
    ['cells[6].designs[2].variants[1].conditions[7].metrics.effects',r=>{
      r.cells[6].designs[2].variants[1].conditions[7].metrics.effects--
    }],
    ['cells[6].designs[0].variants[2].site',r=>{r.cells[6].designs[0].variants[2].site=2}],
    ['cells[6].orders[1]',r=>{r.cells[6].orders[1]=r.cells[6].orders[0]}],
    ['verdicts[7].predicted[0][0]',r=>{
      r.verdicts[7].predicted[0][0]++
      r.verdicts[7].observed[0][0]++
    }],
    ['verdicts[0].match',r=>{r.verdicts[0].match=false}],
    ['compiler.malformed',r=>{r.compiler.malformed=[]}],
    ['seal',r=>{r.seal='0'.repeat(64)}],
    ['cells',r=>{r.cells.pop()}]
  ]){
    const altered=JSON.parse(raw)
    mutate(altered)
    writeFileSync(file,JSON.stringify(altered))
    const failed=audit(file)
    assert.equal(failed.status,1,field)
    assert.ok(failed.stderr.includes('ValueError: results.'+field+' '),failed.stderr.slice(-400))
  }
})
