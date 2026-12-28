import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Build a literal decision table without calling the simulator's planner.
export function reference(t,d,a,w,p,r){
  const left=r?'B':'A',right=r?'A':'B',sealed=a!=='early'
  const row=d===1?[2,2,0,3]:t.map(v=>Number(v===4))
  const pair=i=>sealed?row.slice(i,i+2):Array(2).fill(row[i+w])
  const x=pair(0),y=pair(2)
  const points=v=>(v[0]+v[1])/2
  const takeB=points(y)>points(x)||(points(y)===points(x)&&p===1)
  const candidates=[{name:left,values:x,utility:points(x)},{name:right,values:y,utility:points(y)}]
  if(p)candidates.reverse()
  const n=takeB?t.slice(2)[w]:t[w]
  return {pre:{forecast:sealed?null:w,candidates,choice:takeB?right:left},world:w,
    states:[0,takeB?3*w:2,n].map(lit=>({lit,archive:'intact'})),
    readback:n,success:Number(n===4),costs:{forecast:1,moves:2,verification:1,evaluations:4,memoryBits:1,training:0}}
}
export function audit(actual,...args){
  assert.deepEqual(actual,reference(...args))
}
export function verify(m,rows){
  let index=0,traces=0
  for(let a=0;a<5;a++)for(let b=0;b<5;b++)for(let c=0;c<5;c++)for(let h=0;h<5;h++){
    const table=[a,b,c,h]
    const early=Number(a===4||c===4)+Number(b===4||h===4)
    const late=Math.max(+(a===4)+ +(b===4),+(c===4)+ +(h===4))
    const depths=[]
    for(const d of [1,2]){
      const pair=[0,0,0,0],guaranteed=[0,0,0]
      let firstDifference=null
      for(const p of [0,1])for(const r of [0,1]){
        const outputs=[]
        for(const [i,arm] of ['early','late','ignore'].entries()){
          const trial=[0,1].map(w=>{
            const args=[table,d,arm,w,p,r]
            const t=m.run(...args)
            audit(t,...args)
            traces++
            return t
          })
          if(i)assert.deepEqual(trial[0].pre,trial[1].pre)
          const scores=trial.map(t=>t.success)
          const maximum=i?late:early
          assert(scores[0]+scores[1]<=maximum)
          if(d===2)assert.equal(scores[0]+scores[1],maximum)
          if(scores.every(Boolean))guaranteed[i]++
          outputs.push(scores)
        }
        assert.deepEqual(outputs[1],outputs[2])
        for(const w of [0,1]){
          const e=outputs[0][w],l=outputs[1][w]
          if(e!==l&&!firstDifference)firstDifference=[p,r,w]
          pair[e?(l?3:2):(l?1:0)]++
        }
      }
      depths.push({pair,guaranteed,firstDifference})
    }
    assert.deepEqual(rows[index++],{table,oracle:[early,late],depths})
  }
  assert.equal(rows.length,index)
  return {tables:index,traces}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {default:m}=await import('./model.js')
  console.log(verify(m,m.sweep()))
}
