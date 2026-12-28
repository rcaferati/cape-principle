// Model 08A. Only the experimenter has layout labels and the complete instance.
export const worlds = ['museum','ensemble','atlas']
const locks = {museum:'idol',ensemble:'bass',atlas:'captions'}
const letters = 'ABCD'
const digits = [1,2,3]
const drawFrom = seed => n => {
  seed = (1664525*seed + 1013904223) % (2**32)
  return Math.floor(n*seed/2**32)
}
function shuffled(items,draw) {
  const a = [...items]
  for(let i=a.length-1;i>0;i--){
    const j=draw(i+1)
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
const rotate=(a,k)=>a.slice(k).concat(a.slice(0,k))
export function prepare(f,j) {
  const seed=831079+1000*f+7919*j, draw=drawFrom(seed)
  const family=worlds[f], id=family[0].toUpperCase()+String(j+1).padStart(2,'0')
  const targets=shuffled(letters,draw).slice(0,j<8?1:3).sort().join('')
  const k=j<8||j%8===5?1:j%8===4?2:3
  const accept=Object.fromEntries([...targets].map(t=>[t,shuffled(digits,draw).slice(0,k).sort().join('')]))
  const cards=[...letters].flatMap(target=>digits.map(value=>{
    const p=draw(10),q=draw(10)
    const stress=j%8===7&&target===targets[0]
    return {id:target+value,target,requires:0,value,permit:stress||p!==0,
      damage:stress||p===1,cost:(j>=8&&j%8===6)||q<2?2:1}
  }))
  return {seed,brief:{family,targets,accept},id,cards}
}
export function orders(cards,seed) {
  const draw=drawFrom(seed+70000), objects=shuffled(letters,draw)
  const cols=Object.fromEntries([...letters].map(t=>[t,shuffled(digits,draw)]))
  const fromId=new Map(cards.map(c=>[c.id,c]))
  return Array.from({length:12},(_,r)=>{
    const matrix=rotate(objects,Math.floor(r/3)).map(t=>rotate(cols[t],r%3).map(v=>fromId.get(t+v)))
    const I=digits.flatMap((_,v)=>matrix.map(row=>row[v]))
    return [I,matrix.flat(),shuffled(cards,drawFrom(seed*100+r+900000))]
  })
}
export function apply(brief,plan) {
  const {targets,accept,family}=brief
  if(plan.length!==targets.length)return null
  const v=[0,0,0,0], states=[]
  let cost=0, protectedValue=locks[family]
  for(const [i,c] of plan.entries()){
    const t=c.target, slot=letters.indexOf(t)
    if(t!==targets[i]||!c.permit||v[slot]!==c.requires||!accept[t].includes(String(c.value)))return null
    v[slot]=c.value
    cost+=c.cost
    if(c.damage)protectedValue='broken'
    if(protectedValue!==locks[family])return null
    if(family==='museum'){
      if(digits.some(b=>v.filter(x=>x===b).length+Number(b===3)>2))return null
      if(v.some((x,i)=>x&&x===v[i+1]))return null
    }
    if(family==='ensemble' && v.reduce((a,b)=>a+b,0)>7)return null
    states.push([...v,protectedValue,cost])
  }
  return {cost,states}
}
const product=(targets,seen)=>[...targets].reduce((plans,t)=>
  plans.flatMap(plan=>seen.filter(c=>c.target===t).map(c=>[...plan,c])),[[]])
const key=plan=>plan.map(c=>c.id).join('')
const lexical=(a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0
function minimum(brief,cards) {
  let min=null
  for(const plan of product(brief.targets,cards)){
    const pass=apply(brief,plan)
    if(pass && (min===null||pass.cost<min))min=pass.cost
  }
  return min
}
function readback({family,targets,accept},states) {
  const end=states.at(-1)
  return states.length===targets.length && end[5]<=4 && states.every(s=>s[4]===locks[family]) &&
    [...letters].every((t,i)=>targets.includes(t)?accept[t].includes(String(end[i])):end[i]===0)
}
// A worker receives only its brief and a sequential reader. No index, seed or layout.
// The work counter is implicit in events. Cutoffs are prefix truncations with no write until '!'.
export function work(brief,next,block){
  const seen=[], events=[]
  let chosen=null
  for(let count=0;count<12&&!chosen;count+=block){
    for(let i=0;i<block;i++){
      const card=next()
      seen.push(card)
      events.push('+'+card.id)
    }
    const fresh=new Set(seen.slice(count))
    const plans=product(brief.targets,seen).filter(plan=>plan.some(c=>fresh.has(c))).sort(lexical)
    for(const plan of plans){
      const result=apply(brief,plan), ok=result!==null && result.cost<=4
      events.push((ok?'=':'-')+key(plan))
      if(ok && (!chosen||result.cost<chosen.cost))chosen={plan,cost:result.cost}
      if(chosen&&block<12)break
    }
  }
  if(!chosen)return {events,states:[]}
  const {states}=apply(brief,chosen.plan)
  if(!readback(brief,states))throw Error('Failed readback')
  events.push('!'+key(chosen.plan))
  return {events,states}
}
export function experiment(){
  return worlds.flatMap((_,f)=>Array.from({length:24},(_,j)=>{
    const {seed,brief,id,cards}=prepare(f,j)
    const rounds=orders(cards,seed).map(row=>row.map(layout=>({
      order:layout.map(c=>c.id),
      runs:[1,4,12].map(block=>{
        const input=layout.values()
        return work(brief,()=>input.next().value,block)
      })
    })))
    return {id,...brief,cards,min:minimum(brief,cards),rounds}
  }))
}
export const delivered=(trace,b)=>trace.events.length<=b&&trace.states.length>0
export function score(jobs){
  function pairs(list,p=0,b=8){
    let gain=0,loss=0,n=0
    for(const job of list)for(const [i,g] of job.rounds){
      n++
      const a=delivered(i.runs[p],b), z=delivered(g.runs[p],b)
      if(a&&!z)loss++
      if(!a&&z)gain++
    }
    return {gain,loss,n,net:gain-loss}
  }
  const primary=pairs(jobs)
  const families=worlds.map(f=>pairs(jobs.filter(j=>j.family===f)))
  return {
    P1:families.filter(f=>10*Math.abs(f.net)>=f.n).length>=2,
    P2:primary.net<0,
    P3:primary.gain>0&&primary.loss>0,
    P4:pairs(jobs.filter(j=>j.targets.length===1),0,12).net>0,
    P5:pairs(jobs,1).net!==primary.net,
    P6:jobs.every(j=>j.rounds.every(row=>row.every(x=>{
      const r=x.runs[2]
      return delivered(r,40)===(j.min!==null&&j.min<=4) &&
        (r.states.length===0||r.events.at(-1)===j.rounds[0][0].runs[2].events.at(-1))
    })))
  }
}
