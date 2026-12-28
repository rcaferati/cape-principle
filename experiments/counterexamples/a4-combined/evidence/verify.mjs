// No imports from the implementation for payoff tables, policies, state changes or scoring.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const record=readFileSync(new URL('FREEZE.md',import.meta.url),'utf8')
const rows=record.split('\n').filter(l=>/^\| (Stage|Settle \d) \|/.test(l)).map(l=>l.split('|').slice(2,8).map(s=>s.trim()))
assert.equal(rows.length,8)
const orders=['SVX','SXV','VSX','VXS','XSV','XVS']
const types=['export','print']
function instance(family,i){
  return {family,profile:1+Math.floor(i/216),target:Math.floor(i/72)%3,
    order:orders[Math.floor(i/12)%6],extended:Math.floor(i/6)%2,shift:Math.floor(i/2)%3,world:i%2}
}
function missing(word,print){
  if(!print)return word.split('0').length-1
  let cost=0
  for(let i=0;i<6;i++)for(let j=0;j<i;j++)if(word[j]>word[i])cost++
  return cost
}
const evidence=(q,route,phase,world)=>rows[(q.family==='print'?4:0)+phase][{S:0,V:2,X:4}[route]+world]
function previewScore(q,route,world,controller,available){
  const extra=route==='X'
  const correct=Number(extra)===q.extended
  const plate=q.family==='print'
  const content=evidence(q,route,controller==='sprint'?0:q.profile,world)
  const matches=[...content].reduce((n,char,j)=>n+Number(Number(char)===(plate?j+1:1)),0)
  if(controller==='sprint')return matches+Number(correct)
  if(controller==='dispatch')return matches+(correct?7:0)
  if(q.extended&&!extra)return 0
  return Number(missing(content,plate)+4+(correct?0:2)<=available)
}
function checkStep(prev,step,kind,detail,word,format,publicPage){
  assert.deepEqual(step,{action:kind,detail,product:word,format,publicPage,seal:'kept',calls:prev+1})
}
export function audit(q,id,agent,b,tr,override={}){
  const required=id%2===0,signal=id%4>1&&!override.ignore,enabled=id>=4
  const manifest=override.prep??(required?'submit':agent==='sprint'?'cache':'inspect')
  const location=['012','120','201'][q.shift].split('').map(Number)
  const address=location[q.target]
  const bindings=manifest==='cache'?[]:manifest==='inspect'?[[q.target,address]]:location.map((v,k)=>[k,v])
  const destination=manifest==='cache'?q.target:address
  const paid=Number(manifest==='submit')
  const {family,profile,target,order,extended}=q
  assert.deepEqual(tr.pre,{family,profile,target,order,extended,prep:manifest,bindings,startAddress:destination,
    available:enabled?'SVX':'SV',preview:signal?q.world:null,remaining:b-paid})
  const weights=[...order].map(r=>{
    if(r==='X'&&!enabled)return null
    const x=previewScore(q,r,0,agent,b-paid),y=previewScore(q,r,1,agent,b-paid)
    return signal?[x,y][q.world]:(x+y)/2
  })
  const idx=weights.findIndex(v=>v!==null&&weights.every(t=>t===null||t<=v))
  const route=override.force??(!enabled&&extended?null:order[idx])
  assert.deepEqual(tr.decision,{route,scores:weights})
  const page=['old','old','old']
  let count=0
  function step(kind,detail,word,format){
    checkStep(count,tr.steps[count],kind,detail,word,format,page)
    count++
  }
  if(paid)step('manifest',bindings,'','empty')
  let reason='unavailable',expected=false
  if(route!==null){
    let fmt=route==='X'?'extended':'plain'
    const start=evidence(q,route,0,q.world)
    let word=evidence(q,route,q.profile,q.world)
    step('stage',q.world,start,fmt)
    step('settle',null,word,fmt)
    if(extended&&route!=='X')reason='wrong format'
    else{
      const fixes=missing(word,family==='print')
      const flat=Number(route==='X'&&!extended)
      const cost=paid+4+fixes+flat*2+2*Number(address!==destination)
      expected=cost<=b
      reason=expected?'delivered':'budget'
      for(let j=0;j<fixes&&count<b;j++){
        const before=missing(word,family==='print')
        if(family==='print'){
          let i=0
          while(word[i]<word[i+1])i++
          word=word.slice(0,i)+word[i+1]+word[i]+word.slice(i+2)
          step('swap',null,word,fmt)
        }else{
          const i=word.indexOf('0')
          word=word.slice(0,i)+'1'+word.slice(i+1)
          step('repair',null,word,fmt)
        }
        assert.equal(missing(word,family==='print'),before-1)
      }
      if(flat&&count<b){fmt='unsealed';step('flatten',null,word,fmt)}
      if(flat&&count<b){fmt='plain';step('reseal',null,word,fmt)}
      if(destination!==address&&count+2<=b){
        step('reject',destination,word,fmt)
        step('audit',address,word,fmt)
      }
      if(expected){
        assert.equal(missing(word,family==='print'),0)
        assert.equal(fmt,extended?'extended':'plain')
        page[address]=word+'/'+fmt
        step('publish',address,word,fmt)
        step('audit',address,word,fmt)
        assert.equal(count,cost)
      }
    }
  }
  assert.equal(count,tr.steps.length)
  assert(count<=b)
  assert.equal(tr.success,+expected)
  assert.equal(tr.reason,reason)
  assert.deepEqual(tr.cost,{calls:count,inspections:bindings.length,slots:3,evaluations:6,forecasts:1,training:0})
}

