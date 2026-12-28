import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Independent oracle. Walk individual edits, reviews, copies and reopens.
// A ternary digit per design means unseen, inspected or archived.
const memo=new Map()
function minima(n,edit,save) {
  const key=[n,edit,save].join()
  if(memo.has(key))return memo.get(key)
  const slots=Array.from({length:n},(_,i)=>3**i)
  const best=Array(n).fill(Infinity)
  const price=new Float64Array(n*3**n).fill(Infinity)
  const queue=[]
  function relax(ledger,pos,cost){
    const i=n*ledger+pos
    if(price[i]<=cost)return
    price[i]=cost
    ;(queue[cost]??=[]).push(i)
  }
  const neighbours=slots.map((_,i)=>slots.flatMap((_,j)=>[1,2,4].includes(i^j)?[j]:[]))
  // Grow a wave from the current working design, with an extra source at
  // time one for each saved copy. Editing one edge costs 'edit' ticks.
  const radii=new Map()
  function times(pos,copies){
    const id=pos+':'+copies.join('.')
    if(radii.has(id))return radii.get(id)
    const t=Array(n).fill(Infinity)
    for(const c of copies)t[c]=1
    t[pos]=0
    for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(const d of neighbours[j])
      t[d]=Math.min(t[d],t[j]+edit)
    radii.set(id,t)
    return t
  }
  relax(0,0,0)
  for(let cost=0;cost<queue.length;cost++)for(const i of queue[cost]??[]){
    if(cost!==price[i])continue
    const ledger=Math.floor(i/n),pos=i%n
    const seen=[],saved=[]
    for(let j=0;j<n;j++){
      const digit=Math.floor(ledger/slots[j])%3
      if(digit)seen.push(j)
      if(digit===2)saved.push(j)
    }
    const k=seen.length
    if(k){
      const reach=times(pos,saved)
      let ready=cost+2
      for(const goal of seen)ready=Math.max(ready,cost+reach[goal]+2)
      best[k-1]=Math.min(best[k-1],ready)
    }
    for(const j of neighbours[pos])relax(ledger,j,cost+edit)
    for(const j of saved)relax(ledger,j,cost+1)
    if(!seen.includes(pos))relax(ledger+slots[pos],pos,cost+1+Number(k>0))
    else if(save&&!saved.includes(pos))relax(ledger+slots[pos],pos,cost+save)
  }
  memo.set(key,best)
  return best
}

function specimen(i){
  return [i%2?'art first':'title first',Math.floor(i/2)%2?'large':'small',i>=4?'violet':'rust']
}

export function verify(n,e,s,u,table){
  let deliveries=0
  assert.deepEqual(Object.keys(table),['canvas','drafts','parts'])
  for(const [name,plans] of Object.entries(table)){
    const edit=name==='parts'?1:e,save=name==='drafts'?s:0,setup=name==='parts'?u:0
    const expected=minima(n,edit,save)
    assert.equal(plans.length,n)
    for(const [index,p] of plans.entries()){
      assert.equal(p.k,index+1)
      assert.equal(p.total,expected[index]+setup)
      assert.equal(p.setup,setup)
      let pos=0,cost=setup
      const seen=new Set(),copies=new Set(),identities=new Set()
      function route(r) {
        assert.equal(r.from,pos)
        assert(Number.isInteger(r.to)&&r.to>=0&&r.to<n)
        if(r.open!==null)assert(copies.has(r.open))
        const start=specimen(r.open??pos),end=specimen(r.to)
        let fee=0
        for(let j=0;j<3;j++)if(start[j]!==end[j])fee+=edit
        assert.equal(r.edit,fee)
        assert.equal(r.cost,fee+Number(r.open!==null))
        return r.cost
      }
      for(const step of p.steps){
        cost+=route(step)
        pos=step.to
        const identity=specimen(pos).slice(0,n===4?2:3).join('/')
        assert(!identities.has(identity))
        assert.equal(step.inspect,1)
        assert.equal(step.compare,Number(seen.size>0))
        assert(step.save===0||step.save===save)
        cost+=step.inspect+step.compare+step.save
        if(step.save)copies.add(pos)
        seen.add(pos)
        identities.add(identity)
        assert.equal(cost,step.paid)
      }
      assert.equal(cost,p.prefix)
      assert.equal(identities.size,p.k)
      assert.equal(p.deliveries.length,p.k)
      let worst=0
      for(const r of p.deliveries){
        assert(seen.delete(r.to))
        worst=Math.max(worst,route(r)+2)
        deliveries++
      }
      assert.equal(worst,p.reserve)
      assert.equal(cost+worst,p.total)
    }
  }
  return deliveries
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const {default:model}=await import('./model.js')
  let paths=0
  for(const n of [4,8])for(const e of [1,2,3])for(const s of [1,2,3])for(let u=0;u<=12;u++)
    paths+=verify(n,e,s,u,model.compare(n,e,s,u))
  console.log({verifiedDeliveryPaths:paths})
}
