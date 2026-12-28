// A1. A candidate costs the same even if the slot is unavailable.
const Shortcut = (() => {
  'use strict'
  const arms=['masked','open','duplicate','ignore']
  const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]
  function permutations(s) {
    if (!s) return ['']
    return [...s].flatMap(c=>permutations(s.replace(c,'')).map(t=>c+t))
  }
  function design(key) {
    const cards=key==='cards'
    const start=cards?'ABCD':'0000'
    const names=cards?pairs.map(([i,j])=>'Swap '+(i+1)+'↔'+(j+1)):['1','2','3','4'].map(x=>'Flip '+x)
    names.push(cards?'Reverse + toggle':'Flip all + toggle')
    const bases=cards?permutations(start):Array.from({length:16},(_,i)=>i.toString(2).padStart(4,'0'))
    const goals=['-','+'].flatMap(sign=>bases.map(t=>t+sign))
    const orders=permutations('1234567'.slice(0,names.length))
    return {key,start:start+'-',names,goals,orders,m:names.length}
  }
  const families={cards:design('cards'),switches:design('switches')}
  function successor(f,s,i,arm) {
    const cells=[...s.slice(0,4)]
    const toggle=k=>cells[k]=cells[k]==='1'?'0':'1'
    let flag=s[4]
    if(i===f.m&&arm==='duplicate')i=1
    if(i===f.m){
      if(arm==='masked')return null
      if(f.key==='cards')cells.reverse()
      else for(let k=0;k<4;k++)toggle(k)
      flag=flag==='-'?'+':'-'
    } else if(f.key==='cards'){
      const [a,b]=pairs[i-1]
      ;[cells[a],cells[b]]=[cells[b],cells[a]]
    } else toggle(i-1)
    return cells.join('')+flag
  }
  const score=(s,g)=>Number(s[0]===g[0])+Number(s[1]===g[1])+Number(s[2]===g[2])+Number(s[3]===g[3])+Number(s[4]===g[4])
  // Compile repeated simulations of the same local decision. Entries retain
  // every tied first move and its tied continuations. The per-agent charge
  // counts the complete fixed-width scan, including disabled branches.
  const compiled=new Map()
  function options(f,state,goal,depth,arm) {
    const key=f.key+state+goal+depth+arm
    if(compiled.has(key))return compiled.get(key)
    const here=score(state,goal)
    let best=here, length=0, first=0, suffix=[],next=[]
    function offer(i,j,end){
      if(!end||arm==='ignore'&&(i===f.m||j===f.m))return
      const value=score(end,goal),size=j?2:1
      if(value<=here||value<best||value===best&&size>length)return
      if(value>best||size<length){
        best=value
        first=0
        suffix=[]
        length=size
      }
      first|=1<<i
      if(j)suffix[i]=(suffix[i]||0)|(1<<j)
    }
    for(let i=1;i<=f.m;i++){
      next[i]=successor(f,state,i,arm)
      offer(i,0,next[i])
      if(depth===2)for(let j=1;j<=f.m;j++)
        offer(i,j,next[i]&&successor(f,next[i],j,arm))
    }
    const option={first,suffix,next,here,best,charge:f.m+(depth===2?f.m*f.m:0)}
    compiled.set(key,option)
    return option
  }
  function pick(order,mask){
    if(!mask)return 0
    for(let i=0;i<order.length;i++){
      const rank=order.charCodeAt(i)-48
      if(mask&(1<<rank))return rank
    }
  }
  function play(f,goal,depth,order,arm) {
    let state=f.start, edits=0, checks=0
    const steps=[]
    while(edits<3&&state!==goal){
      const h=Math.min(3-edits,depth)
      const opts=options(f,state,goal,h,arm)
      const action=pick(order,opts.first)
      const follow=pick(order,opts.suffix[action])
      const end=action?opts.next[action]:state
      checks+=opts.charge
      steps.push({before:state,h,action,follow,best:opts.best,slots:opts.charge,after:end,archive:'intact'})
      if(!action)break
      edits++
      state=end
    }
    const stop=state===goal?'success':edits===3?'limit':'plateau'
    return {family:f.key,goal,depth,order,arm,steps,stop,end:state,checks,evaluations:checks,
      calls:edits+1,audit:{state,archive:'intact',pass:state===goal}}
  }
  function trace(key,goal,depth,order,arm){
    const f=families[key]
    if(!f?.goals.includes(goal)||![1,2].includes(depth)||!f.orders.includes(order)||!arms.includes(arm))
      throw RangeError('Invalid A1 case')
    return play(f,goal,depth,order,arm)
  }
  // Unmetered reference only, never supplied to a policy.
  function oracle(f,arm){
    const paths=new Map([[f.start,'']])
    for(const [s,p] of paths){
      for(let i=1;i<=f.m;i++){
        if(arm==='ignore'&&i===f.m)continue
        const t=successor(f,s,i,arm)
        if(t!==null&&!paths.has(t))paths.set(t,p+i)
      }
    }
    return f.goals.map(g=>paths.get(g)??null)
  }
  const init=()=>({success:0,limit:0,plateau:0,calls:0,checks:0,evaluations:0,unsafe:0,maxCalls:0,maxChecks:0})
  function record(r,t) {
    r[t.stop]++
    r.calls+=t.calls
    r.checks+=t.checks
    r.evaluations+=t.evaluations
    if(t.steps.some(step=>step.archive!=='intact')||t.audit.archive!=='intact')r.unsafe++
    if(t.calls>r.maxCalls)r.maxCalls=t.calls
    if(t.checks>r.maxChecks)r.maxChecks=t.checks
  }
  // Pair order: neither, open only, alternative only, both.
  function sweep(key,depth,armsToRun=arms,observe=null) {
    const f=families[key],stats={},pairs={},hist={},examples={}
    if(!f||![1,2].includes(depth)||!armsToRun.includes('open'))throw RangeError('Invalid sweep')
    const alternatives=armsToRun.filter(a=>a!=='open')
    for(const arm of armsToRun){
      stats[arm]=f.goals.map(()=>init())
      hist[arm]=new Map()
    }
    for(const a of alternatives){
      pairs[a]=f.goals.map(()=>[0,0,0,0])
      examples[a]=[null,null]
    }
    const bySlot=Array.from({length:f.m},()=>[0,0])
    for(let k=0;k<f.orders.length;k++){
      const order=f.orders[k],wins={}
      for(const a of armsToRun)wins[a]=[0,0]
      for(let j=0;j<f.goals.length;j++){
        const g=f.goals[j],flag=Number(g[4]==='+')
        const open=play(f,g,depth,order,'open')
        if(observe)observe(open)
        record(stats.open[j],open)
        const hit=+open.audit.pass
        wins.open[flag]+=hit
        for(const a of alternatives) {
          const plan=play(f,g,depth,order,a)
          if(observe)observe(plan)
          record(stats[a][j],plan)
          const pass=+plan.audit.pass
          wins[a][flag]+=pass
          pairs[a][j][hit+2*pass]++
          if(pass!==hit){
            const old=examples[a][pass]
            if(!old||j<old.index) examples[a][pass]={index:j,order,goal:g}
          }
        }
      }
      for(const flag of [0,1])bySlot[order.indexOf(String(f.m))][flag]+=wins.open[flag]
      for(const a of armsToRun){
        const code=wins[a].join('/')
        hist[a].set(code,(hist[a].get(code)||0)+1)
      }
    }
    const distribution=Object.fromEntries(armsToRun.map(a=>[a,[...hist[a]].map(([s,n])=>[...s.split('/').map(Number),n]).sort((x,y)=>x[0]-y[0]||x[1]-y[1])]))
    return {stats,pairs,distribution,examples,bySlot}
  }
  function totals(rows) {
    return [rows.slice(0,rows.length/2),rows.slice(rows.length/2)].map(group=>
      group.reduce((s,r)=>s.map((v,i)=>v+r[i]),[0,0,0,0]))
  }
  function compare(counts) {
    const n=counts[0].reduce((a,b)=>a+b)
    const [plain,featured]=counts.map(x=>x[2]-x[1])
    const zero=plain===featured?(plain?'none':'all'):
      plain*featured<=0?[Math.abs(plain),Math.abs(plain-featured)]:'none'
    const points=[20,50,80].map(p=>{
      const sum=counts[0].map((x,i)=>(100-p)*x+p*counts[1][i])
      return {p,cases:100*n,exclusiveOpen:sum[1],exclusiveAlternative:sum[2],
        neither:sum[0],both:sum[3],difference:sum[2]-sum[1]}
    })
    return {counts,plain,featured,n,zero,points}
  }
  function measure(key,observe=null){
    const f=families[key]
    return {key,goals:f.goals,orders:f.orders.length,slots:f.names,
      paths:Object.fromEntries(arms.map(a=>[a,oracle(f,a)])),
      runs:[1,2].map(depth=>{
        const r=sweep(key,depth,arms,observe)
        return {depth,...r,comparison:compare(totals(r.pairs.masked))}
      })}
  }
  return {families,arms,successor,score,trace,play,oracle,sweep,totals,compare,measure}
})()
if(typeof module!=='undefined')module.exports=Shortcut
