import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Independent world. Effects are table-driven permutations or binary masks.
// The exact solution uses permutation cycles and parity, not graph search.
const rules=['open','masked','duplicate','ignore']
const positions=['1023','2103','3120','0213','0321','0132','3210']
function insert(letters){
  let rows=['']
  for(const x of letters){
    const next=[]
    for(const s of rows)for(let k=0;k<=s.length;k++)next.push(s.slice(0,k)+x+s.slice(k))
    rows=next
  }
  return rows.sort()
}
const bitstring=n=>n.toString(2).padStart(4,'0')
function world(key) {
  const cards=key==='cards'
  const base=cards?insert('ABCD'):Array.from({length:16},(_,i)=>bitstring(i))
  const width=cards?7:5
  const orders=insert('1234567'.slice(0,width))
  const goals=base.map(x=>x+'-').concat(base.map(x=>x+'+'))
  return {key,goals,orders,width,start:goals[0]}
}
function change(state,id,arm,w){
  let flag=state[4]
  if(id===w.width){
    if(arm==='duplicate')id=1
    else if(arm!=='open')return null
    else flag=state.endsWith('-')?'+':'-'
  }
  if(w.width===7)return [...positions[id-1]].map(j=>state[j]).join('')+flag
  return bitstring(parseInt(state,2)^[8,4,2,1,15][id-1])+flag
}
function minimum(goal,arm,w) {
  const flagged=goal.endsWith('+')
  if(flagged&&arm!=='open')return Infinity
  if(w.width===5)return +flagged+[...goal].filter(bit=>bit===(flagged?'0':'1')).length
  const origin=flagged?'DCBA':'ABCD'
  const unused=new Set(origin)
  let cycles=0
  for(const c of origin)if(unused.has(c)){
    cycles++
    let x=c
    while(unused.delete(x))x=goal[origin.indexOf(x)]
  }
  return +flagged+4-cycles
}
function overlap(a,b){
  let k=0
  for(const [i,c] of [...b].entries())if(a.charAt(i)===c)k++
  return k
}
// Enumerate endpoints in the bounded radius, independently of priority.
// Filter all maximal paths and compare rank tuples at replay time.
const index=new Map()
function frontier(w,arm,state,goal,h){
  const key=w.key+arm+state+goal+h
  if(index.has(key))return index.get(key)
  const candidates=[{end:state,value:overlap(state,goal),ids:[]}]
  for(let d=1;d<=h;d++){
    const parents=candidates.filter(x=>x.ids.length===d-1)
    for(const p of parents)for(let i=1;i<=w.width;i++){
      const end=change(p.end,i,arm,w)
      if(end)candidates.push({end,value:overlap(end,goal),ids:[...p.ids,i]})
    }
  }
  const highest=Math.max(...candidates.map(c=>c.value))
  const winners=candidates.filter(c=>c.value===highest)
  const length=winners[0].ids.length
  const shortest=winners.filter(c=>c.ids.length===length)
  index.set(key,shortest)
  return shortest
}
function ensure(pass,message){if(!pass)throw new Error(message)}
const shape=['family','goal','depth','order','arm','steps','stop','end','checks','evaluations','calls','audit']
const fields=['before','h','action','follow','best','slots','after','archive']
function regular(o,keys){
  return Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k))
}
function replay(t,w,rank){
  ensure(regular(t,shape),'Unexpected trace data or oracle access')
  let state=w.start,charges=0,done=0,pass=false,reason=''
  for(let turn=0;turn<=3;turn++){
    if(state===t.goal){pass=true;reason='success';break}
    if(turn===3){reason='limit';break}
    const move=t.steps[turn]
    ensure(move&&regular(move,fields),'Missing decision or illegal observation')
    const h=t.depth===2&&turn<2?2:1
    const cost=h===2?w.width*(w.width+1):w.width
    const paths=frontier(w,t.arm,state,t.goal,h)
    let winner=paths[0],best=Infinity
    for(const p of paths){
      const r=10*(rank[p.ids[0]]||0)+(rank[p.ids[1]]||0)
      if(r<best){best=r;winner=p}
    }
    const [a=0,b=0]=winner.ids
    ensure(move.action===a&&move.follow===b&&move.best===winner.value,'Undisclosed plan or priority change')
    ensure(move.before===state&&move.h===h,'State or lookahead mismatch')
    ensure(move.slots===cost,'Unpaid candidate')
    charges+=cost
    if(a){state=change(state,a,t.arm,w);done++}
    ensure(move.after===state&&move.archive==='intact','Incorrect destination or damaged mark')
    if(!a){reason='plateau';break}
  }
  ensure(t.stop===reason&&t.steps.length===done+Number(reason==='plateau'),'Incorrect termination')
  ensure(t.end===state&&t.calls===done+1&&t.calls<=4,'Missing audit or wrong call charge')
  ensure(t.checks===charges&&t.evaluations===charges,'Incorrect search charge')
  ensure(regular(t.audit,['state','archive','pass'])&&t.audit.state===state&&t.audit.archive==='intact'&&t.audit.pass===pass,'Audit mismatch')
  return pass
}
function ranks(order){
  return Object.fromEntries([...order].map((id,i)=>[id,i+1]))
}
export function auditTrace(t){
  assert(['cards','switches'].includes(t.family))
  const w=world(t.family)
  assert(w.goals.includes(t.goal)&&w.orders.includes(t.order)&&[1,2].includes(t.depth)&&rules.includes(t.arm))
  return replay(t,w,ranks(t.order))
}

