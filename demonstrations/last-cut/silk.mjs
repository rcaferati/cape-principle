// Physical stock is a sorted multiset of positive metre lengths.
// x measures the left margin of a delivered interval in one chosen strip.
export const range=n=>Array.from({length:n},(_,i)=>i)
export const total=xs=>xs.reduce((v,n)=>v+n,0)
export const sorted=xs=>xs.filter(n=>n>0).sort((a,b)=>a-b)
export const code=xs=>xs.join('+')
export function compare(a,b) {
  for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i]
  return a.length-b.length
}
export function extract(stock,i,x,d) {
  if(!Number.isInteger(i)||!Number.isInteger(x)||!Number.isInteger(d)||d<1||x<0||
     i<0||i>=stock.length||x+d>stock[i])throw Error('No such interval')
  const right=stock[i]-x-d
  return {stock:sorted([...stock.filter((n,j)=>i!==j),x,right]),cuts:Number(x>0)+Number(right>0)}
}
export function moves(stock,d) {
  return stock.flatMap((n,i)=>range(Math.max(0,n-d+1)).map(x=>({i,x,...extract(stock,i,x,d)})))
}
export function endings(stock,d) {
  const unique=new Map()
  for(const m of moves(stock,d))if(!unique.has(code(m.stock)))unique.set(code(m.stock),m)
  return [...unique.values()].sort((a,b)=>compare(a.stock,b.stock))
}
export const goals=N=>range(Math.floor(N/2)).map(i=>i+1)
// A plan for a pair must deliver the second banner as a whole remaining piece.
export function finishCost(stock,j) {
  let low=Infinity
  for (const m of moves(stock,j)) {
    if (m.stock.length===1&&m.stock[0]===total(stock)-j)low=Math.min(low,m.cuts)
  }
  return low
}
export function afterFirst(stock,b,menu=goals(total(stock)-b)) {
  const ends=endings(stock,b).map(m=>({stock:m.stock,menu:menu.filter(j=>Number.isFinite(finishCost(m.stock,j)))}))
  const union=menu.filter(j=>ends.some(e=>e.menu.includes(j)))
  return {stock,ends,union,joint:Math.max(0,...ends.map(e=>e.menu.length))}
}
export function atelier(L,b) {
  const first=moves([L],2).map(m=>afterFirst(m.stock,b))
  const full=new Set(first.flatMap(row=>row.union)).size
  return {L,b,first,coverage:[full,Math.max(...first.map(row=>row.union.length)),Math.max(...first.map(row=>row.joint))]}
}
export const agents=['Greedy','Heuristic','Bounded','Exhaustive']
export const testStocks=[[8],[1,7],[2,6],[3,5],[4,4]]
export function orders(n,k) {
  if(k===1)return [[n]]
  return range(n-k+1).flatMap(i=>orders(n-i-1,k-1).map(rest=>[i+1,...rest]))
}
// Exact first success from a fixed search order. A shorter allowance sees a prefix.
export function search(stock,order,agent) {
  if(!agents.includes(agent))throw Error('Unknown planner')
  let nodes=0
  function visit(s,at,left) {
    nodes++
    if(at===order.length)return true
    const eligible=[...new Set(s.filter(n=>n>=order[at]))]
    if(agent==='Heuristic')eligible.reverse()
    for(let j=0;j<eligible.length;j++) {
      const penalty=Number(j!==0)
      if(penalty>left)break
      const next=extract(s,s.indexOf(eligible[j]),0,order[at]).stock
      if(visit(next,at+1,left-penalty))return true
    }
    return false
  }
  const solved=visit(stock,0,agent==='Exhaustive'?Infinity:agent==='Bounded'?1:0)
  return [solved?nodes:null,nodes]
}
export function trial(stock,order) {
  return {stock,order,visits:agents.map(agent=>search(stock,order,agent))}
}
export const named=[4,2] // Symmetry then Contrast
export const minimum=xs=>xs.length?Math.min(...xs):Infinity
const finiteOrNull=x=>Number.isFinite(x)?x:null
export function routeCosts(s,t,p,cap) {
  const overnight=stock=>stock.length*t+stock.filter(n=>n>6).length*s
  return endings([12],2).map(first=>({
    stock:first.stock, paths:endings(first.stock,2).map(second=>{
      const early=first.cuts+second.cuts
      const start=early+overnight(first.stock)+overnight(second.stock)+Math.max(0,early-2)*p
      const costs=named.map(j=>{
        const n=finishCost(second.stock,j)
        return n<=cap?start+n:Infinity
      })
      return {stock:second.stock,costs}
    })
  }))
}
export function pricing(s,t,p,cap) {
  const branches=routeCosts(s,t,p,cap)
  const both=paths=>Math.max(...[0,1].map(g=>minimum(paths.map(z=>z.costs[g]))))
  const paths=branches.flatMap(a=>a.paths)
  const single=[0,1].map(g=>minimum(paths.map(z=>z.costs[g])))
  const known=Math.max(...single)
  const staged=minimum(branches.map(a=>both(a.paths)))
  const deferred=minimum(paths.map(z=>Math.max(...z.costs)))
  return {s,t,p,cap,single:single.map(finiteOrNull),thresholds:[known,staged,deferred].map(finiteOrNull)}
}
