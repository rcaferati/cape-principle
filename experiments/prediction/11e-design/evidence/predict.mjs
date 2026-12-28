// No controller dependency. Only the calibration labels are used for fitting.
export function* candidates(){
  for(const repair of [4,3,5,2,6,1,0,8])
  for(const late of [4,0,2,8,16])
  for(const credit of [0,2,4,8,12])
  for(const primacy of [0,1,2])
  for(const proof of [4,3,2,1,0])
  for(const cap of [true,false])yield {repair,late,credit,primacy,proof,cap}
}
export function features({budget,offers,restore}){
  return offers.map(({base,hint,recommended,preview},i)=>({
    base,hint,bonus:Number(recommended),i,budget,restore,
    sum:preview?preview.reduce((a,b)=>a+b,0):4*hint
  }))
}
export function infer(row,m){
  let best=Infinity,pos=-1
  for(const {base,hint,bonus,i,budget,restore,sum} of row){
    // Sixteenths of a tick for the estimated work. Integer tie breaking.
    let work=(4-m.proof)*4*hint+m.proof*sum
    if(m.cap&&restore!==null)work=Math.min(work,16*restore)
    const score=64*base+m.repair*work+m.late*Math.max(0,16*(base-budget)+work)
      +16*(m.primacy*i-m.credit*bonus)
    if(score<best){best=score;pos=i}
  }
  return pos
}
export function fit(rows,labels){
  const inputs=rows.map(r=>features(r.view))
  let wrong=Infinity,selected,ties=0,count=0
  for(const m of candidates()){
    count++
    let misses=0
    for(let i=0;i<inputs.length;i++)if(infer(inputs[i],m)!==labels[i])misses++
    if(misses<wrong){selected=m;wrong=misses;ties=1}
    else if(misses===wrong)ties++
  }
  return {count,selected,wrong,ties,decisions:labels.length}
}
// Analytical task value for a single route chosen before the press is known.
export function forecastMasks({album,budget,arm}){
  return album.offers.map(({base,masks})=>masks.reduce((value,mask,p)=>{
    let resets=0
    for(let b=mask;b;b&=b-1)resets++
    const cost=base+Math.min(resets,arm===3?album.restore:Infinity)
    return value+(cost<=budget?1<<p:0)
  },0))
}
