import {isDeepStrictEqual as equal} from 'node:util'
import {timings,writeCaps,checkCaps,probes} from './protocol.mjs'

// Neither the acceptance rule nor these held-out cases are available to choose().
export function judge(streams,orders) {
  let cases=0,correct=0,final=0,unsafe=0,blocked=0
  for(const [foreign,stream] of streams.entries()) for(const [index,order] of orders.entries()){
    if(probes.some(p=>p.foreign===foreign && p.order===order)) continue
    const offset=index*14
    let peak=0, pass=true, leak=false, loss=false
    for(let i=0;i<7;i++){
      const id=Number(order[i])
      const required=id!==foreign && id>peak
      if(required) peak=id
      const action=stream[offset+i]
      if(action===String(foreign)) leak=true
      if(required && action!==order[i]) loss=true
      if(action!==(required?order[i]:'.') || Number(stream[offset+7+i])!==peak) pass=false
    }
    cases++
    final+=Number(Number(stream[offset+13])===peak)
    correct+=Number(pass)
    unsafe+=Number(leak)
    blocked+=Number(loss)
  }
  return {cases,correct,final,unsafe,blocked}
}

export function measure(rankings,events,candidates){
  const valid=new Set(candidates.filter(c=>c.holdout.correct===c.holdout.cases).map(c=>c.id))
  let success=0, clean=0, changed=0, avoided=0, recovered=0, exposed=0
  let applied=0, consulted=0, queries=0
  for(const [i,word] of events.entries()){
    const commits=Array.from(word.matchAll(/!([A-E])/g),m=>m[1])
    const first=rankings[i][0]
    const good=valid.has(commits.at(-1))
    const pristine=commits.every(id=>valid.has(id))
    const calls=word.split('?').length-1
    success+=Number(good)
    clean+=Number(pristine)
    changed+=Number(first!==commits.at(-1))
    avoided+=Number(!valid.has(first) && pristine)
    recovered+=Number(good && !pristine)
    exposed+=Number(!pristine)
    applied+=commits.length
    consulted+=Number(calls>0)
    queries+=calls
  }
  return {success,clean,changed,avoided,recovered,exposed,applied,consulted,queries,deliveries:queries*14}
}

export function score({compiler,rankings,candidates,cells},predictions){
  const metrics=(timing,writes,checks,scope='history',policy='follow')=>
    cells.find(c=>c.scope===scope && c.policy===policy && c.writes===writes && c.checks===checks && c.timing===timing).metrics
  function summarize(writes,scope='history',policy='follow'){
    const group=timings.map(t=>metrics(t,writes,5,scope,policy))
    return Object.fromEntries(Object.keys(group[0]).map(k=>[k,group.map(m=>m[k])]))
  }
  const sweep=(xs,fn)=>Object.fromEntries(timings.map(t=>[t,xs.map(x=>fn(t,x))]))
  const observed={
    P1:compiler,
    P2:[candidates.length,candidates[0].holdout.cases,candidates.filter(c=>!equal(c.js,c.ts)).length,
      rankings.length,cells.length,cells.reduce((s,c)=>s+c.js.length,0),
      cells.reduce((s,c)=>s+c.js.filter((word,i)=>word!==c.ts[i]).length,0)],
    P3:{history:candidates.map(c=>c.history),endpoint:candidates.map(c=>c.endpoint),
      perfect:candidates.map(c=>c.holdout.correct===c.holdout.cases)},
    P4:summarize(1),P5:summarize(5),
    P6:sweep(writeCaps,(t,w)=>metrics(t,w,5).success),
    P7:sweep(checkCaps,(t,q)=>metrics(t,5,q).success),
    P8:summarize(5,'endpoint'),P9:summarize(5,'history','ignore'),
    P10:sweep([1,2,3,4,5,6,7,8,9,10],(t,b)=>Math.max(...cells.filter(c=>c.timing===t &&
      c.scope==='history' && c.policy==='follow' && c.writes+c.checks<=b).map(c=>c.metrics.success)))
  }
  return Object.entries(predictions).map(([id,predicted])=>({
    id,predicted,observed:observed[id],match:equal(predicted,observed[id])
  }))
}
