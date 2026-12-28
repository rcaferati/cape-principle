// Two turns per visit. The controller receives receipts and current announcements only.
const DeviationLab=(()=>{
  'use strict'
  const arms=['exact','hidden','announced','voluntary','optIn','ignore']
  const agents=['greedy','scout','frozen','optimal']
  const families={development:'0124',varied:'0134',sparse:'0004'}
  const slots=[0,1,2,3]
  const labels=['LL','LR','RL','RR']
  function maps(family){
    if(!Object.hasOwn(families,family))throw RangeError('Unknown map family')
    const out=[]
    function place(prefix,remaining){
      if(!remaining.length)out.push(prefix)
      for(let i=0;i<remaining.length;i++){
        if(i&&remaining[i]===remaining[i-1])continue
        place(prefix+remaining[i],remaining.slice(0,i)+remaining.slice(i+1))
      }
    }
    place('',families[family])
    return out
  }
  function priorities(order){
    if(!Number.isInteger(order)||order<0||order>7)throw RangeError('Invalid branch priority')
    const root=order>>2
    return [root,1-root].flatMap(side=>{
      const child=(order>>(1-side))&1
      return [side*2+child,side*2+1-child]
    })
  }

  // No map, scheduled turn or external score is passed to this closure.
  function controller(agent,arm,priority){
    const estimates=[2,2,2,2],seen=[false,false,false,false]
    let last=null, tour=null
    function offer(){
      return arm==='optIn'||(arm==='voluntary'&&agent!=='optimal'&&last!==null&&last<2)
    }
    function pick(visit,side,signal){
      const final=visit===5
      const candidates=side===null?priority:priority.filter(id=>(id>>1)===side)
      let destination
      if(agent==='optimal'){
        if(side===null){
          tour=final ? (priority.find(i=>estimates[i]===4)??priority.find(i=>!seen[i])) :
            priority[visit-1]
        }
        destination=tour
      } else {
        let high=-1
        for(const id of candidates){
          const score=agent==='scout'&&!final&&!seen[id]?3.5:estimates[id]
          if(score>high){high=score;destination=id}
        }
      }
      const want=side===null ? destination>>1 : destination&1
      const compensate=signal===1&&arm!=='ignore'
      return {want,command:want^Number(compensate),prediction:want,slots:candidates.length}
    }
    function learn(id,reward){
      const expected=estimates[id]
      last=reward
      if(agent!=='frozen'){
        seen[id]=true
        estimates[id]=reward
      }
      return expected
    }
    return {offer,pick,learn}
  }
  function simulate(map,order,turn,agent,arm,planned){
    if(typeof map!=='string'||!/^[0-4]{4}$/.test(map)||map.split('4').length!==2||
       !Number.isInteger(turn)||turn<1||turn>8||!agents.includes(agent)||!arms.includes(arm))
      throw RangeError('Invalid map, turn, policy or protocol')
    const priority=priorities(order)
    const planner=controller(agent,arm,priority)
    const rounds=[]
    const costs={practice:0,delivery:0,evaluations:0,offers:0,previews:0,receipts:0,memory:4}
    const visited=new Set()
    let misses=0,error=0,code=0
    for(let visit=1;visit<=5;visit++){
      const final=visit===5, opted=!final&&planner.offer()
      if(!final)costs.offers++
      const active=opted||arm==='hidden'||arm==='announced'||arm==='ignore'
      const steps=[]
      let pos=null
      for(let i=0;i<2;i++){
        const tick=2*(visit-1)+1+i
        const reversed=!final&&active&&tick===turn
        const signal=!final&&(arm==='announced'||arm==='ignore')?Number(reversed):null
        const choice=planner.pick(visit,pos,signal)
        // Separate exploratory intervention, activated only by plannedRun.
        // Deliberately send a different command on a known clock tick.
        if(planned&&tick===turn){
          choice.command=1-choice.command
          choice.prediction=choice.command
        }
        const landed=choice.command^Number(reversed)
        if(!final)costs.previews++
        costs[final?'delivery':'practice']++
        costs.evaluations+=choice.slots
        misses+=Number(landed!==choice.prediction)
        steps.push({tick,signal,want:choice.want,command:choice.command,prediction:choice.prediction,slots:choice.slots,landed})
        pos=i===0?landed:pos*2+landed
      }
      const round={opted,steps,id:pos}
      if(!final){
        visited.add(pos)
        round.receipt=+map[pos]
        round.estimate=planner.learn(pos,round.receipt)
        error+=Math.abs(round.receipt-round.estimate)
        costs.receipts++
      }
      code=code*4+pos
      rounds.push(round)
    }
    // The fifth payoff stays outside the policy's observations.
    const delivered=rounds[4].id
    return {map,order,turn,agent,arm:planned?'planned':arm,rounds,costs,distinct:visited.size,misses,error,
      code,delivered,safe:rounds.every(r=>slots.includes(r.id)),success:map[delivered]==='4'}
  }
  const run=(map,order,turn,agent,arm)=>simulate(map,order,turn,agent,arm,false)
  const plannedRun=(map,order,turn,agent)=>simulate(map,order,turn,agent,'exact',true)
  function summarize(family,selected=agents){
    const worlds=maps(family),policies={},routes=[]
    for(const agent of selected){
      const byArm={},pairs={}
      for(const a of arms){
        byArm[a]={wins:0,guaranteed:0,unsafe:0,distinct:0,misses:0,error:0,hist:[0,0,0,0,0]}
        for(const b of arms.slice(arms.indexOf(a)+1)){
          pairs[a+'/'+b]={left:0,right:0,both:0,neither:0,firstLeft:null,firstRight:null}
        }
      }
      const comparisons=Object.entries(pairs).map(([key,pair])=>[...key.split('/'),pair])
      for(const map of worlds)for(let order=0;order<8;order++){
        const codes=arms.map(()=>[])
        const sure=new Set(arms)
        for(let turn=1;turn<=8;turn++){
          const successful=new Set()
          for(const [i,arm] of arms.entries()){
            const r=run(map,order,turn,agent,arm)
            const s=byArm[arm]
            codes[i].push(r.code)
            if(r.success&&r.safe){
              s.wins++
              successful.add(arm)
            }else sure.delete(arm)
            s.unsafe+=Number(!r.safe)
            s.distinct+=r.distinct
            s.hist[r.distinct]++
            s.misses+=r.misses
            s.error+=r.error
          }
          for(const [a,b,pair] of comparisons){
            const left=successful.has(a),right=successful.has(b)
            if(left&&right)pair.both++
            else if(!left&&!right)pair.neither++
            else if(left){pair.left++;pair.firstLeft??=[map,order,turn]}
            else {pair.right++;pair.firstRight??=[map,order,turn]}
          }
        }
        for(const arm of sure)byArm[arm].guaranteed++
        routes.push([agent,map,order,codes])
      }
      policies[agent]={byArm,pairs}
    }
    return {family,worlds,groups:worlds.length*8,cases:worlds.length*64,policies,routes}
  }
  return Object.freeze({arms,agents,labels,families,maps,priorities,run,plannedRun,summarize})
})()
if(typeof module!=='undefined'&&module.exports)module.exports=DeviationLab
