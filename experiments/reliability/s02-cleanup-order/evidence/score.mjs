import {isDeepStrictEqual as equal} from 'node:util'
import {sizes, policies} from './protocol.mjs'

export function measure({n}, {slots, initial, steps}) {
  const active = new Set(Array.from({length:n}, (_,i) => i+1))
  const protectedIndex = initial.length - 1
  const unsafe = new Set()
  const affected = [], changed = [], conditions = []
  let writes = 0, badCells = 0, badSteps = 0, retiredCells = 0
  let last = initial, intact = initial[protectedIndex] === -1
  for (const {id,write,values} of steps) {
    active.delete(id)
    affected.push(id)
    if (write) writes++
    if (!equal(last,values)) changed.push(id)
    const target = Array(protectedIndex).fill(0)
    for (const live of active) target[slots[live-1]] = live
    let wrong = false
    for (const [j,want] of target.entries()) {
      if (values[j] !== want) {
        wrong = true
        badCells++
        unsafe.add(j)
      }
      if (values[j] > 0 && !active.has(values[j])) retiredCells++
    }
    if (values[protectedIndex] !== -1) intact = false
    if (wrong || values[protectedIndex] !== -1) badSteps++
    last = values
  }
  for (let j=0; j<protectedIndex; j++) {
    if (last[j] === 0) conditions.push('base:'+j)
    if (!unsafe.has(j)) conditions.push('safe:'+j)
  }
  for (let id=1; id<=n; id++) if (changed.includes(id)) conditions.push('changed:'+id)
  if (intact) conditions.push('sentinel')
  const final = last.every((value,i) => value === (i === protectedIndex ? -1 : 0))
  return {final,history:badSteps===0 && intact,badSteps,badCells,retiredCells,writes,affected,changed,conditions}
}

export function compare(trials) {
  const rows = []
  for (let i=0; i<trials.length; i+=2) {
    const {n,layout,policy,js,metrics} = trials[i]
    const a = metrics.conditions, b = trials[i+1].metrics.conditions
    const possible = []
    for (let j=0; j<js.initial.length-1; j++) possible.push('base:'+j,'safe:'+j)
    for (let id=1; id<=n; id++) possible.push('changed:'+id)
    possible.push('sentinel')
    rows.push({n,layout,policy,
      both:possible.filter(c=>a.includes(c) && b.includes(c)),
      either:possible.filter(c=>a.includes(c) || b.includes(c))})
  }
  return rows
}

export function score({compiler,trials,comparisons}, predictions) {
  const count = test => trials.filter(test).length
  const per = test => policies.map(p=>count(t=>t.policy===p && test(t.metrics)))
  const get = (n,layout,policy,order) =>
    trials.find(t=>t.n===n && t.layout===layout && t.policy===policy && t.order===order).metrics
  const at32 = (layout,order,fn) => policies.map(p=>fn(get(32,layout,p,order)))
  const scale = layout => sizes.map(n=>get(n,layout,'reset','forward').badCells)
  const observed = {
    P1: compiler,
    P2: [trials.length,count(t=>!equal(t.js,t.ts)),trials.reduce((sum,t)=>sum+t.js.steps.length,0),
      count(t=>new Set(t.metrics.affected).size===t.n && t.metrics.conditions.includes('sentinel'))],
    P3: ['final','history'].map(field=>count(t=>t.layout==='solo' && t.metrics[field])),
    P4: per(m=>m.final),
    P5: per(m=>m.history),
    P6: per(m=>m.final && !m.history),
    P7: {forward:at32('shared','forward',m=>m.badSteps),reverse:at32('shared','reverse',m=>m.badSteps)},
    P8: {pairs:at32('pairs','forward',m=>m.badCells),woven:at32('woven','forward',m=>m.badCells)},
    P9: comparisons.filter(c=>c.n===32 && c.layout==='shared').map(c=>[c.both.length,c.either.length]),
    P10: {pairs:scale('pairs'),woven:scale('woven'),
      writes:at32('shared','forward',m=>m.writes),changed:at32('shared','forward',m=>m.changed.length)}
  }
  return Object.entries(predictions).map(([id,predicted])=>({
    id,predicted,observed:observed[id],match:equal(predicted,observed[id])
  }))
}
