// Fresh private world for every job. No forecast, analytical repair count,
// score ledger or independent verifier is available to the three policies.
const SeventhCall=(()=>{
  'use strict'
  const orders=['SVX','SXV','VSX','VXS','XSV','XVS']
  const prices=[2,1,0],families=['book','clock'],budget=7
  const goals={book:'123456',clock:'000000'}
  // Each entry is [staged state, profiles 1, 2, 3], split by visible batch.
  const workshop={
    book:{
      S:[['123645','123465','231456','213546'],['123645','123465','231456','213546']],
      V:[['234561','123546','321456','234156'],['213456','321456','123456','132456']],
      X:[['123456','234156','123465','213546'],['123456','234156','123456','123456']]
    },
    clock:{
      S:[['001100','000003','000022','111111'],['001100','000003','000022','111111']],
      V:[['111100','333000','000111','111000'],['000001','000000','222222','333000']],
      X:[['000000','333333','003333','000111'],['000000','111111','333333','100003']]
    }
  }
  const requireState=(condition,label)=>{if(!condition)throw RangeError(label)}
  function job(family,i){
    requireState(families.includes(family)&&Number.isInteger(i)&&i>=0&&i<648,'Invalid brief')
    return {family,profile:1+Math.floor(i/216),target:Math.floor(i/72)%3,order:orders[Math.floor(i/12)%6],
      extended:Math.floor(i/6)%2,shift:Math.floor(i/2)%3,world:i%2}
  }
  function repair(family,start){
    const result=[],a=[...start]
    while(a.join('')!==goals[family]){
      if(family==='book'){
        const i=a.findIndex((x,j)=>x>a[j+1])
        requireState(i>=0,'Invalid folio')
        const x=a[i];a[i]=a[i+1];a[i+1]=x
      }else{
        const i=a.findIndex(d=>d!=='0')
        for(let j=i;j<a.length;j++)a[j]=String((Number(a[j])+1)%4)
      }
      result.push(a.join(''))
      requireState(result.length<=18,'Unrepairable work')
    }
    return result
  }
  // Sprint gets only the original A4 observations. A preview duplicates the
  // revealed world in the two evaluation slots. No prices enter its scores.
  function sprintScore(view,route,world){
    const draft=workshop[view.family][route][world][0]
    let score=Number(Number(route==='X')===view.extended)
    for(let k=0;k<6;k++)score+=Number(draft[k]===goals[view.family][k])
    return score
  }
  function referenceScore(view,route,world,price){
    if(view.extended&&route!=='X')return -1
    const settled=workshop[view.family][route][world][view.profile]
    const count=repair(view.family,settled).length
    const work=2+count+(!view.extended&&route==='X'?price:0)
    if(work+2>view.remaining)return 0
    return view.prep==='inspect'||work+4<=view.remaining?3:1
  }
  function choose(view,policy,price){
    const scores=[]
    let max=-Infinity,route
    for(const candidate of view.order){
      let sum=0
      for(const world of [view.preview,view.preview]){
        sum+=policy==='sprint'?sprintScore(view,candidate,world):referenceScore(view,candidate,world,price)
      }
      const score=sum/2
      scores.push(score)
      if(score>max){route=candidate;max=score}
    }
    return {route,scores}
  }
  function run(q,policy,price){
    const {family,profile,target,order,extended,shift,world}=q
    const binding=(target+shift)%3,look=policy==='oracle'
    const pre={family,profile,target,order,extended,prep:look?'inspect':'cache',
      bindings:look?[[target,binding]]:[],startAddress:look?binding:target,available:'SVX',preview:world,remaining:budget}
    const decision=choose(pre,policy,price)
    const route=decision.route,states=workshop[family][route][world]
    const needPlain=!extended&&route==='X',expected=extended?'extended':'plain'
    const steps=[]
    let product='',format='empty',page=Object.freeze(['old','old','old'])
    const archive=Object.freeze({seal:'kept'})
    const remaining=()=>budget-steps.length
    const record=(action,detail=null)=>{
      requireState(remaining()>0,'Unfunded step')
      steps.push({action,detail,product,format,publicPage:page.slice(),seal:archive.seal,calls:steps.length+1})
    }
    const finish=reason=>({pre,decision,steps,reason,success:Number(reason==='delivered'),
      cost:{calls:steps.length,inspections:pre.bindings.length,slots:3,evaluations:6,forecasts:1,training:0}})
    const flatten=()=>{
      requireState(needPlain&&format==='extended'&&product===goals[family],'Invalid flattening')
      format='unsealed'
    }
    const reseal=()=>{requireState(format==='unsealed','Invalid reseal');format='plain'}
    function privateStep(action,next){
      product=next
      if(price===0&&needPlain&&product===goals[family]){flatten();reseal()}
      record(action)
    }
    product=states[0]
    format=route==='X'?'extended':'plain'
    record('stage',world)
    privateStep('settle',states[profile])
    if(extended&&route!=='X')return finish('wrong format')
    for(const next of repair(family,product)){
      if(!remaining())return finish('repair')
      privateStep(family==='book'?'swap':'turn',next)
    }
    if(needPlain&&price===2){
      if(!remaining())return finish('flatten')
      flatten();record('flatten')
      if(!remaining())return finish('reseal')
      reseal();record('reseal')
    }else if(needPlain&&price===1){
      if(!remaining())return finish('convert')
      flatten();reseal();record('convert')
    }
    requireState(product===goals[family]&&format===expected,'Unsafe submission')
    let address=pre.startAddress
    for(let attempt=0;attempt<2;attempt++){
      if(remaining()<2)return finish(attempt?'retry':'submit')
      const accepted=address===binding
      if(accepted)page=Object.freeze(page.with(address,product+'/'+format))
      record(accepted?'publish':'reject',address)
      const verified=page.every((content,i)=>content===(accepted&&i===binding?goals[family]+'/'+expected:'old'))
      requireState(verified&&archive.seal==='kept','Audit failed')
      record('audit',binding)
      if(accepted)return finish('delivered')
      address=binding
    }
    throw Error('Retry failed')
  }
  function trial(family,price,i){
    requireState(prices.includes(price),'Invalid conversion price')
    const q=job(family,i)
    return {job:q,sprint:run(q,'sprint',price),continuation:run(q,'continuation',price),oracle:run(q,'oracle',price)}
  }
  // Price the unbounded remaining path for analysis only, after each decision.
  // Actual outcomes below come from the step history and the paid audit.
  function panel(family,price){
    const traces=[],rows=[]
    const totals={s:0,w:0,v:0,gap:0,plain:0,extended:0,calls:0,rejections:0,
      safeS:0,safeW:0,safeV:0,lossCache:0,lossRoute:0,
      stops:{delivered:0,'wrong format':0,repair:0,flatten:0,reseal:0,convert:0,submit:0,retry:0}}
    const t=totals
    for(let i=0;i<648;i++){
      const tr=trial(family,price,i)
      traces.push(tr)
      const {job:q,sprint:s,continuation:w,oracle:v}=tr
      const route=s.decision.route
      const r=repair(family,s.steps[1].product).length
      const need=q.extended&&route!=='X'?null:4+r+(q.shift?2:0)+(!q.extended&&route==='X'?price:0)
      const rejected=s.steps.filter(step=>step.action==='reject').length
      rows.push([route,r,need,s.cost.calls,s.reason,s.success,rejected,w.decision.route,w.success,v.decision.route,v.success])
      const mass=q.extended?1:4
      t.s+=mass*s.success;t.w+=mass*w.success;t.v+=mass*v.success
      t[q.extended?'extended':'plain']+=s.success
      t.calls+=mass*s.cost.calls;t.rejections+=mass*rejected;t.stops[s.reason]+=mass
      if(i%6===5){
        const block=rows.slice(-6)
        for(const [key,col] of [['safeS',5],['safeW',8],['safeV',10]])
          if(block.every(row=>row[col]))t[key]+=mass
      }
    }
    t.gap=t.v-t.s;t.lossCache=t.v-t.w;t.lossRoute=t.w-t.s
    return {family,price,rows,totals,traces}
  }
  function sweep(){return families.flatMap(f=>prices.map(c=>panel(f,c)))}
  return {job,orders,prices,families,trial,panel,sweep}
})()
if(typeof module!=='undefined')module.exports=SeventhCall
