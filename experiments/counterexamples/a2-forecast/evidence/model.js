// Slots 0,1 belong to route A. Slots 2,3 belong to B. Index by route*2 + world.
const Forecast=(()=>{
  'use strict'
  const first=[2,2,0,3], lure=[4,4,3,3], aligned=[4,3,3,4]
  function decide(table,depth,bit,order,names){
    // The only world-dependent input to this function is bit. null means sealed.
    const worlds=bit===null?[0,1]:[bit,bit]
    const candidates=order.map(route=>{
      const values=worlds.map(w=>depth===1 ? first[route*2+w] : +(table[route*2+w]===4))
      return {name:names[route],values,utility:(values[0]+values[1])/2}
    })
    const index=+(candidates[1].utility>candidates[0].utility)
    return {forecast:bit,candidates,choice:candidates[index].name}
  }
  function run(table,depth,arm,world,priority=0,rotation=0){
    if(![1,2].includes(depth)||![world,priority,rotation].every(i=>[0,1].includes(i))||
       !['early','late','ignore'].includes(arm)||table.length!==4||
       !table.every(x=>Number.isInteger(x)&&x>=0&&x<=4))throw RangeError('Invalid forecast problem')
    const labels=rotation?'BA':'AB', order=[priority,1-priority]
    const pre=decide(table,depth,arm==='early'?world:null,order,labels)
    const slot=2*labels.indexOf(pre.choice)+world
    const states=[0,first[slot],table[slot]].map(lit=>({lit,archive:'intact'}))
    return {pre,world,states,readback:states[2].lit,success:+(states[2].lit===4),
      costs:{forecast:1,moves:2,verification:1,evaluations:4,memoryBits:1,training:0}}
  }
  // A policy is a pair of choices, one per visible signal. A sealed signal
  // imposes equality. The oracle can optimize an average or a guarantee.
  function oracle(t,early){
    let best=0
    for(let l=0;l<=1;l++)for(let h=0;h<=1;h++)if(early||l===h)
      best=Math.max(best,+(t[2*l]===4)+ +(t[2*h+1]===4))
    return best
  }
  function compare(t,depth){
    const pair=[0,0,0,0],guaranteed=[0,0,0]
    let firstDifference=null
    for(const p of [0,1])for(const r of [0,1]){
      const both=[1,1,1]
      for(const w of [0,1]){
        const trace=['early','late','ignore'].map(a=>run(t,depth,a,w,p,r))
        trace.forEach((tr,i)=>{both[i]&=tr.success})
        const index=2*trace[0].success+trace[1].success
        pair[index]++
        if(!firstDifference&&index!==0&&index!==3)firstDifference=[p,r,w]
      }
      both.forEach((n,i)=>guaranteed[i]+=n)
    }
    return {pair,guaranteed,firstDifference}
  }
  function sweep(){
    return Array.from({length:625},(_,i)=>{
      const table=Array.from(i.toString(5).padStart(4,'0'),Number)
      return {table,oracle:[oracle(table,true),oracle(table,false)],depths:[compare(table,1),compare(table,2)]}
    })
  }
  function summarize(rows){
    return [0,1].map(d=>{
      const pair=[0,0,0,0],guaranteed=[0,0,0],signs=[0,0,0]
      for(const row of rows){
        const x=row.depths[d]
        x.pair.forEach((v,i)=>pair[i]+=v)
        x.guaranteed.forEach((v,i)=>guaranteed[i]+=v)
        signs[1+Math.sign(x.pair[1]-x.pair[2])]++
      }
      return {signs,pair,guaranteed}
    })
  }
  return {run,compare,sweep,summarize,lure,aligned}
})()
if(typeof module!=='undefined')module.exports=Forecast
