import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Oracle uses graph traversal and independently paints the canvas.
function canvas(i) {
  return Array.from({length:8},(_,j)=>j<i ? String.fromCharCode(65+j) : '·').join('')
}
function distances(n,jumps) {
  const dist=Array(n+1).fill(Infinity), queue=[n]
  dist[n]=0
  for (const cur of queue) {
    for (const next of [cur-1,cur+1,...jumps]) {
      if (next<0 || next>n || dist[next]!==Infinity) continue
      dist[next]=1+dist[cur]
      queue.push(next)
    }
  }
  return dist
}

export function verifyCase(q,s) {
  const {n,writer,scoped,every,depth,price}=q
  const note = Number(writer!==0 && writer<=n)
  const checkpoints = Array.from({length:Math.ceil(n/every)},(_,k)=>k*every)
  const history = Array.from({length:Math.min(depth,n)},(_,k)=>n-k-1)
  const good = !scoped&&note ? checkpoints.filter(i=>i>=writer) : checkpoints
  assert.deepEqual(s.saved,checkpoints.map(i=>({i,note:Number(writer!==0&&writer<=i),safe:good.includes(i)})))
  assert.equal(s.note,note)
  function confirm(e,op,i,note,cost) {
    assert.equal(e.op,op);assert.equal(e.i,i);assert.equal(e.note,note)
    assert.equal(e.state,canvas(i));assert.equal(e.cost,cost)
  }
  for (const [mode,jumps] of [['manual',[]],['history',history],['checkpoints',good]]) {
    const {spent,trace,plans}=s.solutions[mode]
    let ix=0, revision=0
    if(mode==='history')confirm(trace[ix++],'enroll',0,0,1)
    for(let i=1;i<=n;i++) {
      if(mode==='checkpoints' && checkpoints.includes(i-1))
        confirm(trace[ix++],'save',i-1,revision,price)
      if(i===writer)revision++
      confirm(trace[ix++],'write',i,revision,1)
    }
    assert.equal(ix,trace.length)
    const fixed=n+(mode==='history'?1:mode==='checkpoints'?checkpoints.length*price:0)
    assert.equal(spent,fixed);assert.equal(plans.length,n+1)
    const lower=distances(n,jumps)
    for(let t=0;t<=n;t++) {
      const plan=plans[t]
      assert.equal(plan.target,t)
      assert.equal(plan.total,fixed+lower[t]+1,'minimum price')
      assert.equal(plan.steps.length,lower[t]+1)
      let cur=n, source=n
      for(const e of plan.steps.slice(0,-1)) {
        if(e.op==='jump') {
          assert.ok(jumps.includes(e.i),'unsafe jump')
          cur=source=e.i
        } else if(e.op==='inverse')cur--
        else if(e.op==='redo')cur++
        else assert.fail('illegal operation')
        assert.ok(cur>=0&&cur<=n);confirm(e,e.op,cur,note,1)
      }
      assert.equal(plan.source,source);assert.equal(cur,t)
      confirm(plan.steps.at(-1),'verify',t,note,1)
    }
  }
}

export function verify(model,snapshot=model.sweep()) {
  let configs=0,plans=0
  for(let n=1;n<=8;n++)for(const every of [2,3,4,8])for(const price of [1,2])
    for(let depth=1;depth<=8;depth++)for(let writer=0;writer<=8;writer++)for(const scoped of [true,false]) {
      const q={n,every,price,depth,writer,scoped}
      const s=model.study(q)
      verifyCase(q,s)
      const row=snapshot.rows[n-1], cp=row.checkpoints.find(r=>r.every===every&&r.price===price)
      const totals=m=>s.solutions[m].plans.map(p=>p.total)
      assert.deepEqual(row.manual,totals('manual'))
      assert.deepEqual(row.history[depth-1],totals('history'))
      assert.deepEqual(scoped?cp.scoped:cp.whole[writer],totals('checkpoints'))
      configs++;plans+=3*(n+1)
    }
  return {configs,plans}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {default:model}=await import('./model.js')
  console.log(verify(model))
}
