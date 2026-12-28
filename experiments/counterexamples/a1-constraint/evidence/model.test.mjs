import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import model from './model.js'
import {summary} from './experiment.mjs'
import {auditTrace} from './verify.mjs'

const data=readFileSync(new URL('results.json',import.meta.url),'utf8')
const [cards,switches]=JSON.parse(data).reports
const winner=()=>model.trace('cards','BCDA-',1,'2571346','masked')

test('a tie in immediate score leads to a plateau with perfect card order and wrong flag',()=>{
  const closed=winner()
  const open=model.trace('cards','BCDA-',1,'2571346','open')
  assert.equal(auditTrace(closed),true)
  assert.equal(auditTrace(open),false)
  assert.equal(open.stop,'plateau')
  assert.equal(open.end,'BCDA+')
  assert.equal(open.steps[0].best,closed.steps[0].best)
  assert.equal(open.checks,21)
  assert.equal(closed.checks,21)
  assert.equal(open.calls,3)
  assert.equal(closed.calls,4)
})
test('ignore and duplicate close no additional goals at either depth',()=>{
  for(const r of [cards,switches])for(const row of r.runs){
    assert.deepEqual(row.stats.ignore,row.stats.masked)
    assert.deepEqual(row.distribution.duplicate,row.distribution.masked)
  }
})
test('strict reversal at one step is small and the majority of priority orders favor open',()=>{
  const g=cards.runs[0]
  const {cases,difference}=g.comparison.points[0]
  assert.equal(600*difference,cases)
  assert.deepEqual(g.comparison.zero,[9072,44352])
  const openWins=g.distribution.open.reduce((n,[a,b,c])=>n+(4*a+b>96?c:0),0)
  assert.equal(openWins,3744)
  assert.deepEqual(g.bySlot.at(-1),[16560,3600])
  assert(cards.runs[1].comparison.points[0].difference<0)
  assert(switches.runs.every(r=>r.comparison.points[0].difference<0))
  for(const r of [cards,switches])for(const {comparison} of r.runs){
    const {zero:[x,y],plain,featured}=comparison
    assert.equal((y-x)*plain+x*featured,0)
    assert(comparison.points.slice(1).every(c=>c.difference<0))
  }
})
test('the exact bound never falls under expansion',()=>{
  for(const [key,fits] of [['cards',[24,42]],['switches',[15,26]]]){
    const f=model.families[key]
    const [a,b]=['masked','open'].map(arm=>model.oracle(f,arm))
    assert.deepEqual([a,b].map(v=>v.filter(p=>p!==null&&p.length<=3).length),fits)
    for(const [i,path] of a.entries())if(path!==null)assert(b[i]!==null&&b[i].length<=path.length)
  }
})
test('renaming all four cards commutes with every action and score',()=>{
  const f=model.families.cards
  for(const name of f.goals.slice(0,24)){
    const rename=s=>s?.replace(/[ABCD]/g,c=>name['ABCD'.indexOf(c)])??null
    for(const s of f.goals){
      assert.equal(model.score(s,'DCBA+'),model.score(rename(s),rename('DCBA+')))
      for(const a of model.arms)for(let i=1;i<=7;i++)
        assert.equal(rename(model.successor(f,s,i,a)),model.successor(f,rename(s),i,a))
    }
  }
})
test('rotating switch identities and corresponding slots preserves decisions',()=>{
  const f=model.families.switches
  const rotate=s=>s.slice(1,4)+s[0]+s[4]
  const remap=i=>[0,4,1,2,3,5][i]
  for(const g of f.goals)for(const arm of ['open','masked','ignore'])for(const h of [1,2]){
    const order='25134'
    const start=model.trace('switches',g,h,order,arm)
    const changed=model.trace('switches',rotate(g),h,[...order].map(remap).join(''),arm)
    assert.equal(changed.end,rotate(start.end))
    assert.deepEqual(changed.steps.map(s=>s.action),start.steps.map(s=>remap(s.action)))
  }
})
test('wrong identity, dropped cost, hidden lookahead and archive damage fail verification',()=>{
  for(const mutate of [
    x=>x.steps[0].after='CBAD-',
    x=>x.calls--,
    x=>x.steps[0].slots--,
    x=>x.steps[0].h=2,
    x=>x.steps[0].oracleNext='BACD-',
    x=>x.steps[0].archive='removed',
    x=>x.audit.pass=false
  ]){const t=winner();mutate(t);assert.throws(()=>auditTrace(t))}
})
test('the verification charge applies to an already complete task and the viewer matches the evidence',()=>{
  const t=model.trace('cards','ABCD-',2,'1234567','open')
  assert.equal(auditTrace(t),true)
  assert.deepEqual([t.calls,t.checks,t.evaluations],[1,0,0])
  assert.equal(summary(data),readFileSync(new URL('summary.js',import.meta.url),'utf8'))
  assert.throws(()=>model.trace('cards','ABCD-',1,'2222222','open'))
})
