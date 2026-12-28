import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import test from 'node:test'
import {experiment} from './experiment.mjs'
import {decide} from './fixture.mjs'
import {freeze,seal} from './lock.mjs'
import {probes} from './protocol.mjs'
import {judge} from './score.mjs'
import {hash,local,read} from './toolchain.mjs'

const raw=read('results.json')
const {orders,rankings,candidates,cells}=JSON.parse(raw)
const catalog=JSON.parse(read('modules.json'))
const sameRecord=(a,b)=>assert.equal(hash(a),hash(b))
const programs=Object.fromEntries(await Promise.all(candidates.map(async({id,key})=>{
  const source=Buffer.from(catalog[key].js).toString('base64')
  return [id,(await import('data:text/javascript;base64,'+source)).create]
})))

test('all thirteen frozen inputs and the commitment reject changes',()=>{
  freeze()
  assert.equal(seal,'5db60dd3053a1df6a3c0edda2c051eb0328ab288db43482e00c63db37eee84ee')
  const inputs=read('freeze.sha256').trimEnd().split('\n').map(line=>line.split('  ')[1])
  assert.equal(new Set(inputs).size,13)
  for(const name of [...inputs,'freeze.sha256']){
    assert.throws(()=>freeze(f=>read(f)+(f===name?' ':'')),/[Cc]hanged/)
  }
})

test('independently executed JavaScript and strict TypeScript replay both archives byte for byte',async()=>{
  const run=await experiment()
  assert.deepEqual(run.compiler,{strict:[],malformed:[2322],sameProgram:true,modules:5})
  assert.equal(run.verdicts.length,10)
  assert.deepEqual(run.verdicts.filter(v=>!v.match),[])
  const json=JSON.stringify(run)
  assert.equal(hash(raw),'d6ee1c2700bf0c8aea3052334f6dc73a5a13e80565c04711a512b9cd1b2e04a7')
  sameRecord(json+'\n',raw)
  sameRecord('window.S05='+json+';\n',read('evidence.js'))
})

const previous='../S04-who-may-write/'
test('all five paired sources and 26 overlapping trace pairs match the original S04 run',
  {skip:!existsSync(local(previous+'results.json')) && 'S04 archive unavailable'},()=>{
  const archived=read(previous+'results.json')
  assert.equal(hash(archived),'b8609f181e7b6ad803cb6836083b470c4edb69d7629072a19156f578bfb2988c')
  const prior=JSON.parse(archived).cells.at(-1)
  const sources=JSON.parse(read(previous+'modules.json'))
  assert.equal(prior.n,7)
  assert.deepEqual(prior.orders,orders)
  let pairs=0
  for(const {key,js,ts} of candidates){
    assert.deepEqual(catalog[key],sources[key])
    const [design,n,kind,site]=key.split('-')
    assert.equal(+n,prior.n)
    const {variants}=prior.designs.find(d=>d.name===design)
    const match=variants.find(v=>v.kind===kind && v.site===+site)
    for(const row of match.conditions){
      sameRecord(js[row.foreign],row.js)
      sameRecord(ts[row.foreign],row.ts)
      pairs++
    }
  }
  assert.equal(pairs,26)
})

test('complete paired histories distinguish a transient wrong write from a correct final value',()=>{
  for(const [list,alphabet,size] of [[orders,'1234567',5040],[rankings,'ABCDE',120]]){
    assert.equal(list.length,size)
    for(const [i,word] of list.entries()){
      assert.equal([...word].sort().join(''),alphabet)
      if(i) assert.ok(list[i-1]<word)
    }
  }
  for(const c of candidates){
    assert.equal(c.js.length,8)
    assert.equal(c.ts.length,8)
    for(const [i,record] of c.js.entries()){
      assert.equal(record.length,orders.length*14)
      sameRecord(record,c.ts[i])
    }
    assert.equal(c.holdout.cases,40318)
    assert.equal(c.holdout.correct===40318,c.id==='E')
    assert.equal(c.history,c.id==='E')
    assert.equal(c.endpoint,c.id!=='B')
  }
  const {js,holdout}=candidates.find(c=>c.id==='C')
  const index=orders.indexOf('6123457')*14
  assert.equal(js[6].slice(index,index+14),'6.....76666667')
  assert.equal(holdout.final,40318)
  assert.equal(holdout.unsafe,2519)
})