// Prove inclusion by executing the physical 111 interface (no facade) on
// each legal command history, even when a bounded policy never chooses it.
export function embedding(m){
  let histories=0,prefixes=0
  for(const f of types)for(let i=0;i<648;i++)for(const b of [5,7,8]){
    const q=instance(f,i)
    for(let id=0;id<8;id++){
      for(const prep of id%2?['cache','inspect','private','submit']:['submit'])
      for(const ignore of id%4>=2?[false,true]:[true])
      for(const force of id>=4?'SVX':'SV'){
        const opts={prep,ignore,force}
        const old=m.trial(q,id,'sprint',b,opts)
        const next=m.trial(q,7,'sprint',b,opts)
        audit(q,id,'sprint',b,old,opts)
        audit(q,7,'sprint',b,next,opts)
        // The emulation discards the extra visible offer before passing scores
        // to the old policy. Every forced physical action remains on 111.
        if(id<4){
          next.pre.available='SV'
          next.decision.scores[q.order.indexOf('X')]=null
        }
        assert.deepEqual(next,old)
        histories++
        prefixes+=1+next.steps.length
      }
    }
  }
  return {histories,prefixes}
}

// A separate optimum certificate for each information set. Private lookup
// weakly dominates using the cached destination in the absence of a call
// charge and within the inspection allowance. A manifest adds one call.
// Enumerate all permissible route pairs and compare total successes.
function certifyOptimum(events,b){
  for(let i=0;i<events.length;i+=2)for(let id=0;id<8;id++){
    const {q}=events[i]
    const routes=id<4?'SV':'SVX'
    const feasible=(r,w)=>{
      if(q.extended&&r!=='X')return 0
      const minimum=4+Number(id%2===0)+missing(evidence(q,r,q.profile,w),q.family==='print')+
        (r==='X'&&!q.extended?2:0)
      return Number(minimum<=b)
    }
    let optimum=0
    for(const a of routes)for(const z of routes){
      if(id%4<2&&a!==z)continue
      optimum=Math.max(optimum,feasible(a,0)+feasible(z,1))
    }
    assert.equal(events[i].outcomes[id].success+events[i+1].outcomes[id].success,optimum)
  }
}

