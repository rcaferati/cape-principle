import assert from 'node:assert/strict'
import {frames,sites} from './design.mjs'

export const policyMasks=row=>row.mask.slice(0,35).filter((_,i)=>i%7<4)
export const covered=(masks,subset)=>masks.reduce((n,m)=>n+Number(Boolean(m&subset)),0)
const pop=n=>n.toString(2).split('1').length-1
const subsets=Array.from({length:512},(_,i)=>i).sort((a,b)=>pop(a)-pop(b)||a-b)
const sizes=subsets.map(pop)

// Visit subsets in the frozen tie order. Update only on a strict improvement.
export function solve(masks){
  const best=[],levels=[]
  let count=-1,choice=0,i=0
  for(let b=0;b<=9;b++){
    while(i<subsets.length&&sizes[i]<=b){
      const candidate=subsets[i++],value=covered(masks,candidate)
      if(value>count){count=value;choice=candidate}
    }
    best.push(choice)
    levels.push(count)
  }
  const min=levels.indexOf(masks.length)
  return {best,min:min<0?null:min}
}

export const total=(rows,f)=>rows.reduce((s,r)=>s+f(r),0)
export const mean=(rows,f)=>total(rows,f)/rows.length
export function summarize(rows){
  const groups=frames.map(d=>rows.filter(r=>new Set(r.id).size===d))
  assert.deepEqual(groups.map(g=>g.length),[5,300,1500,120])
  const placements=new Map()
  for(const row of groups[2]){
    const key=[...row.id].sort().join('')
    if(!placements.has(key))placements.set(key,new Set())
    placements.get(key).add(row.guarded.min)
  }
  const range=values=>Math.max(...values)-Math.min(...values)
  const guard=r=>r.guarded.min
  const grouped=r=>r.guarded.grouped
  const overall={
    growth:mean(groups[3],guard)-mean(groups[0],guard),
    three:mean(groups[2],guard),
    sensitive:[...placements.values()].filter(v=>v.size>1).length,
    guard:mean(rows,r=>r.distributed.min-guard(r)),
    audit:rows.filter(r=>r.guarded.auditMin<r.distributed.min).length,
    one:100*total(rows,r=>covered(policyMasks(r),r.guarded.best[1]))/(20*rows.length),
    spread:Math.max(...['distributed','guarded'].map(k=>range(groups.map(g=>mean(g,r=>r[k].explicit))))),
    grouped:mean(groups[3],grouped)/mean(groups[0],grouped),
    impact:5*total(rows,r=>r.wrong[35])/total(rows,r=>total(sites,w=>r.wrong[7*w+4]))
  }
  const byCount=groups.map((g,i)=>{
    const summary={policies:frames[i],objectives:g.length,entries:mean(g,r=>r.entries),auditMin:mean(g,r=>r.guarded.auditMin)}
    for(const key of ['distributed','guarded']){
      const fields=['min','grouped','explicit']
      summary[key]=Object.fromEntries(fields.map(k=>[k,mean(g,r=>r[key][k])]))
      summary[key].certified=Array.from({length:10},(_,b)=>g.filter(r=>r[key].min<=b).length)
    }
    return summary
  })
  return {overall,byCount}
}
