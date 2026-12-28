import assert from 'node:assert/strict'

const pop=n=>n.toString(2).split('1').length-1
const union=(indices,masks)=>indices.reduce((n,i)=>n|masks[i],0)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const winners=(items,rank)=>{
  const scores=items.map(rank)
  const high=Math.max(...scores)
  return items.filter((_,i)=>scores[i]===high)
}
function* subsets(size,left,prefix=[],start=0){
  if(!left){yield prefix;return}
  for(let i=start;i<=size-left;i++)yield*subsets(size,left-1,[...prefix,i],i+1)
}

export function analyze(probes,actions,masks,fresh,succeeded){
  const n=probes.length,budget=n===6?2:3
  assert.equal(masks.reduce((a,b)=>a|b),2**20-1)
  const sets=Array.from(subsets(n,budget),p=>{
    const mask=union(p,masks)
    return {p,mask,count:pop(mask)}
  })
  const histogram={}
  for(const {count} of sets)histogram[count]=(histogram[count]??0)+1
  const min=Math.min(...sets.map(s=>s.count)),best=Math.max(...sets.map(s=>s.count))
  const optima=sets.filter(s=>s.count===best).map(s=>s.p)

  // A rule selects independently of the true score unless explicitly using
  // exact fault information. Resolve ties uniformly among its best sets.
  function mean(items){
    return Object.fromEntries(['score','attain','complete'].map(field=>
      [field,sum(items.map(item=>item[field]))/items.length]))
  }
  const outcome=count=>({score:count,attain:Number(count===best),complete:Number(count===20)})
  const select=rank=>mean(winners(sets,s=>rank(s.p,s.count)).map(s=>outcome(s.count)))
  function greedy(remaining,used=0,seen=0){
    if(used===budget)return outcome(pop(seen))
    const next=winners(remaining,i=>pop(masks[i]&~seen))
    return mean(next.map(i=>greedy(remaining.filter(j=>j!==i),used+1,seen|masks[i])))
  }
  const strategies={
    random:select(()=>0),
    individual:select(p=>sum(p.map(i=>pop(masks[i])))),
    greedy:greedy(masks.map((_,i)=>i)),
    publish:select(p=>pop(union(p,actions))),
    contrast:select(p=>pop(union(p,actions)&~p.reduce((all,i)=>all&actions[i],31))),
    diversity:select(p=>sum([0,1,2,3,4].map(w=>new Set(p.map(i=>probes[i].modes[w])).size))),
    static:select(p=>pop(union(p,fresh))),
    successOnly:select(p=>pop(union(p,succeeded))),
    optimal:select((_,count)=>count)
  }
  return {probes,actions,masks,sets,best,min,optima,histogram,strategies}
}
