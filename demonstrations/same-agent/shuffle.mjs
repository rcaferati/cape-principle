// Post-collection reference for Scan at eight. Keep the recorded S orders intact.
// Count orders by the set of earlier reads and the card enabling the first pass.
const factorial=[1]
for(let i=1;i<=12;i++)factorial.push(i*factorial[i-1])
export const orderCount=factorial[12]

export function uniformWins(job){
  // Full tests every assignment in ID order, including rejected assignments.
  const bits=new Map(job.cards.map((c,i)=>[c.id,1<<i]))
  const plans=job.rounds[0][0].runs[2].events.filter(s=>/^[=-]/.test(s)).map(s=>({
    pass:s[0]==='=',
    mask:s.slice(1).match(/../g).reduce((m,id)=>m|bits.get(id),0)
  }))
  if(!plans.some(p=>p.pass))return 0
  let winners=0
  for(let prior=0;prior<1<<12;prior++){
    let k=0
    for(let m=prior;m;m&=m-1)k++
    if(k>5)continue // leave one read, one test and one commitment
    const earlier=plans.filter(p=>(p.mask&prior)===p.mask)
    if(earlier.some(p=>p.pass))continue // a different read was decisive
    for(let next=1;next<1<<12;next<<=1){
      if(prior&next)continue
      const seen=prior|next
      let work=k+1+earlier.length
      for(const p of plans){
        if(!(p.mask&next)||(p.mask&seen)!==p.mask)continue
        if(++work+1>8)break
        if(p.pass){
          winners+=factorial[k]*factorial[11-k]
          break
        }
      }
    }
  }
  return winners
}

export function shuffleReference(jobs){
  return jobs.map(j=>({
    orders:uniformWins(j),
    lastSlots:new Set(j.rounds.map(row=>row[2].order.at(-1))).size
  }))
}
