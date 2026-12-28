// Four binary toggles from 0000. Each bit of a catalog mask enables a command.
const CompositionLab=(()=>{
  'use strict'
  const effects=[1,2,4,8,3,5,9,6,10,12]
  const labels=state=>'ABCD'.split('').filter((_,i)=>state&(1<<i)).join('') || '∅'
  const commands=effects.map(labels)
  const states=[...Array(16).keys()]
  const units=['calls','flips']
  const presets={singles:15,pairs:1008,anchored:1009,all:1023}
  const goals={
    uniform:states,
    single:states.filter(s=>s && labels(s).length===1),
    pair:states.filter(s=>labels(s).length===2)
  }
  const enabled=(mask,i)=>Boolean(mask&(1<<i))
  function solve(mask,unit) {
    if(!Number.isInteger(mask)||mask<0||mask>=1024||!units.includes(unit))
      throw RangeError('Unknown catalog or price')
    // Dijkstra over at most sixteen nodes. All prices are positive.
    const routes=states.map(()=>null)
    routes[0]={price:0,path:[]}
    const done=new Set()
    while(true) {
      let from=null
      for(const s of states) if(routes[s] && !done.has(s) &&
        (from===null || routes[s].price<routes[from].price)) from=s
      if(from===null) break
      done.add(from)
      for(const [i,id] of commands.entries()) if(enabled(mask,i)) {
        const after=from ^ effects[i]
        const price=routes[from].price+(unit==='flips'?id.length:1)
        if(!routes[after] || price<routes[after].price)
          routes[after]={price,path:[...routes[from].path,{id,after}]}
      }
    }
    return routes
  }
  const costs=routes=>routes.map(r=>r?r.price:-1)
  function affordable(prices,b,workload) {
    if(!Number.isInteger(b)||b<0||b>8||!Object.hasOwn(goals,workload)) throw RangeError('Unknown budget or workload')
    return goals[workload].filter(s=>prices[s]>=0 && prices[s]<=b)
  }
  const curve=(prices,w)=>Array.from({length:9},(_,b)=>affordable(prices,b,w).length)
  function sweep() {
    const rows=[],reachBySize=Array.from({length:11},()=>Array(5).fill(0))
    for(let mask=0;mask<1024;mask++) {
      const row=units.map(unit=>costs(solve(mask,unit)))
      rows.push(row)
      const size=commands.filter((_,i)=>enabled(mask,i)).length
      const count=row[0].filter(c=>c>=0).length
      reachBySize[size][Math.log2(count)]++
    }
    const profiles=Object.entries(presets).flatMap(([name,mask])=>units.map((unit,i)=>{
      const prices=rows[mask][i]
      const coverage=Object.fromEntries(Object.keys(goals).map(w=>[w,curve(prices,w)]))
      const total=prices.includes(-1)?null:prices.reduce((a,b)=>a+b,0)
      return {name,mask,unit,coverage,total}
    }))
    return {commands,states:states.map(labels),units,reachBySize,profiles,rows}
  }
  return {effects,commands,states,labels,units,presets,goals,enabled,solve,costs,affordable,curve,sweep}
})()

if(typeof module!=='undefined' && module.exports) module.exports=CompositionLab
