// Directed timetables. The search state contains only work already inspected.
export const networks = {
 detour:'SP14 SA6 SB15 AP5 BP1',
 twin:'SP14 SA6 SB15 AP10 BP1',
 clear:'SP14 SA14 SB16 AP2 AC1 BP1 BD2 CP1 DP1',
 tie:'SP14 SA6 SB15 AP8 BP1',
 late:'SP18 SA9 SB16 AP9 BP1',
 weak:'SP14 SA4 SB3 AP12 AC1 BP9 BD2 CP12 DP8',
 rescue:'SP19 SA8 SB4 AP10 BP8',
 link:'SA4 SB6 AP12 AC3 BP12 BD3 CP5 DP2'
}
export const rules=['first','fixed','all','enough']
export const orders=['forward','reverse','ferry']
export const prices=[0,1,2,3]
export const deadline=15
export function parseEdge(s){
 if(!/^[A-Z]{2}[1-9]\d*$/.test(s))throw Error('Bad leg')
 return [s[0],s[1],Number(s.slice(2))]
}
export function search(edges){
 const graph=edges.map(parseEdge)
 const pending=[['S',0]],steps=[]
 let route=null,time=null,work=0
 while(pending.length){
   const [path,elapsed]=pending.shift()
   for(const [u,v,length] of graph){
     if(u!==path.at(-1))continue
     work++
     if(path.includes(v))continue
     const next=path+v,minutes=elapsed+length
     if(v!=='P')pending.push([next,minutes])
     else if(time===null||minutes<time){route=next;time=minutes}
   }
   steps.push({expanded:path,work,open:pending.slice(),route,time})
 }
 return steps
}
// Evidence available at a boundary. The worker consumes this test only at
// its selected checkpoints. All other uses are retrospective annotations.
export function evidence(step,brief){
 const candidate=step.time!==null
 const direct=brief==='F'&&candidate&&step.time<=deadline
 const needed=!candidate||direct?[]:step.open
 const blocks=needed.filter(([,t])=>brief==='F'?t<=deadline:t<step.time)
 const sufficient=candidate?blocks.length===0:step.open.length===0
 return {needed,blocks,sufficient,answer:!candidate||(brief==='F'&&!direct)?'NONE':step.route}
}
export function inspect(steps,brief,rule,manual=0){
 const checked=new Set(),tests=[]
 for(const [i,s] of steps.entries()){
   const end=!s.open.length
   if(!end&&(s.time===null||(manual?i+1<manual:rule==='all'||(rule==='fixed'&&i<1))))continue
   const e=evidence(s,brief)
   const fresh=e.needed.map(pair=>pair[0]).filter(path=>!checked.has(path))
   for(const path of fresh)checked.add(path)
   tests.push([i+1,fresh])
   if(!manual&&rule==='enough'&&!e.sufficient)continue
   const legs=e.answer==='NONE'?0:e.answer.length-1
   return {rule,stop:i+1,answer:e.answer,certified:e.sufficient,tests,
     costs:[s.work,checked.size,legs,prices.map(b=>s.work+b*checked.size+legs)]}
 }
 throw Error('Exhaustion must permit stopping')
}
// Offline adjudication can see the optimum. No policy can consult it.
export function assess(map,brief,attempt){
 const {rule,stop,answer,certified,tests,costs}=attempt
 const duration=map.steps[stop-1].time
 const possible=map.best!==null&&(brief==='T'||map.best<=deadline)
 let correct=!possible
 if(answer!=='NONE'){
   const legs=map.edges.map(parseEdge)
   if(!/^S[A-Z]*P$/.test(answer)||new Set(answer).size!==answer.length)throw Error('Invalid journey')
   let minutes=0
   for(let i=1;i<answer.length;i++){
     const leg=legs.find(([u,v])=>u===answer[i-1]&&v===answer[i])
     if(!leg)throw Error('Missing leg')
     minutes+=leg[2]
   }
   if(minutes!==duration||costs[2]!==answer.length-1)throw Error('Validation error')
   correct=possible&&(brief==='F'?minutes<=deadline:minutes===map.best)
 }
 return {rule,stop,answer,verdict:!correct?'wrong':certified?'verified':'unproved',tests,costs}
}
export function jobFor(map,brief){
 const first=map.steps.findIndex(s=>s.route!==null)+1
 const sufficient=map.steps.findIndex(s=>evidence(s,brief).sufficient)+1
 const runs=rules.map(rule=>assess(map,brief,inspect(map.steps,brief,rule)))
 return {id:map.id+'-'+brief,first,sufficient,runs}
}
export function arranged(jobs,order){
 if(order==='reverse')return jobs.slice().reverse()
 if(order==='ferry')return ['F','T'].flatMap(t=>jobs.filter(j=>j.id.endsWith(t)))
 return jobs.slice()
}
export function schedule(jobs,order,b,rule){
 let elapsed=0
 const finish=arranged(jobs,order).map(j=>elapsed+=j.runs[rules.indexOf(rule)].costs[3][b])
 return {order,b,rule,finish}
}
export function ledger(jobs,queue,budget){
 const {order,b,rule,finish}=queue
 const count={verified:0,unproved:0,wrong:0,unfinished:0}
 const rows=arranged(jobs,order).map((job,i)=>{
   const run=job.runs[rules.indexOf(rule)],start=finish[i]-run.costs[3][b]
   const verdict=finish[i]<=budget?run.verdict:'unfinished'
   const spent=Math.max(0,Math.min(finish[i],budget)-start)
   count[verdict]++
   return {id:job.id,run,start,finish:finish[i],spent,verdict}
 })
 const spent=rows.reduce((v,x)=>v+x.spent,0)
 return {rows,count,spent,left:budget-spent}
}
