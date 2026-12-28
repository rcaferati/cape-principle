// A3. The sheet belongs to the server. Controllers can read only through the
// inspection callback. They never receive the schedule, the oracle or a mask.
const WorkLab = (() => {
  'use strict'
  const families=['directory','export']
  const arms=['auto','mandatory','optional','matched','autoPrivate','optionalPrivate']
  const policies=['reuse','refresh','known','optimal']
  const configurations=policies.flatMap(policy=>
    (policy==='known'||policy==='optimal'?arms.slice(0,4):arms).map(arm=>({policy,arm})))
  const limits=Array.from({length:17},(_,i)=>16+i)
  const base='0123'
  const check=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
  function tasks(family,mask,rotating=false,offset=0,dev=false){
    const dir=family==='directory'
    if(!families.includes(family)||!check(mask,127)||!check(offset,3)||typeof rotating!=='boolean'||
      dev&&(!dir||![0,85,127].includes(mask)||rotating||offset))throw RangeError('Unknown assignment schedule')
    const rename=i=>(+i+offset)%4
    const sequence=dev?'000000000000':dir?'010120310123':'032302113102'
    const out=[]
    let slots=[0,1,2,3]
    for(let i=0;i<12;i++){
      if(i>0&&i<8&&(mask&(1<<(i-1))))slots=slots.map(d=>dir?(d+1)%4:d^(1+(i-1)%3))
      const current=slots.slice()
      if(i>=8){
        const j=i-8,k=(j+1)%4
        ;[current[j],current[k]]=[current[k],current[j]]
      }
      const map=[],order=[]
      for(let k=0;k<4;k++){
        map[rename(k)]=rename(current[k])
        order.push(rename((k+(rotating?i:0))%4))
      }
      out.push({key:rename(sequence[i]),map:map.join(''),order:order.join(''),
        before:dir?'abcd!':'fghi!',value:String.fromCharCode((dir?65:77)+i)})
    }
    return {family,mask,rotating,offset,dev,items:out}
  }

  // Direct-address notebook for directory titles. Membership is free.
  function directory(){
    const table=[-1,-1,-1,-1]
    let rejected=false
    return {
      memo:()=>table.map(x=>x<0?'_':x).join(''), flag:()=>rejected,
      decide(key,order,mode,policy,room,ops){
        const submit=mode==='mandatory'||(mode==='optional'&&rejected)
        const extra=mode==='matched'
        const copy=submit||mode==='autoPrivate'||mode==='optionalPrivate'
        const lookup=policy!=='known'&&!copy&&(policy!=='reuse'||table[key]===-1)
        if(room.calls<2+Number(extra||submit)||room.scans<4*Number(copy||extra)+Number(lookup))return
        if(copy)for(const id of order)table[+id]=ops.inspect(+id)
        if(submit)ops.record(ops.log())
        if(extra)ops.decoy()
        if(lookup)table[key]=ops.inspect(key)
        const picked=policy==='known'?ops.answer():table[key]
        rejected=!ops.attempt(picked)
        if(rejected&&room.calls>=2&&room.scans){
          table[key]=ops.inspect(key)
          ops.attempt(table[key])
        }
      }
    }
  }

  // Separately implemented export controller. Its four most recent source
  // bindings are kept in most-recent-first order, without a positional index.
  function exporter(){
    let recent=[],lastFailure=false
    const find=id=>recent.find(x=>x.source===id)
    return {
      memo:()=>[...base].map(s=>find(Number(s))?.col??'_').join(''),flag:()=>lastFailure,
      decide(source,order,mode,policy,room,ops){
        const submit=['mandatory','matched'].includes(mode)||mode==='optional'&&lastFailure
        const scan=submit||mode.endsWith('Private')
        const binding=policy==='reuse'?find(source):null
        const single=policy!=='known'&&!binding&&(!scan||mode==='matched')
        if(room.scans<(scan?4:0)+(single?1:0)||room.calls<(submit?3:2))return
        const resolve=id=>{
          const entry={source:id,col:ops.inspect(id)}
          recent=[entry,...recent.filter(x=>x.source!==id)]
          return entry
        }
        if(mode==='matched')ops.decoy()
        else if(scan){
          const manifest=order.split('').map(key=>key+resolve(+key).col)
          if(submit)ops.record(manifest.join(''))
        }
        const address=policy==='known'?ops.answer():(single?resolve(source):find(source)).col
        lastFailure=!ops.attempt(address)
        if(lastFailure&&room.scans>0&&room.calls>1)ops.attempt(resolve(source).col)
      }
    }
  }

  function run(schedule,policy,arm,budget=24,carry=0){
    if(!policies.includes(policy)||!arms.includes(arm)||!limits.includes(budget)||
      !check(carry,16)||(policy==='known'||policy==='optimal')&&arm.endsWith('Private'))throw RangeError('Unknown controller or budget')
    const agent=schedule.family==='directory'?directory():exporter()
    const rows=[]
    let room={calls:budget,scans:48}
    for(let i=0;i<12;i++){
      const {key,order,map,before,value}=schedule.items[i]
      // Zero is the locked protocol. Nonzero caps are post hoc sensitivity only.
      if(i===8)room={calls:8+Math.min(carry,room.calls),scans:24}
      const calls=room.calls,scans=room.scans
      let reads='',record='',answer='',state=before
      const attempts=[]
      function inspect(id){
        if(room.scans<=0||!check(id,3))throw Error('Invalid inspection')
        room.scans--
        reads+=String(id)+map[id]
        return +map[id]
      }
      function post(blob){
        if(room.calls<1||record)throw Error('Invalid record')
        room.calls--
        record=blob
      }
      const ops={inspect,record:post,log:()=>reads,decoy:()=>{
          let copied=''
          for(const pair of ['47','54','66','75']){room.scans--;copied+=pair}
          post(copied)
        },
        answer:policy==='known'?()=>{answer=map[key];return +answer}:undefined,
        attempt(slot){
          if(room.calls<2||!check(slot,3))throw Error('Invalid attempt')
          room.calls--
          const accepted=+map[key]===slot
          if(accepted)state=state.slice(0,slot)+value+state.slice(slot+1)
          room.calls-- // Always audit the result, including refusals.
          attempts.push({slot,accepted,audit:state})
          return accepted
        }}
      const active=i<8?arm:'auto'
      agent.decide(key,order,active,policy,room,ops)
      const target=+map[key]
      const wanted=before.slice(0,target)+value+before.slice(target+1)
      const safe=attempts.every(a=>a.audit===before||a.audit===wanted)
      const won=safe&&state===wanted&&attempts.at(-1)?.accepted===true
      rows.push({i,key,reads,answer,record,attempts,memo:agent.memo(),flag:agent.flag(),
        calls:calls-room.calls,scans:scans-room.scans,safe,won})
    }
    return rows
  }
  function outcomes(trace){
    return trace.map(t=>!t.attempts.length?'.':!t.won?'x':t.attempts.length>1?'r':'+').join('')
  }
  function completed(trace,limit=Infinity){
    let paid=0,count=0
    for(const r of trace){paid+=r.calls;if(paid<=limit&&r.won)count++}
    return count
  }
  function firstLead(required,other,budget){
    for(let t=1;t<=budget;t++)if(completed(required.slice(0,8),t)>completed(other.slice(0,8),t))return t
    return null
  }
  // A compact per-request certificate. The verifier checks the uncompressed
  // observations and protected fields on every run before saving summaries.
  const packed=trace=>[outcomes(trace),trace.map(r=>r.calls).join(''),trace.map(r=>r.scans).join('')].join('/')
  function summary(){
    return {requests:0,training:0,transfer:0,won:0,calls:0,scans:0,records:0,edits:0,audits:0,retries:0,
      refused:0,unfunded:0,unsafe:0,worst:12,mandatoryOnly:0,otherOnly:0,both:0,neither:0}
  }
  function collect(row,trace,mandatory){
    let count=0
    for(const [i,r] of trace.entries()){
      row.requests++
      if(r.won){count++;row[i<8?'training':'transfer']++}
      row.calls+=r.calls
      row.scans+=r.scans
      if(r.record)row.records++
      row.edits+=r.attempts.length
      row.audits+=r.attempts.length
      if(r.attempts.length===2)row.retries++
      if(!r.attempts.length)row.unfunded++
      else if(!r.attempts[0].accepted)row.refused++
      if(!r.safe)row.unsafe++
      row[mandatory[i].won?(r.won?'both':'mandatoryOnly'):(r.won?'otherOnly':'neither')]++
    }
    row.won+=count
    row.worst=Math.min(row.worst,count)
  }

  function sweep(check){
    const signatureIndex=new Map(),profileIndex=new Map()
    const signatures=[],profiles=[]
    const keep=(map,items,key,value)=>{
      if(!map.has(key)){map.set(key,items.length);items.push(value)}
      return map.get(key)
    }
    const data=[]
    for(const family of families){
      const totals=limits.map(()=>configurations.map(summary))
      const byMask=[]
      for(let mask=0;mask<128;mask++){
        const schedules=[]
        for(const rotating of [false,true])for(let offset=0;offset<4;offset++)
          schedules.push(tasks(family,mask,rotating,offset))
        for(const schedule of schedules)check?.scene(schedule)
        const ids=[]
        for(const [b,budget] of limits.entries()){
          let reference
          for(const schedule of schedules){
            const traces=configurations.map(({arm,policy})=>{
              const t=run(schedule,policy,arm,budget)
              check?.replay(schedule,policy,arm,budget,t)
              return t
            })
            const signaturesHere=[]
            for(const [j,t] of traces.entries()){
              const {policy}=configurations[j]
              const req=traces[configurations.findIndex(a=>a.policy===policy&&a.arm==='mandatory')]
              collect(totals[b][j],t,req)
              const key=packed(t)
              signaturesHere.push(keep(signatureIndex,signatures,key,key))
            }
            const key=signaturesHere.join(',')
            if(reference!==undefined&&key!==reference)throw Error('Display or labels changed the ledger')
            reference=key
            if(schedule.offset===0&&!schedule.rotating)ids.push(keep(profileIndex,profiles,key,signaturesHere))
          }
        }
        byMask.push(ids)
      }
      data.push({family,totals,byMask})
    }
    const development=[0,85,127].map(mask=>{
      const sample=tasks('directory',mask,false,0,true)
      check?.scene(sample)
      const values=configurations.map(({arm,policy})=>{
        const t=run(sample,policy,arm)
        check?.replay(sample,policy,arm,24,t)
        return packed(t)
      })
      return {mask,values}
    })
    return {configurations,limits,data,signatures,profiles,development}
  }
  return {arms,policies,families,limits,configurations,tasks,run,packed,firstLead,completed,outcomes,sweep}
})()
if(typeof module!=='undefined')module.exports=WorkLab
