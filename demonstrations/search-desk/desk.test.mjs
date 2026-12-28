import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {test} from 'node:test'
import {address,createDesk,display,fields,legal,panels,query,schedules,trace,transition} from './desk.mjs'
import {read,verifyLock} from './lock.mjs'

const results=JSON.parse(read('results.json'))
assert.equal(results.seal,verifyLock().seal)
const variants=['A','B','C']
const search=(rev,title)=>query(rev,'One & two?',[
  {id:'top-'+rev,title}, {id:'other',title:'Another choice'}
], 'Scope '+rev, 12+rev, 'Suggestion '+rev, 'Details '+rev)

test('a single fresh query remains usable on every desk, including the extension',()=>{
  const q=search(7,'A new choice')
  for (const variant of variants) {
    const desk=createDesk(variant,true)
    desk.submit(q)
    assert.equal(desk.state.url,'?q=One%20%26%20two%3F')
    assert.equal(desk.state.selected,null)
    assert.equal(display(desk.state,'R'),'Loading…')
    assert.equal(desk.pending,4)
    assert.equal(desk.receive(q.replies.S),'+')
    assert.equal(display(desk.state,'S'),'Suggestion 7')
    assert.equal(desk.receive(q.replies.R),'+')
    assert.equal(desk.state.selected,'top-7')
    assert.equal(desk.cost.requests,5)
    // A bad preview target must leave the legitimate pending request available.
    assert.throws(()=>desk.receive({...q.replies.P,value:{id:'other'}}),/target/)
    for (const key of 'PCF') assert.equal(desk.receive(q.replies[key]),'+')
    assert.equal(desk.pending,0)
    assert.deepEqual(Array.from('RFCP',key=>display(desk.state,key)),
      ['A new choice','Scope 7','19','Details 7'])
    assert.equal(desk.cost.staleWrites,0)
  }
})

test('empty results clear selection without requesting an impossible preview',()=>{
  const one=search(3,'Previous')
  const empty=query(4,'Missing',[],'None',0,null,null)
  for (const variant of variants) {
    const d=createDesk(variant)
    d.submit(one)
    for (const f of 'RFPC') d.receive(one.replies[f])
    d.submit(empty)
    assert.equal(d.state.selected,null)
    assert.equal(display(d.state,'P'),'Loading…')
    for (const f of 'CRF') assert.equal(d.receive(empty.replies[f]),'+')
    assert.equal(display(d.state,'C'),'0')
    assert.equal(display(d.state,'R'),'No results')
    assert.equal(display(d.state,'P'),'No preview')
    assert.equal(d.pending,0)
    assert.equal(d.cost.requests,7)
  }
})

test('identical text across three revisions cannot revive an expired selection or preview',()=>{
  const first=search(8,'Earlier'), second=search(9,'Prior'), latest=search(10,'Current')
  for (const v of ['B','C']) {
    const d=createDesk(v,true)
    d.submit(first)
    assert.equal(d.receive(first.replies.R),'+')
    d.submit(second)
    d.submit(latest)
    assert.throws(()=>d.submit(latest),/revision/)
    assert.equal(d.receive(second.replies.R),'-')
    assert.equal(d.cost.requests,13)
    for (const k of 'SRPCF') assert.equal(d.receive(latest.replies[k]),'+')
    const saved=structuredClone(d.state)
    for (const q of [first,second]) {
      for (const k of q===first?'FCSP':'SCF') {
        assert.equal(d.receive(q.replies[k]),'-')
        assert.deepEqual(d.state,saved)
      }
    }
    assert.equal(d.pending,0)
    assert.equal(d.state.selected,'top-10')
    assert.equal(display(d.state,'P'),'Details 10')
    assert.deepEqual(d.cost,{requests:14,writes:6,staleWrites:0,checks:14,skipped:0})
  }
})

test('C describes the next state and the follow-up without modifying the input',()=>{
  const old=search(1,'Previous'), now=search(2,'Current')
  const d=createDesk('C')
  d.submit(now)
  const state=Object.freeze(d.state)
  const before=structuredClone(state)
  const stale=transition(state,old.replies.R)
  assert.equal(stale.state,state)
  assert.equal(stale.command,null)
  const a=transition(state,now.replies.R)
  assert.deepEqual(a,transition(state,now.replies.R))
  assert.notEqual(a.state,state)
  assert.deepEqual(a.command,{field:'P',rev:2,id:'top-2'})
  assert.deepEqual(state,before)
  assert.equal(d.pending,3)
})

