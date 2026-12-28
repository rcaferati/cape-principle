import assert from 'node:assert/strict'

export const cycles={latest:[1,1,1,1],mostly:[1,1,1,2],varied:[1,2,3,4]}
export const sizes=[4,16,64], orders=['rising','falling','stride']
export const modes=['static','steady','periodic','flush']
export const prices=[1,4,16,64]
export const charge=([records,cmp,read,write],p)=>records+cmp+p*read+write

// Maintain a descending vector. Each occupied or blank slot examined counts.
function insert(board,value,meter){
  for(let j=0;j<board.length;j++){
    meter[1]++
    if(value>board[j]){
      for(let k=board.length-1;k>j;k--) board[k]=board[k-1]
      board[j]=value
      break
    }
  }
}
function select(ledger,width,persist){
  const board=Array(width).fill(0),ops=[0,0,0,0]
  for(const value of ledger){
    ops[0]++
    insert(board,value,ops)
  }
  if(persist) ops[3]+=board.length
  return {board,ops}
}
function maintain(store,value){
  const ops=[0,0,0,0]
  const board=store.map(x=>{ops[2]++;return x})
  insert(board,value,ops)
  board.forEach((x,k)=>{
    if(store[k]!==x){ store[k]=x; ops[3]++ }
  })
  return ops
}
export function lookup(store,rank,access){
  if(access==='slot')return {answer:store[rank-1],cost:[0,0,1,0]}
  const fetched=store.slice()
  return {answer:fetched[rank-1],cost:[0,0,fetched.length,0]}
}
export function logFor(n,order){
  const length=n+8
  const values=Array.from({length},(_,i)=>order==='rising'?i+1:order==='falling'?length-i:1+((5*i+2)%length))
  assert.equal(new Set(values).size,length)
  const steps=[],ledger=values.slice(0,n)
  let stores
  for(let t=0;t<=8;t++){
    if(t) ledger.push(values[n+t-1])
    const top=ledger.toSorted((a,b)=>b-a).slice(0,4)
    const fresh=[1,4].map(width=>select(ledger,width,true))
    const update=t?stores.map(s=>maintain(s,ledger.at(-1))):null
    if(!t) stores=fresh.map(b=>b.board.slice())
    for(const [j,s] of stores.entries()){
      assert.deepEqual(s,fresh[j].board)
      assert.deepEqual(s,top.slice(0,s.length))
    }
    const ranks=[1,2,3,4]
    const scans=ranks.map(rank=>select(ledger,rank,false))
    const answers=[scans.map(s=>s.board.at(-1)),
      ranks.map(r=>r===1?lookup(stores[0],r,'slot').answer:select(ledger,r,false).board.at(-1)),
      ...['slot','block'].map(a=>ranks.map(r=>lookup(stores[1],r,a).answer))]
    steps.push({top,scan:scans.map(s=>s.ops),build:fresh.map(s=>s.ops),update,answers})
  }
  return {n,order,values,steps}
}
export function controls(logs){
  const counts=[[0,0],[0,0],[0,0]]
  for(const {steps} of logs)for(const {top,answers} of steps){
    const output=answers[2]
    const traces=[output,[],[0,...output]]
    traces.forEach((trace,i)=>{
      if(trace.at(-1)===top.at(-1))counts[i][0]++
      if(trace.length===top.length&&trace.every((x,j)=>x===top[j])) counts[i][1]++
    })
  }
  return counts
}
export function crossing(base,curve){
  const first=curve.findIndex((x,i)=>x<base[i])
  const lastNonwin=curve.findLastIndex((x,i)=>x>=base[i])
  return [first<0?null:first,lastNonwin===curve.length-1?null:lastNonwin+1]
}
// With no cross-query cache, each q adds one request per original batch.
// Reuse the measured operation vectors, never their price or a free answer.
export function sweep(log,mode,timing,mix,access,p){
  const dynamic=mode!=='static', appends=dynamic?8:0
  const strata=[0,1].map(j=>charge(log.steps[0].build[j],p))
  for(let t=1;t<=appends;t++){
    const reset=mode==='flush'||(mode==='periodic'&&t%4===0)
    const meters=log.steps[t][reset?'build':'update']
    for(let j=0;j<2;j++) strata[j]+=charge(meters[j],p)
  }
  const curves=[[appends],[appends+strata[0]],[appends+strata[1]]]
  for(let i=0;i<32;i++){
    const next=curves.map(c=>c.at(-1))
    for(let b=0;b<(dynamic?8:1);b++){
      const rank=cycles[mix][(b+i)%4]
      const t=!dynamic?0:timing==='even'?b+1:timing==='early'?1:8
      const step=log.steps[t], scan=charge(step.scan[rank-1],p)
      next[0]+=scan
      next[1]+=rank===1?charge(lookup(step.top.slice(0,1),1,'slot').cost,p):scan
      next[2]+=charge(lookup(step.top,rank,access).cost,p)
    }
    curves.forEach((c,j)=>c.push(next[j]))
  }
  return [...curves,crossing(curves[0],curves[1]),crossing(curves[0],curves[2])]
}
export function* grid(logs){
  for(const [i,log] of logs.entries())for(const mode of modes)
  for(const t of mode==='static'?['even']:['even','early','late'])
  for(const mix of Object.keys(cycles))for(const a of ['slot','block'])for(const p of prices)
    yield [i,mode,t,mix,a,p,...sweep(log,mode,t,mix,a,p)]
}
