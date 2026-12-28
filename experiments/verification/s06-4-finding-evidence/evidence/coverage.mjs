import assert from 'node:assert/strict'
import {covered} from '../S06.3-the-cost-of-distinct-decisions/metrics.mjs'

const pop=mask=>mask.toString(2).split('1').length-1
const mean=items=>items.reduce((a,b)=>a+b,0)/items.length
const maximum=(items,rank)=>{
  const best=Math.max(...items.map(rank))
  return items.filter(i=>rank(i)===best)
}

// Each mask holds the substitutions detected by one preview. Bits follow
// writer order, then the remaining MRFSA letters for that writer.
export function menuScores(modes,masks){
  const slots=masks.map((_,i)=>i)
  assert.equal(masks.length,6)
  assert.equal(masks.reduce((a,b)=>a|b),2**20-1)
  const byFault=Array.from({length:20},(_,k)=>
    masks.reduce((subset,mask,i)=>mask&(1<<k)?subset|1<<i:subset,0))
  const pairs=[],histogram={}
  for(const i of slots)for(const j of slots)if(i<j){
    const mask=masks[i]|masks[j],count=pop(mask)
    assert.equal(count,covered(byFault,(1<<i)|(1<<j)))
    pairs.push({i,j,mask,count})
    histogram[count]=(histogram[count]??0)+1
  }
  const optima=maximum(pairs,p=>p.count).map(({i,j})=>[i,j])
  const counts=pairs.map(p=>p.count)
  // Sample uniformly among tied first choices, then among their tied continuations.
  const starts=maximum(slots,i=>pop(masks[i]))
  const greedy=mean(starts.map(i=>{
    const value=j=>pop(masks[i]|masks[j])
    return mean(maximum(slots.filter(j=>j!==i),value).map(value))
  }))
  return {modes,masks,pairs,histogram,min:Math.min(...counts),best:Math.max(...counts),
    optima,random:mean(counts),greedy}
}

export function decodePair(order,labels){
  if(!Array.isArray(labels)||labels.length!==2||labels[0]===labels[1])return null
  const pair=Array.from(labels,label=>order.find(row=>row.label===label)?.index)
  return pair.includes(undefined)?null:pair.sort((a,b)=>a-b)
}

export function scoreChoice(menu,order,labels){
  const pair=decodePair(order,labels)
  const selected=pair&&menu.pairs.find(({i,j})=>i===pair[0]&&j===pair[1])
  const count=selected?.count??0
  return {valid:Boolean(selected),count,coverage:count/20,gapPoints:5*(menu.best-count),
    realization:count/menu.best,optimal:count===menu.best}
}