test('a late preview needs its own guard even after the latest selection is correct',()=>{
  const order='rRPpfFcC'
  for (const v of ['A','B','C','B-P','C-off']) {
    const frames=trace('preview',order,v)
    const bad=!['B','C'].includes(v)
    const late=frames[3]
    assert.equal(late.token,'p')
    assert.equal(late.action,bad?'+':'-')
    assert.equal(late.state.selected,late.state.R.value[0].id)
    assert.equal(late.state.P.value.id===late.state.selected,!bad)
    assert.equal(frames[0].state.selected,null)
    assert.equal(frames[0].state.P,null)
    assert.equal(frames[2].state.P.rev,2)
  }
  for (const v of ['B','C','B-P']) {
    const skipped=trace('overlap',order,v)[4]
    assert.equal(skipped.token,'p')
    assert.equal(skipped.action,'.')
    assert.equal(skipped.cost.skipped,1)
  }
})

test('local omissions admit one obsolete field, a missing shared gate exposes every field',()=>{
  for (const key of 'RFCPS') {
    const panel=key==='S'?'extension':key==='P'?'preview':'overlap'
    const order=panel==='extension'?'RFCPSrfcps':panel==='preview'?'rRFCPfcp':'RFCPrfcp'
    const frames=trace(panel,order,'B-'+key)
    const end=frames.at(-1)
    assert.equal(end.cost.staleWrites,1)
    for (const field of fields(panel)) assert.equal(end.state[field].rev,field===key?1:2)
    for (const v of ['B','C']) assert.equal(trace(panel,order,v).at(-1).cost.staleWrites,0)
  }
  const allLate='RFCPrfcp'
  assert.equal(trace('overlap',allLate,'C-off').at(-1).cost.staleWrites,4)
  assert.deepEqual(trace('overlap',allLate,'A'),trace('overlap',allLate,'C-off'))
})

test('schedule addresses match the generator, including extension boundaries',()=>{
  for (const panel of Object.keys(panels)) {
    const total=results.panels[panel].A.total
    let n=0
    for (const order of schedules(panel)) {
      if (panel!=='extension' || n%997===0 || n===total-1) {
        assert.ok(legal(panel,order))
        assert.equal(address(panel,n),order)
        assert.equal(address(panel,order),n)
      }
      n++
    }
    assert.equal(n,total)
    for (const invalid of [-1,total,1.5,NaN,'','pRrFCfcP','rRfFcCpC']) {
      assert.throws(()=>address(panel,invalid),RangeError)
    }
  }
  assert.ok(legal('overlap','RrFfCcPp'))
  assert.throws(()=>trace('preview','RrFfCcPp','A'))
})

// Replay the actual frame-producing API used by the browser. The independent
// Python verifier checks these same digests by response positions alone.
test('all four-field browser traces reproduce the recorded ordered streams and costs',()=>{
  for (const p of ['overlap','preview']) {
    const prior=p==='preview'?'+':''
    for (const v of panels[p]) {
      const digest=createHash('sha256')
      const record=results.panels[p][v]
      const measured={}
      for (const order of schedules(p)) {
        const frames=trace(p,order,v)
        const last=frames.at(-1)
        const actions=prior+frames.map(f=>f.action).join('')
        const origins=Array.from('RFCP',k=>last.state[k].rev).join('')
        assert.equal(last.pending,0)
        assert.equal(last.state.selected,last.state.R.value[0].id)
        assert.equal(frames.map(f=>f.token).join(''),order.slice(prior.length))
        for (const [k,val] of Object.entries(last.cost)) measured[k]=(measured[k]??0)+val
        digest.update(order+':'+actions+':'+origins+'\n','ascii')
      }
      assert.equal(digest.digest('hex'),record.digest,p+'/'+v)
      for (const [k,total] of Object.entries(measured)) assert.equal(total,record[k],p+'/'+v+'/'+k)
    }
  }
})
