import {charge,cycles} from './protocol.mjs'

export function score(logs,curves,controls,bounds){
  const all=new Map(curves.map(row=>[row.slice(0,6).join(),row]))
  const at=(...args)=>all.get(args.join())
  const focus=logs.findIndex(log=>log.n===16&&log.order==='stride')
  const first=mode=>at(focus,mode,'even','latest','slot',16)[9][0]??-1
  const [, , , , , ,r,m,x]=at(focus,'periodic','even','mostly','slot',4)
  const observed={
    P1:0,P2:controls.filter((pair,i)=>pair.join()===['81,81','0,0','81,0'][i]).length,
    P3:0,P4:0,P5:first('steady'),P6:first('flush'),
    P7:x.findIndex((v,q)=>v<Math.min(r[q],m[q])),P8:0,P9:0,P10:0,P11:0,P12:0
  }
  for(const [i,log] of logs.entries()){
    for(const {top,answers} of log.steps)for(const answer of answers)
      if(answer.join()!==top.join())observed.P1++
    const idle=mode=>at(i,mode,'even','latest','slot',16)[8][0]
    if(idle('flush')<idle('steady')) observed.P9++
  }
  for(const [i,mode,t,mix,a,p,scan,max,index,,[win,holds]] of curves){
    const base=logs[i].steps[0], fee=(a==='slot'?1:4)*p
    if(mode==='static'&&mix==='latest'){
      const r=charge(base.scan[0],p)
      for(const [j,v] of [max,index].entries()){
        const l=j===0?p:fee, B=charge(base.build[j],p)
        for(let q=0;q<=32;q++)
          if((q*(r-l)>B)!==(v[q]<scan[q])) observed.P3++
      }
    }
    if(a==='slot'){
      const block=at(i,mode,t,mix,'block',p)
      for(let q=0;q<=32;q++){
        const delta=3*p*q*(mode==='static'?1:8)
        if(scan[q]!==block[6][q]||max[q]!==block[7][q]||block[8][q]-index[q]!==delta)
          observed.P4++
      }
      if(mode!=='static'&&p===16&&index[8]<Math.min(scan[8],max[8])
        &&block[8][8]>Math.max(scan[8],max[8]))observed.P8++
    }
    if(mode!=='static'){
      if(t==='even'&&at(i,mode,'early',mix,a,p)[10][0]!==at(i,mode,'late',mix,a,p)[10][0])
        observed.P10++
      const naive=charge(base.build[1],p)+8*fee
      const alternative=2*cycles[mix].reduce((s,r)=>s+charge(base.scan[r-1],p),0)
      if(naive<alternative&&index[1]>=scan[1])observed.P12++
    }
    if(win!==holds)observed.P11++
  }
  const passed=Object.fromEntries(Object.entries(observed).map(([k,v])=>{
    const [lo,hi]=bounds[k]
    return [k,v>=lo&&v<=hi]
  }))
  return {observed,passed}
}
