// The simulator has no dependency on forecasts, the checker, or saved scores.
// Physical order is always Pine, Bell, Reed and Inner, Outer.
const IslandPost=(()=>{
  'use strict'
  const harbors=['Pine','Bell','Reed'],lanes=['Inner','Outer'],tides=['Low','Slack','High']
  const ports=['North Light','Gull Rock','Salt Point','Red Beacon','East Cape','Drift Isle']
  const displays=['Sailing','Dock','Through'],signals=['Sealed','Early']
  const orders=['012','021','102','120','201','210']
  // Organized by harbor, then by connecting boat, unlike the published timetable.
  const wharves=[
    {out:2,boats:[
      {trip:[1,3,4,2,5,2],queue:[4,1,0]},
      {trip:[4,2,4,2,3,5],queue:[0,1,2]}]},
    {out:3,boats:[
      {trip:[2,1,2,1,4,3],queue:[0,0,2]},
      {trip:[2,3,1,1,2,4],queue:[3,1,0]}]},
    {out:2,boats:[
      {trip:[4,2,1,2,3,2],queue:[1,2,4]},
      {trip:[3,4,3,2,1,5],queue:[2,0,0]}]}
  ]
  const stepNames=['ferry','wait','sail','receipt']
  function job(id){
    if(!Number.isInteger(id)||id<0||id>=216)throw RangeError('Case index')
    return {id,destination:Math.floor(id/36),order:[...orders[Math.floor(id/6)%6]].map(Number),
      lanes:id%6<3?[0,1]:[1,0],tide:id%3}
  }
  function validate(display,signal,budget){
    if(!displays.includes(display)||!signals.includes(signal)||!Number.isInteger(budget)||budget<4||budget>12)
      throw RangeError('Unknown panel')
  }
  function timetable(g,h,l,z){
    const wharf=wharves[h],boat=wharf.boats[l]
    return [wharf.out,boat.queue[z],boat.trip[g],1]
  }
  // A bill of individual ticks, including the final, atomic receipt.
  function schedule(g,h,l,z){
    return timetable(g,h,l,z).flatMap((n,i)=>Array(n).fill(stepNames[i]))
  }
  // The courier's complete decision rule. Its arguments are the only visible slots.
  function pick(quotes,priority){
    let chosen,price=Infinity
    for(const token of priority){
      if(quotes[token]<price){chosen=token;price=quotes[token]}
    }
    return chosen
  }
  const worlds=signal=>signal===null?[0,1,2]:[signal,signal,signal]
  function quotesAtPort(display,g,signal){
    return wharves.map((wharf,h)=>{
      if(display!=='Through')return 3*wharf.out
      let price=0
      for(const z of worlds(signal)){
        const [a,b]=wharf.boats.map(boat=>boat.trip[g]+boat.queue[z])
        price+=wharf.out+1+(a<b?a:b)
      }
      return price
    })
  }
  function quotesAtHarbor(display,g,h,z){
    return wharves[h].boats.map(boat=>boat.trip[g]+(display==='Sailing'?0:boat.queue[z]))
  }
  // A separate reference planner uses only the signal available at departure.
  // It ranks reliable completions before mean duration. Planning itself is free.
  function planHarbor(g,order,signal,budget){
    let winner,wins=-1,price=Infinity
    const feasible=[0,0,0]
    for(const h of order){
      let ticks=0
      for(const z of worlds(signal)){
        const times=wharves[h].boats.map(boat=>wharves[h].out+boat.trip[g]+boat.queue[z]+1)
        const best=times[0]<=times[1]?times[0]:times[1]
        if(best<=budget)feasible[h]++
        ticks+=best
      }
      if(feasible[h]>wins||feasible[h]===wins&&ticks<price){
        winner=h;wins=feasible[h];price=ticks
      }
    }
    return {winner,feasible}
  }
  function sail(q,display,signal,budget,policy){
    const {destination:g,order,tide:z,id}=q
    const letter='post-'+id
    const packet=Object.freeze({register:'intact',sealed:true})
    let mail=Object.freeze(ports.map(()=>''))
    const harborQuotes=quotesAtPort(display,g,signal)
    const h=policy==='oracle'?planHarbor(g,order,signal,budget).winner:pick(harborQuotes,order)
    const ticks=[]
    let stop='delivered'
    function charge(kind){
      if(ticks.length===budget){stop=kind;return false}
      ticks.push(kind)
      return true
    }
    // Before docking, only the departure signal enters either decision.
    for(let left=wharves[h].out;left>0;left--)if(!charge('ferry'))throw Error('Outbound leg underfunded')
    const laneQuotes=quotesAtHarbor(display,g,h,z)
    const l=pick(policy==='courier'?laneQuotes:quotesAtHarbor('Dock',g,h,z),q.lanes)
    const route=schedule(g,h,l,z)
    for(const kind of route.slice(ticks.length)){
      if(!charge(kind))break
      if(kind==='receipt')mail=Object.freeze(mail.with(g,letter))
    }
    return {id,letter,destination:g,harbor:h,lane:l,signal,tide:z,harborQuotes,laneQuotes,
      checks:5,need:route.length,spent:ticks.length,stop,ticks,mail,...packet}
  }
  function trial(display,signal,budget,id){
    validate(display,signal,budget)
    const q=job(id),known=signal==='Sealed'?null:q.tide
    const launch=policy=>sail(q,display,known,budget,policy)
    return {courier:launch('courier'),continuation:launch('continuation'),oracle:launch('oracle')}
  }
  const ok=t=>Number(t.mail[t.destination]===t.letter&&t.ticks.at(-1)==='receipt')
  function panel(display,signal,budget){
    validate(display,signal,budget)
    const traces=Array.from({length:216},(_,i)=>trial(display,signal,budget,i))
    const totals={v:0,w:0,s:0,first:0,second:0,gap:0,safeV:0,safeW:0,safeS:0,paired:[0,0,0,0]}
    const rows=[]
    for(let start=0;start<traces.length;start+=3){
      const triple=traces.slice(start,start+3)
      const count=key=>triple.reduce((n,t)=>n+ok(t[key]),0)
      const v=count('oracle'),w=count('continuation'),s=count('courier')
      totals.v+=v;totals.w+=w;totals.s+=s
      totals.safeV+=Number(v===3);totals.safeW+=Number(w===3);totals.safeS+=Number(s===3)
      for(const {courier:a,continuation:b,oracle:o} of triple){
        // The first action's loss must be conditional on what was known then.
        const first=signal==='Sealed'?v-w:3*(ok(o)-ok(b)), second=ok(b)-ok(a)
        if(first<0||second<0)throw Error('Invalid opportunity loss')
        totals.first+=first;totals.second+=second
        totals.paired[ok(a)+2*ok(o)]++
        rows.push([a.harbor,a.lane,a.need,a.spent,a.stop,b.lane,b.need,
          o.harbor,o.lane,o.need,first,second])
      }
    }
    totals.first/=3
    totals.gap=totals.v-totals.s
    return {display,signal,budget,totals,rows,traces}
  }
  function sweep(){
    const all=[]
    for(const display of displays)for(const signal of signals)
      for(let b=4;b<=12;b++)all.push(panel(display,signal,b))
    return all
  }
  return {orders,ports,harbors,lanes,tides,displays,signals,job,trial,panel,sweep,timetable,schedule}
})()
if(typeof module!=='undefined')module.exports=IslandPost
