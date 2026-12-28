// Retrospective regression audit. Use the public worker and order generator,
// independently derive each expected state from the contract in PLAN.md.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {createDesk, panels, samples, schedules} from './desk.mjs'

const four = ['A','B','C','B-R','B-F','B-C','B-P','C-off']
const cases = {
  overlap:   {alphabet:'rRfFcCpP',   arms:four, total:10080},
  preview:   {alphabet:'rRfFcCpP',   arms:four, total:2520},
  extension: {alphabet:'rRfFcCpPsS', arms:['A','B','C','B-S'], total:907200}
}

// Supply immutable, independently specified payloads. Identity at every
// snapshot then also checks content, including the second result and preview.
function immutable(value) {
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) immutable(child)
    Object.freeze(value)
  }
  return value
}
function fixture(rev,text,R,F,C,S,P) {
  const replies = {}
  for (const [field,value] of Object.entries({R,F,C,S,P})) replies[field]={field,rev,value}
  return immutable({rev,text,replies})
}
const inputs = [
  fixture(1,'Eye',[{id:'iris',title:'Iris structure'},{id:'vision',title:'Visual acuity'}],
    'All traits',24,'Eye anatomy',{id:'iris',text:'Structure of the iris'}),
  fixture(2,'Eye color',[{id:'color',title:'Eye color'},{id:'pigment',title:'Iris pigmentation'}],
    'Pigmentation',6,'Iris color',{id:'color',text:'Variation in iris color'})
]
const urls = ['?q=Eye','?q=Eye%20color']

// For these panels the protection rule determines the admission of each
// letter before the order is known. Only old results in preview precede reset.
function policy(panel,variant) {
  const guards = variant==='A'||variant==='C-off' ? '' :
    'RFCPS'.replace(variant.startsWith('B-') ? variant[2] : '', '')
  const events = {}
  for (const token of cases[panel].alphabet) {
    const field=token.toUpperCase(), latest=field===token
    const current=latest || (panel==='preview' && token==='r')
    const issued=token!=='p' || panel==='preview' || !guards.includes('R')
    const check=issued && guards.includes(field)
    const commit=issued && (current || !check)
    events[token]={field,reply:inputs[Number(latest)].replies[field],
      current,issued,check,commit,code:commit?'+':issued?'-':'.'}
  }
  return {variant,events}
}

function audit(panel,order,{variant,events},desk) {
  const visible={R:null,F:null,C:null,P:null,S:null}
  let revision=0, requests=0, pending=0, writes=0, staleWrites=0, checks=0, skipped=0, snapshots=0
  function inspect() {
    snapshots++
    const s=desk.state, c=desk.cost
    if (s.rev!==revision || s.text!==inputs[revision-1].text || s.url!==urls[revision-1] ||
        s.selected!==(visible.R?.value[0].id ?? null) ||
        s.R!==visible.R || s.F!==visible.F || s.C!==visible.C ||
        s.P!==visible.P || s.S!==visible.S || desk.pending!==pending ||
        c.requests!==requests || c.writes!==writes || c.staleWrites!==staleWrites ||
        c.checks!==checks || c.skipped!==skipped) {
      assert.deepEqual({state:s,pending:desk.pending,cost:c},{
        state:{...visible,rev:revision,text:inputs[revision-1].text,url:urls[revision-1],
          selected:visible.R?.value[0].id ?? null},
        pending,cost:{requests,writes,staleWrites,checks,skipped}
      }, `History mismatch in ${panel}/${variant}/${order} at snapshot ${snapshots}`)
    }
  }
  function submit() {
    desk.submit(inputs[revision++])
    visible.R=visible.F=visible.C=visible.P=visible.S=null
    const initial=panel==='extension'?4:3
    requests+=initial
    pending+=initial
    inspect()
  }
  submit()
  if (panel!=='preview') submit()
  for (const letter of order) {
    const e=events[letter]
    const actual=desk.receive(e.reply)
    if (actual!==e.code) assert.fail(`Admission mismatch in ${panel}/${variant}/${order} at ${letter}`)
    if (e.issued) pending--
    else skipped++
    if (e.check) checks++
    if (e.commit) {
      visible[e.field]=e.reply
      writes++
      if (!e.current) staleWrites++
      if (e.field==='R') { requests++; pending++ }
    }
    inspect()
    if (panel==='preview' && letter==='r') submit()
  }
  if (pending!==0) assert.fail('Outstanding requests at completion')
  return snapshots
}

