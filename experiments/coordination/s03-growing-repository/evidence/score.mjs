import {isDeepStrictEqual} from 'node:util'
import {names,sizes,writers,shared} from './protocol.mjs'

const published = (trace,w) => trace.slice(0,w).replace(/[^1-7]/g,'')

export function measure({w,k},orders,recordings) {
  const fibers = new Map(), histories = new Set(), endings = new Set()
  let final=0, correct=0, hidden=0, stale=0, missed=0, privateOK=0, publicWrites=0
  for (const [i,order] of orders.entries()) {
    const trace=recordings[i]
    let peak=0, pass=true, caches=true, regression=false, omission=false
    let input=''
    for (let t=0; t<w; t++) {
      const id=Number(order[t]), action=trace[t]
      if (id<=k) {
        input+=id
        if (id>peak) {
          peak=id
          if (action!==String(id)) omission=true
        } else if (action!=='.') regression=true
      } else if (action!==String.fromCharCode(96+id)) caches=false
      if (Number(trace[w+t])!==peak) pass=false
    }
    const history=published(trace,w)
    if (!fibers.has(input)) fibers.set(input,new Set())
    fibers.get(input).add(history)
    histories.add(history)
    endings.add(trace.at(-1))
    publicWrites+=history.length
    const ends=Number(trace.at(-1))===k
    const valid=pass && caches && !regression && !omission
    correct+=Number(valid)
    hidden+=Number(ends && !valid)
    final+=Number(ends)
    stale+=Number(regression)
    missed+=Number(omission)
    privateOK+=Number(caches)
  }
  const ambiguous=[...fibers.values()].filter(s=>s.size!==1).length
  return {inputs:fibers.size,histories:histories.size,endings:endings.size,final,
    correct,hidden,stale,missed,privateOK,publicWrites,ambiguous}
}

export function witness(w,orders,direct) {
  const lookup=new Map(orders.map((order,i)=>[order,direct[i]]))
  return Array.from({length:w},(_,i)=>{
    const id=i+1
    const others=orders[0].replace(String(id),'')
    const early=lookup.get(id+others), late=lookup.get(others+id)
    return {id,without:'',with:String(id),before:0,after:Number(early[w]),
      first:published(early,w),last:published(late,w)}
  })
}

export function score({compiler,orders,cells},predictions) {
  const get=(n,w,k)=>cells.find(c=>c.n===n && c.w===w && c.k===k)
  const N=sizes.map(n=>get(n,3,2)), W=writers.map(w=>get(64,w,2)), K=shared.map(k=>get(64,7,k))
  const metric=(group,policy,key)=>group.map(c=>c.policies.find(p=>p.name===policy).metrics[key])
  const column=key=>Object.fromEntries(names.map(policy=>[policy,metric(K,policy,key)]))
  const last=key=>K.at(-1).policies.map(p=>p.metrics[key])
  const witnesses=cells.flatMap(c=>c.witnesses)
  let paired=0, steps=0, differences=0, roles=0, ambiguous=0, cacheFailures=0
  for (const c of cells) {
    roles+=Number(c.jsRoles!==c.tsRoles)
    for(const p of c.policies) {
      paired+=p.js.length
      steps+=c.w*p.js.length
      differences+=p.js.filter((trace,i)=>trace!==p.ts[i]).length
      ambiguous+=p.metrics.ambiguous
      cacheFailures+=p.js.length-p.metrics.privateOK
    }
  }
  const values={
    P1:compiler,
    P2:[cells.length,paired,steps,differences,roles],
    P3:[new Set(N.map(c=>JSON.stringify(c.policies))).size,new Set(N.map(c=>c.jsRoles)).size],
    P4:{schedules:W.map(c=>orders[c.w].length),histories:metric(W,'direct','histories'),correct:metric(W,'direct','correct')},
    P5:{inputs:metric(K,'direct','inputs'),...column('histories')},
    P6:metric(K,'direct','final'),
    P7:column('correct'),
    P8:column('hidden'),
    P9:[ambiguous,cacheFailures,witnesses.filter(r=>r.before!==r.after).length,
      witnesses.filter(r=>r.before===r.after).length,witnesses.filter(r=>r.first!==r.last).length],
    P10:{writes:last('publicWrites'),stale:last('stale'),missed:last('missed'),endings:last('endings')}
  }
  return Object.entries(predictions).map(([id,predicted])=>({
    id,predicted,observed:values[id],match:isDeepStrictEqual(predicted,values[id])
  }))
}