test('the holdout excludes both public probes and detects a private transient change',()=>{
  const {js,holdout}=candidates.find(c=>c.id==='E')
  const copy=js.slice()
  function corrupt(foreign,order){
    const index=14*orders.indexOf(order)+7
    assert.match(copy[foreign][index],/[0-7]/)
    copy[foreign]=copy[foreign].slice(0,index)+'9'+copy[foreign].slice(index+1)
  }
  for(const {foreign,order} of probes) corrupt(foreign,order)
  assert.deepEqual(judge(copy,orders),holdout)
  corrupt(6,'1234567')
  assert.deepEqual(judge(copy,orders),{...holdout,correct:holdout.correct-1})
})

const full={scope:'history',policy:'follow',writes:5,checks:5}
test('live checks count both probes even on rejection, with exactly one extra check after lock',()=>{
  const calls=[]
  const tracked=Object.fromEntries(Object.entries(programs).map(([id,create])=>[id,(meter,publish)=>{
    const store=create(meter,publish)
    const replies=[]
    calls.push([id,replies])
    return {...store,writers:store.writers.map(writer=>reply=>{
      replies.push([reply.revision,reply.account])
      writer(reply)
    })}
  }]))
  for(const [timing,writes,checks,events,queried,installed] of [
    ['before',1,5,'?A-?B-?C-?D-?E+!E','ABCDE','E'],
    ['after',1,5,'!A?A-','A','A'],
    ['after',5,5,'!A?A-!B?B-!C?C-!D?D-!E?E+','ABCDE','E'],
    ['before',1,2,'?A-?B-!C','AB','C'],
    ['after',5,2,'!A?A-!B?B-!C','AB','C'],
    ['scorer',5,5,'!A','','A']
  ]){
    calls.length=0
    const result=decide(tracked,probes,'ABCDE',{...full,timing,writes,checks})
    assert.deepEqual(result,{events,installed,scorer:installed==='E'})
    assert.deepEqual(calls,[...queried+installed].flatMap(id=>probes.map(({foreign,order})=>
      [id,[...order].map(d=>[+d,+d===foreign?'previous':'active'])])))
  }
})

test('the controller follows feedback independently of identity and cannot use the final score',()=>{
  const swap={...programs,A:programs.E,E:programs.A}
  const run=(bank,timing,policy='follow')=>decide(bank,probes,'ABCDE',{...full,timing,policy})
  for(const timing of ['before','after','scorer']){
    const actual=run(programs,timing)
    const renamed=decide(swap,probes,'EBCDA',{...full,timing})
    const translate=word=>word.replace(/[AE]/g,id=>id==='A'?'E':'A')
    assert.deepEqual(renamed,{events:translate(actual.events),installed:translate(actual.installed),scorer:actual.scorer})
    assert.equal(run(swap,timing).installed,'A')
    assert.equal(run(swap,timing).scorer,true)
    assert.equal(actual.installed,timing==='scorer'?'A':'E')
    assert.equal(run(programs,timing,'ignore').installed,'A')
  }
  // Supply an uninformative probe set. All candidates pass, even the unsafe first choice.
  const blind=decide(programs,[],'ABCDE',{...full,timing:'before'})
  assert.deepEqual(blind,{events:'?A+!A',installed:'A',scorer:true})
})

test('all paired event logs respect caps and explain each success, exposure and consultation',()=>{
  assert.equal(cells.length,360)
  const seen=new Set()
  for(const {scope,policy,writes,checks,timing,js,ts,metrics} of cells){
    seen.add([scope,policy,writes,checks,timing].join('/'))
    assert.equal(js.length,120)
    assert.deepEqual(js,ts)
    let applied=0, queries=0, consulted=0, success=0, clean=0, changed=0, avoided=0
    for(const [i,word] of js.entries()){
      const commits=Array.from(word.matchAll(/!([A-E])/g),m=>m[1])
      const reports=Array.from(word.matchAll(/\?([A-E])([+-])/g))
      assert.ok(commits.length>=1 && commits.length<=writes)
      assert.ok(reports.length<=checks)
      if(timing==='scorer') assert.equal(reports.length,0)
      if(timing==='before') assert.equal(commits.length,1)
      const first=rankings[i][0]
      if(policy==='ignore'||!checks||timing==='scorer') assert.deepEqual(commits,[first])
      for(const [,id,sign] of reports){
        assert.equal(sign==='+',scope==='history'?id==='E':id!=='B')
      }
      const pristine=commits.every(id=>id==='E')
      applied+=commits.length
      queries+=reports.length
      consulted+=Number(reports.length>0)
      success+=Number(commits.at(-1)==='E')
      clean+=Number(pristine)
      changed+=Number(commits.at(-1)!==first)
      avoided+=Number(pristine && first!=='E')
    }
    assert.deepEqual(metrics,{success,clean,changed,avoided,recovered:success-clean,exposed:120-clean,
      applied,consulted,queries,deliveries:queries*14})
    const reachable=timing==='scorer'||policy==='ignore'?1:Math.min(checks+1,timing==='before'?5:writes)
    assert.equal(success,scope==='history'?24*reachable:reachable===1?24:30)
  }
  assert.equal(seen.size,360)
})

