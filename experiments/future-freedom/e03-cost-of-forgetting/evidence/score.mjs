export function score({rows,views,guesses,controls},bounds){
  const N=rows.length, bySize={}, pairs=new Map()
  const lookup=new Map(views.map(v=>[v.slice(0,4).join(),v]))
  const at=(n,b,t,s)=>lookup.get([n,b,t,s].join())
  const observed={
    P1:0,P2:controls.filter(([end,full],k)=>end===[N,0,N][k]&&full===[N,0,0][k]).length,
    P3:0,P4:0,P5:at(6,0,'withdraw','max')[5],
    P6:at(6,2,'withdraw','log')[4],P7:at(6,2,'withdraw','log')[7],
    P8:at(6,5,'audit','log')[4],P9:guesses.find(v=>v[0]===6&&v[1]==='withdraw')[3],
    P10:0,P11:0,P12:at(6,3,'withdraw','log')[4]-at(6,3,'withdraw','log')[8]
  }
  for(const [order,screen,rank,,w,a] of rows){
    const n=order.length
    bySize[n]=(bySize[n]||0)+1
    if((order==='52'||order==='53')&&screen==='55'&&rank===order&&w===1&&a===1)observed.P1++
    if((w===0)!==(+rank[0]===n)||a<n-1)observed.P4++
    if(n!==6)continue
    const key=screen+'/'+rank, counts=pairs.get(key)||[0,0], side=Number(w<=2)
    observed.P11+=counts[1-side]
    counts[side]++
    pairs.set(key,counts)
  }
  for(const [n,b,t,s,ok,lost,priced,,bulk] of views){
    const total=bySize[n]
    if(ok+lost+priced!==total||ok<bulk||((t==='arrive'||(s==='log'&&b>=n))&&ok!==total))observed.P3++
    if(s==='log'&&t==='withdraw'){
      const count=store=>at(n,b,t,store)[4]+at(n,b,'audit',store)[4]
      if(count('log')>count('index'))observed.P10++
    }
  }
  const passed={}
  for(const [k,v] of Object.entries(observed)){
    const [lo,hi]=bounds[k]
    passed[k]=lo<=v&&v<=hi
  }
  return {observed,passed}
}
