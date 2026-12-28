// Two writers share a document [title, caption, color, archive stamp].
// A schedule assigns six turns to each writer. Idle turns cannot transfer.
const InkStudy=(()=>{
  'use strict'
  const modes=['lock','draft','cas','patch']
  const edits=['disjoint','agree','conflict']
  const defaults={A:1,B:1,edit:'disjoint',refresh:1}
  const orderings=[]
  function extend(code,A,B) {
    if(A>0)extend(code+'A',A-1,B)
    if(B>0)extend(code+'B',A,B-1)
    if(!A&&!B)orderings.push(code)
  }
  extend('',6,6)
  Object.freeze(orderings)
  const legal=new Set(orderings)
  function validate(q) {
    if(![q.A,q.B].every(n=>Number.isInteger(n)&&n>=1&&n<=3)||
       !edits.includes(q.edit)||![0,1].includes(q.refresh))throw RangeError('Invalid study parameters')
  }
  function edit(doc,who,kind) {
    const content=who==='A'?'T'+doc[1]:doc[0]+'C'
    const theme=kind==='disjoint'?doc[2]:kind==='conflict'&&who==='B'?'g':'r'
    return content+theme+doc[3]
  }
  function writer(remaining) {
    return {remaining,draft:'',base:-1,rebase:false,finished:0,wait:0,recovery:0}
  }
  function run(q,mode,code) {
    validate(q)
    if(!modes.includes(mode)||!legal.has(code))throw RangeError('Invalid execution')
    const state={A:writer(q.A),B:writer(q.B)}
    let owner='',rev=0,doc='---!'
    const trace=[]
    for(let i=0;i<code.length;i++) {
      const who=code[i],w=state[who],time=i+1
      let op
      if(w.finished)op='idle'
      else if(owner&&owner!==who) {
        op='wait'
        w.wait++
      } else if(w.base<0) {
        w.draft=doc
        w.base=rev
        if(mode==='lock')owner=who
        op=owner?'lock':'open'
      } else if(w.remaining>0) {
        op='work'
        w.remaining--
        if(w.remaining===0)w.draft=edit(w.draft,who,q.edit)
      } else if(w.rebase) {
        op='rebase'
        w.recovery++
        w.draft=edit(doc,who,q.edit)
        w.base=rev
        w.rebase=false
      } else if(mode==='cas'&&w.base!==rev) {
        op='stale'
        w.recovery++
        if(q.refresh)w.rebase=true
        else {
          // The rejection returns a fresh copy with our change reapplied.
          w.draft=edit(doc,who,q.edit)
          w.base=rev
        }
      } else {
        op='publish'
        doc=mode==='patch'?edit(doc,who,q.edit):w.draft
        rev++
        w.finished=time
        owner=''
      }
      // External audit of the actual public state, separate from receipts.
      const A=state.A.finished, B=state.B.finished
      const keptA=Number(!!A&&edit(doc,'A',q.edit)===doc)
      const keptB=Number(!!B&&edit(doc,'B',q.edit)===doc)
      trace.push({
        time,who,op,owner,rev,doc,A,B,draftA:state.A.draft,draftB:state.B.draft,
        keptA,keptB,joint:keptA*keptB,lost:rev-keptA-keptB,
        erased:Number((A&&doc[0]!=='T')||(B&&doc[1]!=='C')),
        waitA:state.A.wait,waitB:state.B.wait,recovery:state.A.recovery+state.B.recovery
      })
    }
    return trace
  }
  const metrics=['published A','published B','kept A','kept B','joint','lost objectives','erased private fields','A waits','B waits','recovery turns']
  function study(q=defaults) {
    validate(q)
    const counts={},paired=Array.from({length:12},()=>[0,0,0,0])
    const winners=[]
    for(const m of modes) {
      const perTurn=Array.from({length:12},()=>Array(metrics.length).fill(0))
      for(const [idx,code] of orderings.entries()) {
        const trace=run(q,m,code)
        if(m==='lock')winners.push(trace.map(t=>t.joint))
        for(const t of trace) {
          if(m==='cas')paired[t.time-1][winners[idx][t.time-1]+2*t.joint]++
          const c=perTurn[t.time-1]
          c[0]+=Number(!!t.A)
          c[1]+=Number(!!t.B)
          c[2]+=t.keptA
          c[3]+=t.keptB
          c[4]+=t.joint
          c[5]+=t.lost
          c[6]+=t.erased
          c[7]+=t.waitA
          c[8]+=t.waitB
          c[9]+=t.recovery
        }
      }
      counts[m]=perTurn
    }
    return {q:{...q},counts,paired}
  }
  function sweep() {
    const data=[]
    for(let A=1;A<=3;A++)for(let B=1;B<=3;B++)for(const edit of edits)for(const refresh of [0,1])
      data.push(study({A,B,edit,refresh}))
    return {orders:orderings.length,metrics,deadlines:'Rows by final turn 1 through 12 inclusive',
      pairCategories:['neither','lock only','conditional only','both'],data}
  }
  return {modes,edits,orderings,defaults,run,study,sweep}
})()
if(typeof module!=='undefined')module.exports=InkStudy
