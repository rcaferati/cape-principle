import {isDeepStrictEqual} from 'node:util'

export function measure(n,orders,foreign,record,costs) {
  const paths=new Set()
  let final=0, correct=0, hidden=0, unsafe=0, blocked=0, writes=0, invalidWrites=0, missedWrites=0
  for(const [i,order] of orders.entries()){
    const offset=i*n*2
    let peak=0, path='', pass=true, leak=false, loss=false
    for(let step=0;step<n;step++){
      const revision=Number(order[step])
      const required=revision!==foreign && revision>peak
      if(required) peak=revision
      const action=record[offset+step]
      if(action!=='.'){
        path+=action
        writes++
        if(Number(action)===foreign){ leak=true; invalidWrites++ }
      }
      if(required && action!==order[step]){ loss=true; missedWrites++ }
      if(action!==(required?order[step]:'.') || Number(record[offset+n+step])!==peak) pass=false
    }
    paths.add(path)
    const end=Number(record[offset+2*n-1])===peak
    final+=Number(end)
    correct+=Number(pass)
    hidden+=Number(end && !pass)
    unsafe+=Number(leak)
    blocked+=Number(loss)
  }
  return {histories:paths.size,final,correct,hidden,unsafe,blocked,writes,invalidWrites,missedWrites,...costs}
}

const rows=(d,kind,site=0)=>d.variants.find(v=>v.kind===kind && v.site===site).conditions
const sum=(array,fn)=>array.reduce((total,x)=>total+fn(x),0)
const total=(d,kind,metric,site=0)=>sum(rows(d,kind,site),r=>r.metrics[metric])
const prior=(d,metric)=>sum(rows(d,'prior').slice(1),r=>r.metrics[metric])
const perSite=(d,fn)=>Array.from({length:d.sites},(_,i)=>fn(i+1))
const fields=(keys,fn)=>Object.fromEntries(keys.map(key=>[key,fn(key)]))

export function score({cells,compiler},predictions){
  const all=cells.flatMap(c=>c.designs)
  const programs=all.flatMap(d=>d.variants)
  const seven=cells.at(-1).designs
  const clean=metric=>cells.map(c=>rows(c.designs[0],'fixed')[0].metrics[metric])
  const values={
    P1:compiler,
    P2:{
      modules:programs.length,
      different:programs.flatMap(p=>p.conditions).filter(r=>r.js!==r.ts).length,
      disagree:sum(cells,c=>rows(c.designs[0],'fixed').filter((r,f)=>c.designs.some(d=>rows(d,'fixed')[f].js!==r.js)).length),
      baseline:all.filter(d=>rows(d,'prior')[0].js!==rows(d,'fixed')[0].js).length
    },
    P3:fields(['sites','sinks'],key=>seven.map((_,i)=>cells.map(c=>c.designs[i][key]))),
    P4:{histories:clean('histories'),correct:clean('correct'),
      violations:seven.map((_,i)=>sum(cells,c=>sum(rows(c.designs[i],'fixed'),r=>c.orders.length-r.metrics.correct)))},
    P5:fields(['decisions','permissions','comparisons','writes','transitions','effects'],key=>seven.map(d=>total(d,'fixed',key))),
    P6:rows(seven[0],'prior').slice(1).map(r=>r.metrics.unsafe),
    P7:fields(['unsafe','hidden','invalidWrites','missedWrites'],key=>seven.map(d=>prior(d,key))),
    P8:seven.map(d=>perSite(d,i=>d.sites===1?prior(d,'unsafe'):total(d,'miss','unsafe',i))),
    P9:seven.map(d=>perSite(d,i=>total(d,'deny','blocked',i))),
    P10:{
      invalid:cells.map(c=>prior(c.designs[0],'invalidWrites')),
      missed:cells.map(c=>prior(c.designs[0],'missedWrites')),
      denied:seven.map(d=>sum(d.variants.filter(v=>v.kind==='deny'),v=>v.conditions[0].metrics.missedWrites))
    }
  }
  return Object.entries(predictions).map(([id,predicted])=>({
    id,predicted,observed:values[id],match:isDeepStrictEqual(values[id],predicted)
  }))
}
