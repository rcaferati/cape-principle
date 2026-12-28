import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Independent universe. Multiplicities of unfinished prefixes plus one bit
// for a missing final receipt specify exactly one schedule.
function universe(n,k) {
  const records=[]
  function counts(i,left,out) {
    if(i===n) {
      records.push(out)
      if(left>0)records.push(out.concat(n))
    } else for(let f=0;f<=left;f++)
      counts(i+1,left-f,out.concat(Array(f).fill(i)))
  }
  counts(0,k,[])
  return records.reverse()
}

function binomial(n,r) {
  let a=1
  for(let i=1;i<=r;i++)a=a*(n+1-i)/i
  return a
}

function cost({n,price,setup},mode,e) {
  if(mode==='serial')return n+1
  if(mode==='keyed')return 2+setup+e.length
  return 2+e.length*(1+price)-Number(e.at(-1)===n)
}

// Check the sender's observation and the hidden state after every paid
// operation using the schedule itself as an indexed log.
export function auditTrace(q,mode,e,result) {
  const {n,price,setup}=q
  const keyed=mode==='keyed', inspected=mode==='inspect'
  let at=0, time=0
  const prefix='12345678'
  function requireEntry(op,c,reply,len) {
    const r=result.trace[at++]
    time+=c
    if(!r||r.op!==op||r.cost!==c||r.spent!==time||r.reply!==reply||
        r.seals!==prefix.slice(0,len)||r.note!=='keep')
      throw Error('Invalid intermediate state at step '+at)
  }
  if(mode==='serial') {
    for(let j=1;j<=n;j++)requireEntry('seal',1,'ok',j)
  } else {
    if(keyed&&setup>0)requireEntry('register',setup,'ready',0)
    for(const length of e) {
      requireEntry(keyed?'keyed':'batch',1,'unknown',length)
      if(inspected)requireEntry('inspect',price,length,length)
    }
    if(e.at(-1)!==n)requireEntry(keyed?'keyed':'batch',1,'ok',n)
    else if(keyed)requireEntry('receipt',1,'ok',n)
  }
  requireEntry('verify',1,'checked',n)
  assert.equal(at,result.trace.length)
  assert.equal(result.safe,true)
  assert.equal(time,cost(q,mode,e))
  assert.equal(result.cost,time)
}

export function verify(model,snapshot=model.sweep()) {
  const modes=['serial','inspect','keyed']
  const seen=new Set()
  let schedules=0, traces=0
  assert.equal(snapshot.data.length,576)
  for(const row of snapshot.data) {
    const [n,k,price,setup,num,...counts]=row,q={n,k,price,setup}
    const key=[n,k,price,setup].join(',')
    assert.ok(!seen.has(key)&&[n,k,price,setup].every(Number.isInteger)&&
      n>=1&&n<=8&&k>=0&&k<=5&&price>=1&&price<=3&&setup>=0&&setup<=3)
    seen.add(key)
    const histories=universe(n,k)
    assert.equal(num,binomial(n+k,k)+(k?binomial(n+k-1,k-1):0))
    assert.equal(histories.length,num)
    const study=model.study(q)
    const names=a=>a.map(e=>e.join(',')).sort()
    assert.deepEqual(names(histories),names(study.events))
    schedules+=num
    const bounds=[n+1,2+k*(price+1),2+setup+k]
    assert.deepEqual(counts.slice(0,3),bounds)
    for(const [idx,m] of modes.entries()) {
      const r=study.rows[m],hist={}
      for(const e of histories) {
        auditTrace(q,m,e,model.run(q,m,e))
        const c=cost(q,m,e)
        hist[c]=(hist[c]||0)+1
        traces++
      }
      assert.deepEqual(r.histogram,hist)
      assert.deepEqual(counts[3+idx],hist)
      assert.deepEqual(r.costs,study.events.map(e=>cost(q,m,e)))
      assert.equal(r.worst,bounds[idx])
      assert.ok(Number.isInteger(r.witness)&&r.witness>=0&&r.witness<num)
      assert.equal(cost(q,m,study.events[r.witness]),bounds[idx])
    }
  }
  return {settings:seen.size,pairedSchedules:schedules,verifiedTraces:traces}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {default:model}=await import('./model.js')
  console.log(verify(model))
}
