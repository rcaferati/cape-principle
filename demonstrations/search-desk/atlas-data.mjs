// Read-only projections of the frozen Search Desk. Each row keeps its replay number.
import {schedules, trace, terminal, fields} from './desk.mjs'

export function atlasRows(variant) {
  const rows=[]
  for(const order of schedules('overlap')){
    const frames=trace('overlap',order,variant)
    const end=frames.at(-1), last=end.state
    const base=variant==='A'?last:trace('overlap',order,'A').at(-1).state
    const masks=frames.map(f=>{
      let n=0
      for(const k of fields('overlap')) if(f.state[k]?.rev===1) n++
      return n
    })
    rows.push({order,base:terminal(base,'overlap'),final:terminal(last,'overlap'),
      masks,exposed:masks.filter(Boolean).length,writes:end.cost.staleWrites})
  }
  return rows
}

const oldCount=v=>v.split('1').length-1

// Allocate sectors by the unguarded run. Keep their sizes and point identities
// fixed when applying protection. This makes before/after comparisons paired.
export function atlasLayout(rows) {
  const bins=new Map()
  rows.forEach(({base},i)=>{
    if(!bins.has(base))bins.set(base,[])
    bins.get(base).push(i)
  })
  const cohorts=[...bins].sort(([a],[b])=>oldCount(a)-oldCount(b)||Number(b)-Number(a))
  let start=-Math.PI/12
  return cohorts.map(([base,indices])=>{
    const span=2*Math.PI*indices.length/rows.length
    // Sort within each sector by its original number of stale slots, then ID.
    // In other policies reconstruct that order from the unchanged reply stream.
    const durations=indices.map(i=>{
      const seen=new Set()
      let count=0
      for(const ch of rows[i].order){
        const key=ch.toUpperCase()
        if(ch===key)seen.delete(key)
        else seen.add(key)
        if(seen.size)count++
      }
      return [count,i]
    })
    durations.sort(([a,i],[b,j])=>a-b||i-j)
    const dots=[]
    // 42 concentric rows. The counts of symmetric rows sum to 20 per 420 orders.
    for(let ring=0;ring<42;ring++){
      const n=Math.round(4.6+10.8*ring/41)*(indices.length/420)
      const radius=88+(ring+.5)*4.8
      for(let i=0;i<n;i++){
        const a=start+span*(i+.9)/(n+.8)
        dots.push({x:350+radius*Math.sin(a), y:350-radius*Math.cos(a)})
      }
    }
    if(dots.length!==indices.length)throw Error('Incomplete sector')
    const group={base,indices:durations.map(pair=>pair[1]),dots,start,end:start+span}
    start+=span
    return group
  })
}
