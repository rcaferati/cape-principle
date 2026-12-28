import assert from 'node:assert/strict'
import {horizons} from './grid.mjs'

function read(entry) {
  const fields=entry.split(',')
  assert.equal(fields.length,7)
  const [event,action,screen,store,credits,cooldown,word]=fields
  assert(['S','V','-'].includes(event) && /^[012]$/.test(action))
  assert(word==='-' || /^[SV]+$/.test(word))
  return {event,write:+action,screen:+screen,store:+store,credits:+credits,
    cooldown:+cooldown,queue:word==='-'?'':word}
}

// Payload, mask, policy, cadence and fan-out are constant within one trial.
// Absolute time, previous action and audit counts do not drive the callbacks.
const key = s => JSON.stringify([s.screen,s.store,s.credits,s.cooldown,s.queue])
function summarize(trial,line) {
  const {input,c,f,policy,mask}=trial
  const snapshots=line.split(' ').map(read)
  assert.equal(snapshots.length,64)
  const initial={screen:input===0?1:2,store:1,credits:policy===4?10:-1,
    cooldown:0,queue:input===0?'S':'V'}
  const seen=new Map([[key(initial),0]])
  const prefixes=[]
  let deliveries=0,screenWrites=0,saves=0,duplicates=0,peak=1
  let firstDuplicate=-1,settledAt=-1,cycleStart=-1,cycleEnd=-1
  let previous=initial
  const growthRule=policy===0 && mask===3 && f===2
  for (const [index,state] of snapshots.entries()) {
    const t=index+1, pending=state.queue.length
    const due=previous.queue.length>0 && previous.cooldown===0
    assert.equal(state.event,due?previous.queue[0]:'-')
    assert.equal(state.cooldown,due && pending ? c-1 : Math.max(0,previous.cooldown-1))
    assert(due || (state.write===0 && previous.queue===state.queue))
    if (due) deliveries++
    if (state.write===1) screenWrites++
    if (state.write===2) {
      saves++
      if (input===0 || saves>1) {
        duplicates++
        if (firstDuplicate===-1) firstDuplicate=t
      }
    }
    // This is a structural argument specific to unconditional double emission.
    // Check every transition as well as the inductive queue-length identity.
    if (growthRule) {
      if (due) assert.equal(state.queue,previous.queue.slice(1)+(state.event==='S'?'VV':'SS'))
      assert.equal(pending,1+deliveries)
    }
    peak=Math.max(peak,pending)
    if (!pending && settledAt===-1) settledAt=t
    if (pending && cycleEnd===-1) {
      const id=key(state)
      if (seen.has(id)) {
        cycleStart=seen.get(id)
        cycleEnd=t
      } else seen.set(id,t)
    }
    if (cycleEnd!==-1) {
      const original=cycleStart+((t-cycleEnd)%(cycleEnd-cycleStart))
      assert.equal(key(state),key(original===0?initial:snapshots[original-1]))
    }
    if (horizons.includes(t)) {
      const status=settledAt!==-1?'settled':cycleEnd!==-1?'recurrent':
        growthRule && deliveries>0?'growing':'unresolved'
      const missed=Number(input!==0 && saves===0)
      prefixes.push({t,deliveries,screenWrites,saves,duplicates,missed,pending,peak,
        firstDuplicate,settledAt,status,cycleStart,cycleEnd})
    }
    previous=state
  }
  return {...trial,prefixes}
}

export function score(cases,lines) {
  assert.equal(cases.length,lines.length)
  const rows=cases.map((trial,i)=>summarize(trial,lines[i]))
  const contrasts=[]
  for (let i=0;i<rows.length;i+=4) {
    const arms=rows.slice(i,i+4)
    const {input,c,f,policy}=arms[0]
    assert.deepEqual(arms.map(r=>r.mask),[0,1,2,3])
    for (const [j,t] of horizons.entries()) {
      const item={input,c,f,policy,t}
      for (const name of ['duplicates','missed','deliveries','pending']) {
        const [off,a,b,both]=arms.map(r=>r.prefixes[j][name])
        item[name]=[off,a,b,both,both-a-b+off]
      }
      contrasts.push(item)
    }
  }
  return {rows,contrasts}
}

export function verdicts(predictions,{rows,contrasts},differences) {
  const at=(input,c,f,policy,t)=>rows.find(r=>r.input===input && r.c===c &&
    r.f===f && r.policy===policy && r.mask===3).prefixes.find(p=>p.t===t)
  const echo=at(0,1,1,0,8)
  const slow=at(0,3,1,0,64)
  const each=rows.map(r=>({...r,...r.prefixes.at(-1)}))
  const both=each.filter(r=>r.mask===3)
  const count=status=>each.filter(r=>r.status===status).length
  const errors=policy=>both.filter(r=>r.policy===policy).reduce((s,r)=>s+r.duplicates+r.missed,0)
  const results={
    echo:echo.duplicates,
    interaction:contrasts.find(r=>r.input===0 && r.c===1 && r.f===1 &&
      r.policy===0 && r.t===8).duplicates[4],
    isolated:each.filter(r=>r.mask!==3).reduce((s,r)=>s+r.duplicates,0),
    period:slow.cycleEnd-slow.cycleStart,
    transient:at(1,3,1,0,64).cycleEnd,
    double:at(0,1,2,0,8).duplicates,
    backlog:at(0,1,2,0,8).pending,
    slow:at(0,3,2,0,64).pending,
    lost:both.filter(r=>r.policy===1&&r.input===1&&r.missed>0).length,
    changed:both.filter(r=>r.policy===1&&r.input===2&&r.missed>0).length,
    revision:errors(2),
    origin:errors(3),
    quiet:at(1,1,2,2,64).screenWrites,
    refresh:at(1,1,2,3,64).screenWrites,
    fuse:both.filter(r=>r.policy===4&&r.prefixes.find(p=>p.t===8).status==='unresolved').length,
    drain:Math.max(...each.filter(r=>r.policy===4).map(r=>r.settledAt)),
    settled:count('settled'),
    cycles:count('recurrent'),
    growth:count('growing'),
    positive:contrasts.filter(r=>r.t===64&&r.duplicates[4]>0).length,
    agreement:differences
  }
  assert.deepEqual(predictions.map(p=>p.id),Object.keys(results))
  return predictions.map(p=>({...p,actual:results[p.id]}))
}
