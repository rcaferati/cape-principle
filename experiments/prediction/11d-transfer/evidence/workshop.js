// Simulator shared by the full run and the individual browser replay.
// Productive states are advanced one physical operation at a time.
const Alpine=(()=>{
  'use strict'
  function jobs(sites){
    const out=[]
    for(const family of [0,1,2,3])for(const design of [0,1,2,3])
    for(const slack of [0,2,5])for(const r of sites.filter(x=>x.family===family))
    for(const order of ['ABC','ACB','BAC','BCA','CAB','CBA'])
      out.push({family,site:r.site,design,slack,order})
    return out
  }
  function program({family,goal},{fit,load,pace,delay},design){
    const start=family===0?[0,0]:[Number(family===3)]
    const now=start.slice(),setup=[],work=[]
    const batch=design===1?2:1
    for(let i=0;i<fit;i+=batch)setup.push('fit')
    for(let i=0;i<load;i+=batch)setup.push('load')
    if(design===2)setup.push('couple')
    if(design===3)setup.push('shelter','shelter')
    const done=()=>goal.every((target,i)=>target===now[i])
    while(!done()){
      for(let k=0;k<(design===2?2:1)&&!done();k++){
        if(family<2){
          const axis=goal.findIndex((n,i)=>n>now[i])
          now[axis]=Math.min(now[axis]+pace,goal[axis])
        }else if(family===2){
          const clockwise=(goal[0]-now[0]+24)%24
          const step=clockwise<=12?Math.min(clockwise,pace):-Math.min(24-clockwise,pace)
          now[0]=(now[0]+24+step)%24
        }else now[0]=Math.min(goal[0],now[0]*pace)
      }
      work.push(now.slice())
      if(work.length>32)throw Error('Invalid task')
    }
    const bound=design===3?Math.ceil(delay/3):delay
    return {start,setup,work,offer:Object.freeze({setup:setup.length,work:work.length+1,delay:bound})}
  }
  function execute({start,setup,work,offer},goal,budget,weather){
    const history=[]
    let state=start
    const record=action=>history.push([action,state.slice()])
    for(const op of setup){
      if(history.length===budget)return history
      record(op)
    }
    for(let due=weather*offer.delay;due>0;due-=3){
      if(history.length===budget)return history
      record('wait')
    }
    for(const next of work){
      if(history.length===budget)return history
      state=next
      record('work')
    }
    if(history.length<budget){
      if(state.some((x,i)=>goal[i]!==x))throw Error('Premature receipt')
      record('receipt')
    }
    return history
  }
  function simulate(job,sites,dispatch){
    const {family,site,design,slack,order}=job
    const spec=sites[24*family+site-1]
    const clear=spec.gear.map(gear=>{
      const {setup,work}=program(spec,gear,0).offer
      return setup+work
    })
    const budget=slack+Math.min(...clear)
    const plans=spec.gear.map(gear=>program(spec,gear,design))
    const offers=Object.freeze([...order].map(c=>plans['ABC'.indexOf(c)].offer))
    const view=Object.freeze({budget,offers})
    const position=dispatch(view)
    if(!Number.isInteger(position)||position<0||position>2)throw Error('Invalid answer')
    const runs=plans.map(plan=>[0,1,2,3].map(j=>execute(plan,spec.goal,budget,j)))
    return {family,site,design,slack,order,view,position,runs}
  }
  function outcome({order,position,runs}){
    const masks=runs.map(weathers=>weathers.reduce((n,steps,j)=>n+(steps.at(-1)[0]==='receipt'?1<<j:0),0))
    const counts=masks.map(n=>n.toString(2).replaceAll('0','').length)
    const chosen=order[position],s=counts['ABC'.indexOf(chosen)],v=Math.max(...counts)
    return {masks,counts,chosen,v,s,g:v-s,safe:Number(s===4)}
  }
  return {jobs,program,simulate,outcome}
})()
if(typeof module!=='undefined')module.exports=Alpine