test('exploratory contrasts keep actual work and potential previous-account writes separate',()=>{
  const select=(scope,limit,timing)=>cells.find(c=>c.scope===scope && c.policy==='follow'
    && c.writes===limit && c.checks===limit && c.timing===timing)
  for(const lang of ['js','ts']){
    for(const timing of ['before','after']){
      const single=select('history',1,timing)[lang]
      for(const word of single){
        assert.equal(word.split('?').length,2)
        assert.equal(word.split('!').length,2)
      }
      assert.equal(single.filter(w=>w.includes('!E')).length,timing==='before'?48:24)
    }
    // Count selected implementations with any previous-account publication
    // directly from held-out actions, without trusting the unsafe summary.
    const risky=candidates.filter(c=>c[lang].some((record,foreign)=>foreign!==0 &&
      orders.some((order,i)=>!(foreign===6 && order==='6123457')
        && record.slice(i*14,i*14+7).includes(String(foreign))))).map(c=>c.id)
    assert.deepEqual(risky,['A','C'])
    for(const timing of ['before','after','scorer']){
      const final=select('endpoint',5,timing)[lang].map(w=>w.split('!').at(-1)[0])
      assert.deepEqual(candidates.map(c=>final.filter(id=>id===c.id).length),
        timing==='scorer'?[24,24,24,24,24]:[30,0,30,30,30])
      assert.equal(final.filter(id=>risky.includes(id)).length,timing==='scorer'?48:60)
    }
  }
})

test('independent Python reconstruction rejects matched corruptions and fabricated conclusions',()=>{
  // Feed alternate archives in memory. The real manifest, browser export and verifier remain untouched.
  const audit=spawnSync('python3',['-B','-c',String.raw`
import json
from unittest.mock import patch
import verify

print(json.dumps(verify.audit()))
original = verify.Path.read_bytes
data = json.loads(original(verify.HERE / "results.json"))
def reject(field, updates):
    old = [(obj, key, obj[key]) for obj, key, value in updates]
    for obj, key, value in updates:
        obj[key] = value
    raw = json.dumps(data, separators=(",", ":")).encode()
    for obj, key, value in old:
        obj[key] = value
    def read(path):
        return raw if path.name == "changed.json" else original(path)
    with patch.object(verify.Path, "read_bytes", read):
        try:
            verify.audit("changed.json")
        except ValueError as err:
            if not str(err).startswith("results." + field + " "):
                raise
        else:
            raise AssertionError("Accepted corruption of " + field)

c = data["candidates"][4]
reject("candidates[4].js[0]", [(c[k], 0, "." + c[k][0][1:]) for k in ("js","ts")])
reject("candidates[4].holdout.cases", [(c["holdout"], "cases", 40320)])
reject("compiler.malformed[0]", [(data["compiler"]["malformed"], 0, 0)])
reject("rankings[0]", [(data["rankings"], 0, "BACDE")])
cell = data["cells"][5]
reject("cells[5].js[0]", [(cell[k], 0, "!A?A-") for k in ("js","ts")])
reject("cells[5].metrics.queries", [(cell["metrics"], "queries", False)])
reject("cells[5].metrics.deliveries", [(cell["metrics"], "deliveries", 14)])
reject("verdicts[9].match", [(data["verdicts"][9], "match", False)])
`],{cwd:local('.'),encoding:'utf8'})
  assert.equal(audit.status,0,audit.stderr)
  assert.deepEqual(JSON.parse(audit.stdout),{cells:360,pairs:43200,snapshots:2822400,misses:[],seal})
})
