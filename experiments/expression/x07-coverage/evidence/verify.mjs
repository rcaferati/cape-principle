import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// Assign each labeled target a price from the fixed price multiset. This
// construction never reads a prefix of a candidate catalog to determine cost.
const labels='ABCDEFGH'
function* assignments(cost=[],left=[2,2,2,2]) {
  if(cost.length===8) { yield cost; return }
  for(const [i,count] of left.entries()) if(count) {
    left[i]--
    yield* assignments(cost.concat(i+1),left)
    left[i]++
  }
}
function byPrice(cost,limit=4) {
  let out=''
  for(let page=1;page<=limit;page++) for(let i=0;i<8;i++)
    if(cost[i]===page) out+=labels[i]
  return out
}

function ticks(cost,b,w) {
  if(typeof w==='string') return cost[labels.indexOf(w)]<=b ? 400 : 0
  let a=0,z=0
  for(let i=0;i<4;i++) {
    if(cost[i]<=b) a++
    if(cost[i+4]<=b) z++
  }
  return 100*z+(a-z)*w
}
const choose=(n,k)=>{
  if(k<0 || k>n) return 0
  let result=1
  for(let j=1;j<=k;j++) result=result*(n-j+1)/j
  return result
}

export function verify(model,data=model.sweep()) {
  const fixed=[1,1,2,2,3,3,4,4]
  const jobs=[...Array(101).keys(),...labels]
  const placements=[...assignments()]
  assert.equal(placements.length,2520)
  assert.equal(data.original,labels)
  assert.deepEqual(data.layouts,placements.map(c=>byPrice(c)).sort(),'layout inventory')
  assert.deepEqual(model.layouts,data.layouts)
  for(const job of jobs) for(let i=0;i<8;i++) {
    const single=Array(8).fill(2)
    single[i]=1
    assert.equal(model.weight(labels[i],job),ticks(single,1,job),'workload weight')
  }
  let trials=0,settings=0
  assert.equal(data.overlap.length,5)
  for(let b=0;b<=4;b++) {
    const k=2*b
    const hist=Array.from({length:9},(_,j)=>
      2520*choose(k,j)*choose(8-k,k-j)/choose(8,k))
    assert.deepEqual(data.overlap[b],hist,'analytical intersection counts')
    const counts=jobs.map(()=>new Uint16Array(401))
    for(const cost of placements) {
      const layout=byPrice(cost)
      assert.deepEqual(model.prices(layout),cost,'shortest read prices')
      const sets={both:'',first:'',second:'',neither:''}
      for(let i=0;i<8;i++) {
        const key=['neither','second','first','both'][2*Number(fixed[i]<=b)+Number(cost[i]<=b)]
        sets[key]+=labels[i]
      }
      const observed=model.compare(layout,b)
      assert.deepEqual(observed,{first:byPrice(fixed,b),second:byPrice(cost,b),sets},'reachable identities')
      for(const [j,w] of jobs.entries()) {
        const expected=ticks(cost,b,w)
        assert.equal(model.score(observed.second,w),expected,'score by target identity')
        counts[j][expected]++
        trials++
      }
    }
    for(const [j,w] of jobs.entries()) {
      const baseline=ticks(fixed,b,w)
      const h=counts[j]
      const sum=(n,c)=>n+c
      const row={b,w,baseline,min:h.findIndex(c=>c>0),max:h.findLastIndex(c=>c>0),
        ahead:h.slice(baseline+1).reduce(sum,0),tied:h[baseline],behind:h.slice(0,baseline).reduce(sum,0)}
      assert.deepEqual(data.rows[settings++],row,'workload summary')
    }
  }
  assert.equal(data.rows.length,settings)
  return {layouts:placements.length,settings,trials}
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) console.log(verify((await import('./model.js')).default))
