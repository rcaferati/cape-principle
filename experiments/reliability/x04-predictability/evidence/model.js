// Complete n numbered lines exactly once and preserve the marginal note.
// A schedule is a sequence of absolute completed-prefix lengths. The sender
// cannot observe the prefix until it inspects or gets a reliable response.
const BatchStudy = (() => {
  'use strict'
  const modes=['serial','inspect','keyed']
  const defaults={n:8,k:3,price:2,setup:1}
  const cache=new Map()
  function validate(q) {
    const {n,k,price,setup}=q
    if(![n,k,price,setup].every(Number.isInteger)||n<1||n>8||k<0||k>5||
       price<1||price>3||setup<0||setup>3) throw RangeError('Invalid protocol settings')
  }
  function schedules(n,k) {
    validate({n,k,price:1,setup:0})
    const key=10*n+k
    if(cache.has(key)) return cache.get(key)
    const records=[]
    function extend(prefix,done) {
      records.push(Object.freeze(prefix))
      if(prefix.length===k||done===n)return
      for(let i=done;i<=n;i++)extend([...prefix,i],i)
    }
    extend([],0)
    cache.set(key,Object.freeze(records))
    return cache.get(key)
  }
  function run(q,mode,schedule,probe=false) {
    validate(q)
    const {n,k,price,setup}=q
    if(!modes.includes(mode) || !Array.isArray(schedule)||schedule.length>k||
      schedule.some((a,i)=>!Number.isInteger(a)||a<0||a>n||(i>0&&(schedule[i-1]>a||schedule[i-1]===n))))
      throw RangeError('Invalid schedule')
    const trace=[], seals=[], note='keep'
    const keyed=mode==='keyed', serial=mode==='serial'
    let spent=0, unsafe=false, known=0, ticket=0
    function record(op,cost,reply) {
      spent+=cost
      trace.push({op,cost,reply,spent,seals:seals.join(''),note})
    }
    if(keyed && setup)record('register',setup,'ready')
    // Only transact() reads the hidden schedule. A replay with a stable ID
    // skips all seals already recorded, including a completed transaction.
    function transact(first) {
      const from=keyed?seals.length:first
      const lost=!serial&&ticket<schedule.length
      const to=serial?from+1:lost?schedule[ticket++]:n
      for(let i=from;i<to;i++) {
        if(seals.includes(i+1))unsafe=true
        seals.push(i+1)
      }
      record(serial?'seal':from===n?'receipt':keyed?'keyed':'batch',1,lost?'unknown':'ok')
      return !lost
    }
    while(known<n) {
      if(transact(known)) known=serial?known+1:n
      else if(!keyed&&!probe) {
        known=seals.length
        record('inspect',price,known)
      }
    }
    unsafe ||= seals.length!==n || seals.some((id,i)=>i+1!==id)
    record('verify',1,unsafe?'failed':'checked')
    return {trace,cost:spent,safe:!unsafe}
  }
  function study(q=defaults) {
    validate(q)
    const events=schedules(q.n,q.k)
    const rows={}
    for(const mode of modes) {
      const histogram={}, costs=[]
      let worst=-1, witness=0
      for(let index=0;index<events.length;index++) {
        const result=run(q,mode,events[index])
        if(!result.safe)throw Error('Unsafe controller')
        const c=result.cost
        costs.push(c)
        histogram[c]=(histogram[c]||0)+1
        if(c>worst){worst=c;witness=index}
      }
      rows[mode]={worst,witness,histogram,costs}
    }
    return {q:{...q},events,rows}
  }
  function sweep() {
    const data=[]
    for(let n=1;n<=8;n++)for(let k=0;k<=5;k++)for(let price=1;price<=3;price++)for(let setup=0;setup<=3;setup++) {
      const {rows,events}=study({n,k,price,setup})
      data.push([n,k,price,setup,events.length,...modes.map(m=>rows[m].worst),...modes.map(m=>rows[m].histogram)])
    }
    return {columns:['lines','interruptions allowed','inspection cost','key registration','schedules','serial worst','inspect worst','keyed worst','serial cost counts','inspect cost counts','keyed cost counts'],data}
  }
  return {defaults,modes,schedules,run,study,sweep}
})()
if(typeof module!=='undefined')module.exports=BatchStudy