// A fixed-length decimal encoding gives a strict ordering on the published
// alphabets. A legal, strictly increasing stream of the right size is complete.
function orderKey(panel,order,alphabet) {
  let key=0, mask=0
  for (const ch of order) {
    const digit=alphabet.indexOf(ch)
    if (digit<0 || mask & (1<<digit)) assert.fail('Unknown or repeated slot in '+order)
    mask|=1<<digit
    key=10*key+digit
  }
  if (mask!==(1<<alphabet.length)-1 || order.indexOf('r')>order.indexOf('p') ||
      order.indexOf('R')>order.indexOf('P') || (panel==='preview' && order[0]!=='r'))
    assert.fail('Invalid order in '+panel+': '+order)
  return key
}

test('independent replay checks every submission and every response slot on every desk', t=>{
  assert.deepEqual(inputs,samples)
  assert.deepEqual(Object.keys(cases),Object.keys(panels))
  let snapshots=0, executions=0
  for (const [panel,{alphabet,arms,total}] of Object.entries(cases)) {
    assert.deepEqual(panels[panel],arms)
    const rules=arms.map(arm=>policy(panel,arm))
    let previous=-1, count=0
    for (const order of schedules(panel)) {
      const key=orderKey(panel,order,alphabet)
      if (previous>=key) assert.fail('Duplicate or out-of-order schedule '+order)
      previous=key
      count++
      for (const rule of rules) {
        const desk=createDesk(rule.variant,panel==='extension')
        snapshots+=audit(panel,order,rule,desk)
        executions++
      }
    }
    assert.equal(count,total)
  }
  assert.equal(executions,3729600)
  assert.equal(snapshots,44553600)
  t.diagnostic(`Checked ${snapshots} snapshots across ${executions} executions.`)
})

// Synthetic shared-driver defect injected only into this test's desk instance.
// A rejected suggestion leaks into an empty field. Its genuine successor
// erases the evidence before the terminal check. No frozen file is changed.
function leaky(variant) {
  const desk=createDesk(variant,true)
  const receive=desk.receive
  desk.receive=e=>{
    const code=receive(e)
    if (code==='-' && e.field==='S' && !desk.state.S) desk.state.S=e
    return code
  }
  return desk
}

test('a shared transient leak fails history even with identical final states, actions and costs',()=>{
  const order='srRfFcCpPS'
  const leaks=['B','C'].map(variant=>leaky(variant))
  const clean=createDesk('B',true)
  for (const d of [clean,...leaks]) for (const q of inputs) d.submit(q)
  const {events}=policy('extension','B')
  for (const letter of order) {
    const e=events[letter].reply
    const code=clean.receive(e)
    for (const d of leaks) {
      assert.equal(d.receive(e),code)
      assert.deepEqual(d.cost,clean.cost)
      assert.equal(d.pending,clean.pending)
    }
    assert.deepEqual(leaks[0].state,leaks[1].state)
    if (letter==='s') {
      assert.equal(code,'-')
      assert.equal(clean.state.S,null)
      assert.equal(leaks[0].state.S.rev,1)
    }
  }
  for (const d of leaks) assert.deepEqual(d.state,clean.state)
  for (const arm of ['B','C']) {
    assert.throws(()=>audit('extension',order,policy('extension',arm),leaky(arm)),
      /History mismatch .* at snapshot 3/)
  }
})