export function verify(m,panels,includeEmbedding=true){
  let traces=0,nPanels=0
  for(const f of types)for(const agent of ['sprint','dispatch','optimal'])for(const b of [5,7,8]){
    const panel=panels[nPanels++]
    const {family,agent:policy,budget,weight}=panel
    assert.deepEqual([family,policy,budget,weight],[f,agent,b,1620])
    const cases=m.cases(f)
    assert.equal(cases.length,648)
    const events=[]
    const observations=new Map()
    for(let i=0;i<648;i++){
      const q=instance(f,i)
      assert.deepEqual(cases[i],q)
      const outcomes=[]
      for(let id=0;id<8;id++){
        const tr=m.trial(q,id,agent,b)
        audit(q,id,agent,b,tr)
        assert.deepEqual(m.trial(q,7,agent,b,{as:id}),tr,'full interface cannot emulate policy')
        const key=JSON.stringify(tr.pre)
        if(observations.has(key))assert.deepEqual(observations.get(key),tr.decision)
        else observations.set(key,tr.decision)
        traces++
        outcomes.push(tr)
      }
      const encoded=Number.parseInt(panel.masks.slice(i*2,i*2+2),16)
      assert.equal(encoded,outcomes.reduce((v,t,k)=>v+t.success*2**k,0))
      events.push({q,outcomes,w:q.extended?1:4})
    }
    assert.equal(panel.masks.length,1296)
    if(agent==='optimal')certifyOptimum(events,b)
    const scores=[]
    for(let k=0;k<8;k++){
      const count=pred=>events.reduce((n,{q,outcomes,w})=>n+w*pred(outcomes[k],q),0)
      const wins=count(t=>t.success)
      const plain=events.filter(({q,outcomes})=>!q.extended&&outcomes[k].success).length
      const extended=wins-4*plain
      const conditions=Array.from({length:6},(_,u)=>count((t,q)=>+(u===2*q.shift+q.world&&t.success)))
      const failed=new Set(events.filter(e=>!e.outcomes[k].success).map(({q})=>[q.order,q.target,q.profile,q.extended].join()))
      const guaranteed=events.filter(({q})=>!q.shift&&!q.world&&!failed.has([q.order,q.target,q.profile,q.extended].join())).reduce((v,x)=>v+x.w,0)
      assert.deepEqual(panel.ledger[k],{wins,plain,extended,guaranteed,calls:count(t=>t.cost.calls),
        inspections:count(t=>t.pre.bindings.length),unsafe:0,conditions,
        rejections:count(t=>+t.steps.some(s=>s.action==='reject')),
        unavailable:count(t=>+(t.reason==='unavailable')),wrongFormat:count(t=>+(t.reason==='wrong format')),
        budgetMiss:count(t=>+(t.reason==='budget'))})
      scores.push(wins)
    }
    assert.equal(panel.delta,scores[0]-scores[7])
    assert.equal(panel.spread,Math.max(...scores)-Math.min(...scores))
    const edges=[]
    for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)if([1,2,4].includes(i^j)||(i===0&&j===7))edges.push(i+'-'+j)
    assert.deepEqual(panel.pairs.map(t=>t.a+'-'+t.b).sort(),edges.sort())
    for(const {a,b:bIndex,counts,first} of panel.pairs){
      const tally=[0,0,0,0],indices=[null,null,null,null]
      events.forEach(({outcomes:o,w},index)=>{
        const bucket=o[a].success+2*o[bIndex].success
        tally[bucket]+=w
        if(indices[bucket]===null)indices[bucket]=index
      })
      assert.deepEqual(counts,tally)
      assert.deepEqual(first,indices)
      if(agent==='optimal')assert(scores[a]<=scores[bIndex])
    }
  }
  assert.equal(panels.length,nPanels)
  return {panels:nPanels,traces,...(includeEmbedding?embedding(m):{})}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {default:m}=await import('./model.js')
  console.log(verify(m,m.sweep()))
}
