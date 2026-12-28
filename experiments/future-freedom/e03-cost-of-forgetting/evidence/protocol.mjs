import assert from 'node:assert/strict'

const alphabet='12345678'
const tasks=['arrive','withdraw','audit'],channels=['max','log','index']

// The builder runs before the future question is known. The display trace,
// insertion costs and enumeration position are private to the experiment.
export function build(order){
  let leader='',screen='',writes=0
  const rank=[]
  for(const value of order){
    if(value>leader)leader=value
    screen+=leader
    let j=rank.length
    while(j&&rank[j-1]<value){
      rank[j]=rank[j-1]
      writes++
      j--
    }
    rank[j]=value
    writes++
  }
  return [order,screen,rank.join(''),writes]
}
function* prefixes(n,path=''){
  if(!n){yield build(path); return}
  for(const x of alphabet)if(!path.includes(x))yield* prefixes(n-1,path+x)
}
const answer4=m=>m>'4'?m:'4'
function replies([order,,rank]){return [answer4(rank[0]),rank[1],order]}

// Compile a partition of all legal histories. A cell holds one common
// reply per task, or null for disagreement. A trie only exposes the next
// partition after the controller has paid for that digit.
function add(node,answers){
  if(!node.reply)node.reply=answers.slice()
  else answers.forEach((x,j)=>{if(node.reply[j]!==x)node.reply[j]=null})
}
const branch=(parent,key)=>parent[key]??=(Object.create(null))
function compile(rows){
  const roots=Object.create(null)
  for(const row of rows){
    const [order,,rank]=row, answers=replies(row)
    const root=branch(roots,rank[0])
    add(root,answers)
    let cursor=root
    for(let j=order.length-1;j>=0;j--){
      cursor=branch(cursor,order[j])
      add(cursor,answers)
    }
    add(branch(branch(root,'second'),rank[1]),answers)
    add(branch(branch(root,'all'),rank),answers)
  }
  // Every chronology remains ambiguous even after inspecting every rank.
  for(const root of Object.values(roots))
    for(const state of Object.values(root.all))assert.equal(state.reply[2],null)
  return roots
}
function firstLogReply(root,task,readNext){
  let state=root,depth=0
  while(state.reply[task]===null){
    state=state[readNext()]
    depth++
  }
  return [state.reply[task],depth]
}
function certificate(row,roots){
  const [order,,rank]=row
  const root=roots[rank[0]], truth=replies(row)
  const costs=[]
  for(let j=0;j<3;j++){
    let pos=order.length
    const [answer,d]=firstLogReply(root,j,()=>order[--pos])
    assert.equal(answer,truth[j])
    const free=root.reply[j]!==null
    if(free)assert.equal(root.reply[j],truth[j])
    let index=free?0:Infinity
    if(!free&&j===1){
      assert.equal(root.second[rank[1]].reply[j],truth[j])
      index=1
    }
    costs.push([free?0:Infinity,d,index])
  }
  row.push(costs[1][1],costs[2][1])
  return costs
}
function checkDisplay([order,screen],controls){
  const expected=Array.from(order,(_,j)=>Math.max(...order.slice(0,j+1))).join('')
  for(const [k,trace] of [screen,'','0'+screen].entries()){
    if(trace.at(-1)===expected.at(-1))controls[k][0]++
    if(trace===expected)controls[k][1]++
  }
}
function sweep(n,rows,views,guesses,controls){
  const roots=compile(rows)
  const costs=rows.map(row=>certificate(row,roots))
  const trials=tasks.map(task=>[n,task,0,0,0])
  rows.forEach((row,i)=>{
    checkDisplay(row,controls)
    const leader=row[1].at(-1)
    const candidate=[answer4(leader),String(+leader-1),alphabet.slice(0,n-1)+leader]
    replies(row).forEach((truth,j)=>{
      const guaranteed=costs[i][j][0]===0
      const hit=candidate[j]===truth
      if(guaranteed)assert(hit)
      trials[j][guaranteed?2:hit?3:4]++
    })
  })
  guesses.push(...trials)
  for(let b=0;b<=6;b++)for(const [j,task] of tasks.entries())
  for(const [k,channel] of channels.entries()){
    let delivered=0,lost=0,priced=0,spent=0,bulkDelivered=0,bulkSpent=0
    for(const cost of costs){
      const d=cost[j][k]
      if(d===Infinity){lost++;continue}
      if(d<=b)delivered++
      else priced++
      // A deterministic first-stop policy with a budget reads the same
      // path until certified or out of reads. Paid partial work counts.
      spent+=Math.min(d,b)
      const full=channel==='log'&&d>0?n:d
      if(full<=b){bulkDelivered++;bulkSpent+=full}
    }
    views.push([n,b,task,channel,delivered,lost,priced,spent,bulkDelivered,bulkSpent])
  }
}
export function replay(){
  const [a,b]=['52','53'].map(build)
  assert.equal(a[1],b[1])
  assert.notEqual(replies(a)[1],replies(b)[1])
  const rows=[],views=[],guesses=[],controls=[[0,0],[0,0],[0,0]]
  for(let n=2;n<=6;n++){
    const group=Array.from(prefixes(n))
    sweep(n,group,views,guesses,controls)
    rows.push(...group)
  }
  return {rows,views,guesses,controls}
}
