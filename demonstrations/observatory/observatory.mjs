// All allocations below are additional to the required four-field sweep.
// A worker gets an entire information set, never the evaluator's private sky.
export const reports = ['none','count','ids','exact','history']
export const workers = ['cycle','finish','greedy','lookahead','optimal']
export const arms = ['A','B','C','D']
export const fields = [0,1,2,3]
export const zeros = () => [0,0,0,0]
const sum = a => a.reduce((s,v) => s+v,0)
export function skies(family) {
  const out = []
  function perm(prefix,rest) {
    if (!rest.length) out.push(prefix)
    for (const v of new Set(rest)) {
      const next=rest.slice()
      next.splice(next.indexOf(v),1)
      perm([...prefix,v],next)
    }
  }
  perm([],family==='paired'?[1,1,3,3]:[1,3,5,7])
  return out
}

export function signal(sky,report) {
  switch(report) {
    case 'none': return '-'
    case 'count': return String(sky.filter(t=>t===1).length)
    case 'ids': return sky.map(t=>Number(t===1)).join('')
    case 'exact': return sky.map(t=>t-1).join(',')
    case 'history': return JSON.stringify(sky.map((t,i)=>[i,1,t===1,t-1]))
    default: throw Error('Unknown report')
  }
}
export function split(group,key) {
  const bins=new Map()
  for (const s of group) {
    const tag=key(s)
    if (!bins.has(tag)) bins.set(tag,[])
    bins.get(tag).push(s)
  }
  return [...bins.values()]
}
export function resources(arm,report,k,fee=0) {
  if (!arms.includes(arm) || !reports.includes(report) || !Number.isInteger(k) || k<0 ||
      !Number.isInteger(fee) || fee<0) throw Error('Invalid setting')
  const early = (arm==='B'||arm==='D') && report!=='none'
  const cost = early ? fee : 0
  if (cost>k) throw Error('Report costs more than available')
  return {cost,slots:k-cost,early,view:arm==='D'?report:'none'}
}
export function allocations(k) {
  const vectors=[]
  for(let a=k;a>=0;a--) for(let b=k-a;b>=0;b--) for(let c=k-a-b;c>=0;c--)
    vectors.push([a,b,c,k-a-b-c])
  return vectors
}
export function mark(sky,x) {
  let score=0,waste=0,partial=0
  for(const i of fields) {
    const n=1+x[i]
    if (n>=sky[i]) {score++;waste+=n-sky[i]}
    else partial+=n
  }
  return {score,waste,partial}
}
export function summarize(group,x) {
  const hist=[0,0,0,0,0]
  let sum=0,waste=0
  for (const sky of group) {
    const m=mark(sky,x)
    hist[m.score]++
    sum+=m.score
    waste+=m.waste
  }
  return {sum,waste,hist}
}
export function best(group,k) {
  // Descending lexicographic generation supplies the final tie break.
  let winner
  for (const x of allocations(k)) {
    const s=summarize(group,x)
    if (!winner||s.sum>winner.sum||(s.sum===winner.sum&&s.waste<winner.waste))
      winner={x,...s}
  }
  return winner
}
export function plan(group,k,agent) {
  if (!group.length||!workers.includes(agent)) throw Error('Invalid decision')
  if (agent==='optimal') {
    const {x}=best(group,k)
    return {x,order:x.flatMap((n,i)=>Array(n).fill(i))}
  }
  const x=zeros(),order=[]
  const gain=(i,d)=>group.filter(s=>s[i]>x[i]+1 && s[i]<=x[i]+1+d).length
  let next=0
  while(order.length<k) {
    const left=k-order.length
    const active=fields.filter(i=>group.some(s=>s[i]>1+x[i]))
    let chosen=active[0]??0,steps=1
    if (active.length && agent==='cycle') chosen=active.find(i=>i>=next)??active[0]
    if (active.length && agent==='greedy') {
      let high=0
      for(let d=1;d<=left;d++) for (const i of active) {
        const n=gain(i,d)
        if(n*steps>high*d) {high=n;steps=d;chosen=i}
      }
    }
    if (active.length && agent==='lookahead') {
      let high=-1
      for (const i of active) {
        let value=gain(i,1)
        if(left>=2) {
          x[i]++
          value+=Math.max(...fields.map(j=>gain(j,1)))
          x[i]--
        }
        if(value>high || (value===high && x[i]<x[chosen])) {chosen=i;high=value}
      }
    }
    x[chosen]+=steps
    for(let j=0;j<steps;j++) order.push(chosen)
    next=(chosen+1)%4
  }
  return {x,order}
}

// Analysis may stop on different branches at different times. No hindsight.
// At each node sums are over the same conditional group, so need no rounding.
export function diagnose(group,k,cap,forced=false,seen=[]) {
  if (forced && cap>k) return null
  const stop=()=> {
    const {sum,x}=best(group,k)
    return {sum,scans:0,x}
  }
  if(k===0||cap===0) return stop()
  const i=fields.find(j=>!seen.includes(j)&&group.every(s=>s[j]>1))
  const children=split(group,s=>s[i]).map(bin=>({
    need:bin[0][i]-1,n:bin.length,...diagnose(bin,k-1,cap-1,forced,[...seen,i])
  }))
  const scan={sum:sum(children.map(c=>c.sum)),scans:group.length+sum(children.map(c=>c.scans)),i,children}
  if(forced) return scan
  const now=stop()
  return scan.sum>now.sum ? scan : now
}
