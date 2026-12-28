// Public costs and past labels only. No controller, simulator or observed test data.
import assert from 'node:assert/strict'
const orders=['ABC','ACB','BAC','BCA','CAB','CBA']
export const families=['Trails','Cairns','Bearings','Beacons']
export const designs=['Ledger','Batch','Tandem','Shelter']
export const panel=(f,d)=>f<2?(d<2?'fit':'interface'):(d<2?'task':'both')
function units({family,goal:[x,y]},stride){
  if(family===0)return Math.ceil(x/stride)+Math.ceil(y/stride)
  if(family===1)return Math.ceil(x/stride)
  if(family===2)return Math.ceil(Math.min(x,24-x)/stride)
  let n=0
  while(stride**n<x)n++
  return n
}
function costs(site,d){
  return site.gear.map(({fit,load,pace,delay})=>({
    setup:d===1?Math.ceil(fit/2)+Math.ceil(load/2):fit+load+[0,0,1,2][d],
    work:1+Math.ceil(units(site,pace)/(d===2?2:1)),
    delay:d===3?Math.ceil(delay/3):delay
  }))
}
export function publicCases(sites,train){
  const cases=[]
  for(let family=0;family<4;family++)for(let design=0;design<4;design++){
    const group=panel(family,design)
    if(train!==(group==='fit'))continue
    for(const slack of [0,2,5])for(const brief of sites.filter(s=>s.family===family)){
      const budget=slack+Math.min(...costs(brief,0).map(x=>x.setup+x.work))
      const offers=costs(brief,design)
      // Terminal masks are arithmetic forecasts, with bit 0 the calm condition.
      const masks=offers.map(o=>[0,1,2,3].reduce((m,j)=>m+
        (3*(budget-o.setup-o.work)>=j*o.delay?2**j:0),0))
      const counts=masks.map(m=>[0,1,3,7,15].indexOf(m))
      const v=Math.max(...counts)
      for(const order of orders){
        const view={budget,offers:[...order].map(c=>offers['ABC'.indexOf(c)])}
        cases.push({family,design,slack,site:brief.site,order,view,masks,counts,v,group})
      }
    }
  }
  assert.equal(cases.length,train?1728:5184)
  return cases
}
export function pick({offers,budget},[a,b,c,p]){
  let best=Infinity,at=-1
  for(let i=0;i<3;i++){
    const {setup,work,delay}=offers[i]
    const score=a*setup+4*work+b*delay+c*Math.max(0,setup+work+delay-budget)+p*i
    if(score<best){best=score;at=i}
  }
  return at
}
export function fit(cases,positions){
  assert.equal(positions.length,1728)
  assert(positions.every(i=>[0,1,2].includes(i)))
  assert.equal(cases.length,positions.length)
  assert(cases.every(r=>r.group==='fit'))
  let best=Infinity,params,number=0,ties=0
  for(let a=1;a<=7;a++)for(let b=0;b<=6;b++)for(const c of [0,2,6,14])for(const p of [0,1,3,6]){
    const rule=[a,b,c,p]
    let wrong=0
    for(let i=0;i<cases.length;i++)wrong+=Number(pick(cases[i].view,rule)!==positions[i])
    number++
    if(wrong<best){params=rule;best=wrong;ties=1}
    else if(wrong===best)ties++
  }
  let calibrationGap=0
  for(const [i,row] of cases.entries())calibrationGap+=row.v-row.counts['ABC'.indexOf(row.order[positions[i]])]
  return {params,wrong:best,number,ties,calibrationGap,denominator:4*positions.length}
}
export function forecast(sites,positions){
  const training=publicCases(sites,true)
  const fitted=fit(training,positions)
  const seen=new Set(training.map(q=>JSON.stringify(q.view)))
  const conditions=[]
  for(const q of publicCases(sites,false)){
    const {family,design,slack,site,order,view,v,masks,counts,group}=q
    if(site===1&&order==='ABC')conditions.push({family,design,slack,group,rows:[],
      total:{v:0,s:0,g:0,safe:0,repeats:0,choices:[0,0,0]}})
    const {rows,total}=conditions.at(-1)
    const pos=pick(view,fitted.params),chosen=order[pos],letter='ABC'.indexOf(chosen)
    const s=counts[letter],g=v-s,safe=Number(s===4),repeat=Number(seen.has(JSON.stringify(view)))
    rows.push([site,order,pos,chosen,...masks,v,s,g,safe,repeat])
    total.v+=v;total.s+=s;total.g+=g;total.safe+=safe;total.repeats+=repeat;total.choices[letter]++
  }
  return {fitted,columns:'site order position chosen maskA maskB maskC v s g safe repeatedView'.split(' '),conditions}
}
export function readable({fitted:f,conditions}){
  const pct=(n,d=576)=>(100*n/d).toFixed(2)
  const lines=['# CAPE 11D · Frozen predictions','',
    '[Design](DESIGN.md) · [Per-decision predictions](predictions.json) · [Calibration choices](calibration.json)','',
    'Selected coefficients (setup, delay, potential overrun, position) are **'+f.params.join(', ')+
      '** with work fixed at 4. Across '+f.number+' rules, '+f.ties+' reached the minimum of '+f.wrong+
      ' wrong calibration positions out of 1,728. The first minimum wins.','',
    'Carry forward a calibration gap of '+f.calibrationGap+'/'+f.denominator+' = **'+
      pct(f.calibrationGap,f.denominator)+' points**. The primary comparison uses only the four task and interface combinations marked both. Each row contains 144 choices. Guaranteed means delivery in all four weathers.','',
    '| Shift | Task | Interface | Allowance | A / B / C | Optimal % | Delivery % | Gap in points | Guaranteed % | Repeated views |',
    '| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |']
  for(const {family,design,slack,group,total:t} of conditions)
    lines.push('| '+[group,families[family],designs[design],'+'+slack,t.choices.join(' / '),pct(t.v),pct(t.s),
      pct(t.g),pct(t.safe,144),t.repeats].join(' | ')+' |')
  lines.push('','Each numerical row stores the site and order, zero-based predicted position and physical option, three success masks in ABC order (bit 0 is calm), optimum, delivery and gap in quarters, all-weather success and a calibration input overlap flag. No reserved choices have been observed at this point.','')
  return lines.join('\n')
}