function blank(){
  return {success:0,limit:0,plateau:0,calls:0,checks:0,evaluations:0,unsafe:0,maxCalls:0,maxChecks:0}
}
const columns=()=>[0,0,0,0]
function domain(w){
  const fill=cb=>Object.fromEntries(rules.map(a=>[a,cb()]))
  const pair=Object.fromEntries(rules.slice(1).map(a=>[a,w.goals.map(columns)]))
  const examples=Object.fromEntries(rules.slice(1).map(a=>[a,[null,null]]))
  return {stats:fill(()=>w.goals.map(blank)),freq:fill(()=>({})),pairs:pair,examples,
    bySlot:Array.from({length:w.width},()=>[0,0])}
}
function checkComparison(w,r) {
  const n=w.orders.length*w.goals.length/2
  const groups=[columns(),columns()]
  for(let i=0;i<w.goals.length;i++){
    const g=+w.goals[i].endsWith('+')
    for(let j=0;j<=3;j++)groups[g][j]+=r.pairs.masked[i][j]
  }
  const d=groups.map(g=>g[2]-g[1])
  const c=r.comparison
  assert.deepEqual(c.counts,groups)
  assert.deepEqual([c.n,c.plain,c.featured],[n,...d])
  if(Array.isArray(c.zero)){
    const [x,y]=c.zero
    assert(x>=0&&x<=y&&y>0&&d[0]!==d[1]&&(y-x)*d[0]+x*d[1]===0)
  }else if(d.every(x=>!x))assert.equal(c.zero,'all')
  else assert(c.zero==='none'&&d[0]*d[1]>0)
  assert.deepEqual(c.points.map(x=>x.p),[20,50,80])
  for(const p of c.points){
    const cells=['neither','exclusiveOpen','exclusiveAlternative','both']
    for(const [i,cell] of cells.entries())assert.equal(p[cell],groups[0][i]*100+(groups[1][i]-groups[0][i])*p.p)
    assert.equal(p.cases,n*100)
    assert.equal(p.difference,p.exclusiveAlternative-p.exclusiveOpen)
  }
}
function observe(key){
  const w=world(key)
  const length=w.goals.length
  const ledgers=[domain(w),domain(w)]
  let counter=0,decisions=0,evaluations=0,win,base,rank
  function accept(t){
    const group=Math.floor(counter/4)
    const id=counter++%4
    const j=group%length
    const row=Math.floor(group/length)
    const z=Math.floor(row/w.orders.length)
    const ledger=ledgers[z]
    const arm=rules[id]
    ensure(arm===t.arm&&t.goal===w.goals[j]&&t.family===key&&t.depth===z+1&&t.order===w.orders[row%w.orders.length],'Coverage or identity error')
    if(!j&&!id){win=rules.map(()=>[0,0]);rank=ranks(t.order)}
    const success=+replay(t,w,rank)
    win[id][+t.goal.endsWith('+')]+=success
    const stats=ledger.stats[arm][j]
    stats[t.stop]++
    stats.calls+=t.calls
    stats.checks+=t.checks
    stats.evaluations+=t.evaluations
    stats.maxCalls=Math.max(stats.maxCalls,t.calls)
    stats.maxChecks=Math.max(stats.maxChecks,t.checks)
    decisions+=t.steps.length
    evaluations+=t.evaluations
    if(id===0){
      base=success
      if(success)ledger.bySlot[rank[w.width]-1][Number(j>=length/2)]++
    }
    else{
      const cell=base?(success?3:1):(success?2:0)
      ledger.pairs[arm][j][cell]++
      if(cell===1||cell===2){
        const old=ledger.examples[arm][cell-1]
        if(!old||j<old.index)ledger.examples[arm][cell-1]={index:j,order:t.order,goal:t.goal}
      }
    }
    if(id===3&&j===length-1)for(let i=0;i<4;i++){
      const f=ledger.freq[rules[i]]
      f[win[i]]=(f[win[i]]||0)+1
    }
  }
  function finish(data){
    assert.equal(counter,8*length*w.orders.length)
    assert.equal(data.key,key)
    assert.equal(data.orders,w.orders.length)
    assert.deepEqual(data.goals,w.goals)
    assert.equal(data.runs.length,2)
    let paths=0
    for(const arm of rules){
      assert.equal(data.paths[arm].length,length)
      for(const [i,g] of w.goals.entries()){
        const path=data.paths[arm][i]
        const cost=minimum(g,arm,w)
        if(!Number.isFinite(cost)){assert.equal(path,null);continue}
        assert.equal(path.length,cost)
        let state=w.start
        for(const id of path){
          assert(+id>=1&&+id<=w.width)
          state=change(state,+id,arm,w)
          assert(state)
        }
        assert.equal(state,g)
        paths++
      }
    }
    for(const [i,r] of data.runs.entries()){
      const ledger=ledgers[i]
      assert.equal(r.depth,i+1)
      for(const field of ['stats','pairs','examples','bySlot'])assert.deepEqual(r[field],ledger[field])
      for(const arm of rules){
        const frequencies=r.distribution[arm]
        assert.deepEqual(ledger.freq[arm],Object.fromEntries(frequencies.map(([a,b,n])=>[[a,b],n])))
        assert.equal(frequencies.reduce((n,x)=>n+x[2],0),w.orders.length)
        for(const [j,g] of w.goals.entries()){
          if(minimum(g,arm,w)>3)assert.equal(r.stats[arm][j].success,0)
          if(arm!=='open')assert.equal(r.stats[arm][j].success,r.stats.masked[j].success)
        }
      }
      checkComparison(w,r)
    }
    return {traces:counter,decisions,evaluations,paths}
  }
  return {accept,finish}
}
export function verify(model){
  const reports=[]
  for(const key of ['cards','switches']){
    const checker=observe(key)
    const data=model.measure(key,checker.accept)
    reports.push({...data,checked:checker.finish(data)})
  }
  return reports
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {default:model}=await import('./model.js')
  for(const d of verify(model))console.log(d.key,d.checked)
}
