// A reviewed alternative is useful only if the final brief can still select it.
const Tours = (() => {
  'use strict'
  const cache = new Map()
  function pop(mask) {
    let n=0
    while(mask){ n++; mask &= mask-1 }
    return n
  }
  // Any number of edits and reopens reduces to edits after the last reopen.
  function move(from,to,saved,e) {
    const best={from,to,open:null,edit:e*pop(from^to)}
    for(let i=0; (1<<i)<=saved; i++){
      if(!(saved&(1<<i)))continue
      const edits=e*pop(i^to)
      if(1+edits<best.edit+Number(best.open!==null)){
        best.open=i
        best.edit=edits
      }
    }
    return {...best,cost:best.edit+Number(best.open!==null)}
  }
  function solve(n,e,s) {
    if(![4,8].includes(n)||![1,2,3].includes(e)||![0,1,2,3].includes(s))throw RangeError('Bad tour prices')
    const key=[n,e,s].join('/')
    if(cache.has(key))return cache.get(key)
    const ids=Array.from({length:n},(_,i)=>i)
    let level=[{at:0,seen:0,saved:0,cost:0,steps:[]}]
    const result=[]
    for(let k=1;k<=n;k++){
      const next=new Map()
      for(const state of level)for(const to of ids) {
        const bit=1<<to
        if(state.seen & bit)continue
        const route=move(state.at,to,state.saved,e)
        const seen=state.seen|bit
        for(const save of s ? [0,s] : [0]){
          const saved=state.saved|(save ? bit : 0)
          const id=(seen<<11)|(saved<<3)|to
          const compare=+(k>1)
          const cost=state.cost+route.cost+1+compare+save
          if(next.has(id)&&next.get(id).cost<=cost)continue
          const step={...route,inspect:1,compare,save,paid:cost}
          next.set(id,{at:to,seen,saved,cost,steps:[...state.steps,step]})
        }
      }
      level=next.values()
      let best
      for(const p of next.values()){
        if(best && p.cost+2>best.total) continue
        const deliveries=ids.filter(i=>p.seen&(1<<i)).map(i=>move(p.at,i,p.saved,e))
        const reserve=2+Math.max(...deliveries.map(r=>r.cost))
        const total=p.cost+reserve
        if(!best || total<best.total || (total===best.total && p.cost<best.prefix))
          best={k,setup:0,prefix:p.cost,steps:p.steps,deliveries,reserve,total}
      }
      result.push(best)
    }
    cache.set(key,result)
    return result
  }
  function compare(n=8,e=3,s=1,u=6){
    if(!s||!Number.isInteger(u)||u<0||u>12)throw RangeError('Bad setup or save price')
    return {canvas:solve(n,e,0), drafts:solve(n,e,s), parts:solve(n,1,0).map(plan=>
      ({...plan,setup:u,prefix:plan.prefix+u,total:plan.total+u,
        steps:plan.steps.map(step=>({...step,paid:step.paid+u}))}))}
  }
  function affordable(plans,b) {
    return Math.max(0,...plans.filter(p=>p.total<=b).map(p=>p.k))
  }
  function review(plan,b){
    const left=b-plan.prefix
    return {left,seen:plan.steps.filter(step=>step.paid<=b).map(x=>x.to),
      ready:plan.deliveries.filter(r=>r.cost+2<=left).map(r=>r.to)}
  }
  return {solve,compare,affordable,review}
})()
if (typeof module!=='undefined')module.exports=Tours
