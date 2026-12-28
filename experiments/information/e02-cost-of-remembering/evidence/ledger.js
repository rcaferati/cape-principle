'use strict'
;(()=>{
const mixes={latest:[1,1,1,1],mostly:[1,1,1,2],varied:[1,2,3,4]}
const empty=()=>[0,0,0,0,0]
function charge([ledger,cmp,read,write,append=0],p){return ledger+cmp+read*p+write+append}
function accrue(total,v){v.forEach((x,i)=>total[i]+=x)}
function summarize(log,row,q){
  const [,mode,when,mix,access,p]=row, stat=mode==='static'
  const steps=stat?1:9
  const requests=Array.from({length:steps},()=>[0,0,0,0])
  for(let b=0;b<(stat?1:8);b++){
    const t=stat?0:when==='early'?1:when==='late'?8:b+1
    for(let i=0;i<q;i++)requests[t][mixes[mix][(b+i)%4]-1]++
  }
  const policies=[0,1,2].map(k=>{
    const phase=[empty(),empty(),empty(),empty()]
    const totals=empty()
    for(let t=0;t<steps;t++){
      const state=log.steps[t]
      if(t>0)phase[3][4]++
      const fresh=!t||mode==='flush'||(mode==='periodic'&&t%4===0)
      if(k)accrue(phase[t===0?0:1],state[fresh?'build':'update'][k-1])
      requests[t].forEach((count,j)=>{
        const lookup=k===0||(k===1&&j>0)?state.scan[j]:[0,0,k===2&&access==='block'?4:1,0]
        accrue(phase[2],lookup.map(x=>count*x))
      })
    }
    phase.forEach(v=>accrue(totals,v))
    const work=phase.map(v=>charge(v,p))
    const total=charge(totals,p)
    if(total!==row[6+k][q])throw Error('Recorded cost and operation ledger disagree')
    return {totals,work,total}
  })
  return {requests,policies}
}
globalThis.remembering={summarize,charge}
})()
