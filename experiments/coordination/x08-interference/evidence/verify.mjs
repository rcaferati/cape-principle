import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Independent scheduler, using all 12-bit masks of weight six.
const orders=[]
for(let mask=0;mask<4096;mask++) {
  const bits=mask.toString(2).padStart(12,'0')
  if(bits.split('1').length===7)orders.push(bits.replaceAll('0','A').replaceAll('1','B'))
}

// Construct closed-form dates from the assigned slots. Neither the public
// nor private state at time t depends on the simulated state at t - 1.
function timings(q,m,code) {
  const slots={A:[],B:[]}
  for(let j=0;j<12;j++)slots[code[j]].push(j+1)
  const natural=w=>slots[w][q[w]+1]
  const first=m==='lock'?code[0]:natural('A')<natural('B')?'A':'B'
  const second=first==='A'?'B':'A',t1=natural(first)
  const overlap=slots[second][0]<t1
  const reset=m==='cas'&&overlap
  const delay=m==='lock'?slots[second].filter(v=>v<t1).length:0
  const palette={A:q.edit==='disjoint'?'-':'r',B:q.edit==='conflict'?'g':q.edit==='agree'?'r':'-'}
  const one={A:'T-'+palette.A+'!',B:'-C'+palette.B+'!'}
  const both='TC'+palette[second]+'!'
  const plan={}
  for(const w of [first,second]) {
    const d=w===second?delay:0
    const due=q[w]+1+d
    const redo=reset&&w===second
    plan[w]={
      open:slots[w][d]??99,
      prepared:slots[w][due-1]??99,
      refused:redo?slots[w][due]:99,
      fresh:redo?(slots[w][due+q.refresh]??99):99,
      published:slots[w][due+(redo?q.refresh+1:0)]??99
    }
  }
  const stale=overlap&&m==='draft'
  const final=stale?one[second]:both
  function draft(w,t) {
    const p=plan[w]
    if(t<p.open)return ''
    const latest=p.open>t1
    if(t<p.prepared)return latest?one[first]:'---!'
    return latest||t>=p.fresh?both:one[w]
  }
  function at(t) {
    const who=code[t-1],p=plan[who]
    const op=t<p.open?'wait':t===p.open?(m==='lock'?'lock':'open'):
      t<=p.prepared?'work':t===p.refused?'stale':t===p.fresh?'rebase':
        t===p.published?'publish':'idle'
    const published=w=>plan[w].published<=t?plan[w].published:0
    const A=published('A'),B=published('B'),rev=Number(!!A)+Number(!!B)
    const survival=rev===2&&(stale||q.edit==='conflict')?second:rev===1?first:''
    const keptA=survival?Number(survival==='A'):Number(rev===2)
    const keptB=survival?Number(survival==='B'):Number(rev===2)
    const holding=w=>t>=plan[w].open&&t<plan[w].published
    const owner=m==='lock'?(holding('A')?'A':holding('B')?'B':''):''
    const wait=w=>w===second&&delay?slots[w].filter(v=>v<=t&&v<t1).length:0
    const recovery=Number(t>=plan[second].refused)+Number(q.refresh&&t>=plan[second].fresh)
    const doc=rev===0?'---!':rev===1?one[first]:final
    return {time:t,who,op,owner,rev,doc,A,B,draftA:draft('A',t),draftB:draft('B',t),
      keptA,keptB,joint:Number(rev===2&&!survival),lost:Number(rev===2&&!!survival),
      erased:Number(rev===2&&stale),waitA:wait('A'),waitB:wait('B'),recovery}
  }
  return at
}
export function auditTrace(q,m,code,trace,totals,pairs) {
  const at=timings(q,m,code)
  assert.equal(trace.length,12)
  for(let j=0;j<12;j++) {
    const a=at(j+1),b=trace[j]
    for(const name in a)if(a[name]!==b[name])
      throw Error('Invalid '+name+' for '+m+' in '+code+' at turn '+(j+1))
    if(!totals)continue
    const values=[Number(a.A>0),Number(a.B>0),a.keptA,a.keptB,a.joint,a.lost,a.erased,a.waitA,a.waitB,a.recovery]
    for(let x=0;x<values.length;x++)totals[j][x]+=values[x]
    if(m==='lock'&&a.joint)pairs[j]+=1
    if(m==='cas'&&a.joint)pairs[j]+=2
  }
}
export function verify(model,snapshot=model.sweep()) {
  assert.equal(snapshot.orders,924)
  assert.equal(snapshot.data.length,54)
  assert.deepEqual([...model.orderings].sort(),orders)
  assert.deepEqual(snapshot.pairCategories,['neither','lock only','conditional only','both'])
  const modes=['lock','draft','cas','patch']
  const seen=new Set()
  let traces=0
  for(const {q,counts,paired} of snapshot.data) {
    const key=[q.A,q.B,q.edit,q.refresh].join('/')
    assert.ok([1,2,3].includes(q.A)&&[1,2,3].includes(q.B)&&
      ['disjoint','agree','conflict'].includes(q.edit)&&[0,1].includes(q.refresh)&&!seen.has(key))
    seen.add(key)
    const totals=Object.fromEntries(modes.map(m=>[m,Array.from({length:12},()=>Array(10).fill(0))]))
    const joint=Array.from({length:12},()=>[0,0,0,0])
    for(const code of orders) {
      const pairs=Array(12).fill(0)
      for(const m of modes) {
        auditTrace(q,m,code,model.run(q,m,code),totals[m],pairs)
        traces++
      }
      pairs.forEach((outcome,t)=>joint[t][outcome]++)
    }
    assert.deepEqual(counts,totals)
    assert.deepEqual(paired,joint)
  }
  return {settings:seen.size,orders:orders.length,traces,verifiedTurns:traces*12}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {default:model}=await import('./model.js')
  console.log(verify(model))
}
