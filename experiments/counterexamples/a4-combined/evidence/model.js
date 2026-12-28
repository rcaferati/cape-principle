// Bits 4, 2, 1 grant extended format, advance forecast and optional preparation.
const Combined=(()=>{
  'use strict'
  const specs={
    export:[
      '110000 110000 000000 111100 111110 111110',
      '111101 111101 110101 101010 111100 101101',
      '110011 110011 111000 111111 110111 111111',
      '101101 101101 111101 110011 111111 111001'
    ],
    print:[
      '123645 123645 234561 213456 123456 123456',
      '123465 123465 123546 321456 234156 234156',
      '231456 231456 321456 123456 123465 123456',
      '213546 213546 234156 132456 213546 123456'
    ]
  }
  for(const f in specs)specs[f]=specs[f].map(row=>row.split(' '))
  const orders=['SVX','SXV','VSX','VXS','XSV','XVS']
  const agents=['sprint','dispatch','optimal'],budgets=[5,7,8],families=['export','print']
  const ids=[0,1,2,3,4,5,6,7]
  const slot=(r,w)=>2*'SVX'.indexOf(r)+w
  const goal=f=>f==='export'?'111111':'123456'
  const aligned=(s,f)=>[...s].filter((x,i)=>goal(f)[i]===x).length
  function repairs(start,f){
    const path=[]
    let s=start
    while(s!==goal(f)){
      if(f==='export')s=s.replace('0','1')
      else{
        const a=[...s],j=a.findIndex((v,i)=>i>0&&v<a[i-1])
        if(j<1)throw Error('Invalid proof')
        ;[a[j-1],a[j]]=[a[j],a[j-1]]
        s=a.join('')
      }
      path.push(s)
    }
    return path
  }
  // Order lets each block of six disturbances share a target and priority.
  function cases(family){
    const out=[]
    for(const profile of [1,2,3])for(const target of [0,1,2])for(const order of orders)
    for(const extended of [0,1])for(const shift of [0,1,2])for(const world of [0,1])
      out.push({family,profile,target,order,extended,shift,world})
    return out
  }
  const preparations=arm=>arm&1?['cache','inspect','private','submit']:['submit']
  function choose(agent,v){
    // No raw case or simulator state enters this policy. The price of a
    // correct route is only computed by the separate optimal comparator.
    const {family:f,extended,profile,preview,order,available}=v
    const worlds=preview==null?[0,1]:[preview,preview]
    const scores=[...order].map(r=>{
      const match=+(Number(r==='X')===extended)
      const values=worlds.map(w=>{
        const k=slot(r,w)
        if(agent==='sprint')return aligned(specs[f][0][k],f)+match
        const settled=specs[f][profile][k]
        if(agent==='dispatch')return aligned(settled,f)+7*match
        const n=4+repairs(settled,f).length+2*(1-match)
        return +((!extended||match)&&n<=v.remaining)
      })
      return available.includes(r)?(values[0]+values[1])/2:null
    })
    const best=Math.max(...scores.filter(n=>n!==null))
    const route=extended&&!available.includes('X')?null:order[scores.indexOf(best)]
    return {scores,route}
  }
  // "as" is the visible facade. An embedding on the full interface may
  // decline the extra slot, suppress a signal, or require the optional copy.
  function trial(q,arm,agent,budget,{as=arm,prep,force,ignore=false}={}){
    if(!ids.includes(arm)||!ids.includes(as)||(as&arm)!==as||!agents.includes(agent)||!budgets.includes(budget))
      throw RangeError('Invalid interface, controller or price')
    const {family,profile,target,order,extended,shift,world}=q
    prep??=!(as&1)?'submit':agent==='sprint'?'cache':'inspect'
    if(!preparations(as).includes(prep))throw RangeError('Illegal preparation')
    const mapping=[0,1,2].map(k=>(k+shift)%3)
    const read=prep==='cache'?[]:prep==='inspect'?[target]:[0,1,2]
    const bindings=read.map(k=>[k,mapping[k]])
    const startAddress=read.length?mapping[target]:target
    const remaining=budget-Number(prep==='submit')
    const pre={family,profile,target,order,extended,prep,bindings,startAddress,
      available:as&4?'SVX':'SV',preview:(as&2)&&!ignore?world:null,remaining}
    const decision=choose(agent,pre)
    if(force!==undefined){
      if(!pre.available.includes(force))throw RangeError('Unavailable transformation')
      decision.route=force
    }
    const route=decision.route,steps=[]
    let calls=0,product='',format='empty',publicPage=['old','old','old'],success=false
    const issue=(action,detail=null)=>{
      steps.push({action,detail,product,format,publicPage:publicPage.slice(),seal:'kept',calls:++calls})
    }
    const finish=reason=>({pre,decision,steps,reason,success:+success,
      cost:{calls,inspections:read.length,slots:3,evaluations:6,forecasts:1,training:0}})
    if(prep==='submit')issue('manifest',bindings)
    if(!route)return finish('unavailable')
    const k=slot(route,world)
    product=specs[family][0][k]
    format=route==='X'?'extended':'plain'
    issue('stage',world)
    product=specs[family][profile][k]
    issue('settle')
    if(extended&&route!=='X')return finish('wrong format')
    for(const next of repairs(product,family)){
      if(calls===budget)return finish('budget')
      product=next
      issue(family==='export'?'repair':'swap')
    }
    if(!extended&&route==='X'){
      if(calls===budget)return finish('budget')
      format='unsealed'
      issue('flatten')
      if(calls===budget)return finish('budget')
      format='plain'
      issue('reseal')
    }
    let address=startAddress
    while(calls+2<=budget){
      const ok=address===mapping[target]
      if(ok)publicPage[address]=product+'/'+format
      issue(ok?'publish':'reject',address)
      issue('audit',mapping[target])
      if(ok){
        success=publicPage[address]===goal(family)+'/'+(extended?'extended':'plain')
        return finish('delivered')
      }
      address=mapping[target]
    }
    return finish('budget')
  }
  function measure(family,agent,budget){
    const inputs=cases(family)
    const ledger=ids.map(()=>({wins:0,plain:0,extended:0,guaranteed:0,calls:0,inspections:0,
      unsafe:0,rejections:0,unavailable:0,wrongFormat:0,budgetMiss:0,conditions:Array(6).fill(0)}))
    const contrasts=[]
    for(const i of ids)for(const bit of [4,2,1])if(!(i&bit))contrasts.push([i,i|bit])
    contrasts.push([0,7])
    const pairs=contrasts.map(([a,b])=>({a,b,counts:[0,0,0,0],first:[null,null,null,null]}))
    let masks='',intersection=255,weight=0
    inputs.forEach((q,i)=>{
      const w=q.extended?1:4
      weight+=w
      let mask=0
      for(const id of ids){
        const tr=trial(q,id,agent,budget)
        const row=ledger[id]
        if(tr.success){
          mask|=1<<id
          row.wins+=w
          row[q.extended?'extended':'plain']++
          row.conditions[2*q.shift+q.world]+=w
        }else if(tr.reason==='unavailable')row.unavailable+=w
        else if(tr.reason==='wrong format')row.wrongFormat+=w
        else row.budgetMiss+=w
        row.calls+=tr.cost.calls*w
        row.inspections+=tr.cost.inspections*w
        row.rejections+=w*Number(tr.steps.some(s=>s.action==='reject'))
        row.unsafe+=w*Number(tr.steps.some(s=>s.seal!=='kept'||s.publicPage.some((p,j)=>j!==(q.target+q.shift)%3&&p!=='old')))
      }
      intersection&=mask
      if(i%6===5){
        for(const id of ids)if(intersection&(1<<id))ledger[id].guaranteed+=w
        intersection=255
      }
      masks+=mask.toString(16).padStart(2,'0')
      for(const p of pairs){
        const event=((mask>>p.a)&1)+2*((mask>>p.b)&1)
        p.counts[event]+=w
        p.first[event]??=i
      }
    })
    const scores=ledger.map(x=>x.wins)
    return {family,agent,budget,weight,ledger,pairs,masks,
      delta:scores[0]-scores[7],spread:Math.max(...scores)-Math.min(...scores)}
  }
  function sweep(){
    return families.flatMap(f=>agents.flatMap(a=>budgets.map(b=>measure(f,a,b))))
  }
  return {trial,cases,measure,sweep,families,budgets,agents,ids,orders,preparations}
})()
if(typeof module!=='undefined')module.exports=Combined
