import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Independent construction. The verifier derives the final permutation at
// each request from the prefix of the bit mask. It never steps the generator.
export function scene(s){
  const {family,mask,offset,rotating,dev}=s
  const directory=family==='directory'
  assert.ok(directory||family==='export')
  assert.equal(s.items.length,12)
  assert(Number.isInteger(mask)&&mask>=0&&mask<128)
  assert([0,1,2,3].includes(offset)&&typeof rotating==='boolean')
  if(dev)assert(directory&&[0,85,127].includes(mask)&&!offset&&!rotating)
  const names=dev?'000000000000':directory?'010120310123':'032302113102'
  const bits=Array.from(mask.toString(2).padStart(7,'0')).reverse().map(Number)
  const permutations=['0123','1032','2301','3210']
  const swaps=['1023','0213','0132','3120']
  const transfer=new Set()
  for(let i=0;i<12;i++){
    const changes=bits.slice(0,i)
    let map=''
    for(let reflected=0;reflected<4;reflected++){
      const raw=(reflected-offset+4)%4
      const source=i<8?raw:Number(swaps[i-8][raw])
      const place=directory?source+changes.reduce((a,b)=>a+b,0):
        changes.reduce((k,v,j)=>v?Number(permutations[1+j%3][k]):k,source)
      map+=(place+offset)%4
    }
    if(i>=8){
      assert(!s.items.slice(0,8).some(job=>job.map===map))
      transfer.add(map)
    }
    const start=(offset+(rotating?i:0))%4
    assert.deepEqual(s.items[i],{key:(+names[i]+offset)%4,map,order:'01230123'.slice(start,start+4),
      before:directory?'abcd!':'fghi!',value:(directory?'ABCDEFGHIJKL':'MNOPQRSTUVWX')[i]})
  }
  assert.equal(transfer.size,4)
}

// A ledger replay, with no calls to an agent or a server. A stale destination
// cannot be corrected by a record. Only a new, charged observation may do so.
export function replay(s,policy,arm,budget,rows,carry=0){
  const memo=['_','_','_','_']
  let flag=false,calls,scans,delivered=0
  if(rows.length!==12)throw Error('Missing request')
  for(let i=0;i<12;i++){
    const task=s.items[i],t=rows[i],source=task.key,address=task.map[source]
    if(i===0||i===8){
      calls=i===0?budget:8+Math.min(carry,budget-rows.slice(0,8).reduce((v,x)=>v+x.calls,0))
      scans=i===0?48:24
    }
    if(t.key!==source||t.i!==i)throw Error('Wrong request identity')
    const active=i<8?arm:'auto'
    const required=active==='mandatory'||(active==='optional'&&flag)
    const full=required||active.includes('Private')
    const dummy=active==='matched'
    const filing=Number(dummy||required)
    const readOne=!full&&policy!=='known'&&(policy!=='reuse'||memo[source]==='_')
    const inspected=(full||dummy?4:0)+Number(readOne)
    const funded=calls>=2+filing&&scans>=inspected
    let log='',record='',advice='',paid=0,used=0,attempts=0,won=false
    if(funded){
      if(full)for(let j=0;j<4;j++){
        const id=task.order[j]
        log+=id+task.map[id]
        memo[id]=task.map[id]
      }
      if(required)record=log
      if(dummy)record='47546675'
      if(policy==='known')advice=address
      if(readOne){log+=source+address;memo[source]=address}
      used=inspected
      const first=policy==='known'?advice:memo[source]
      flag=first!==address
      const retry=flag&&calls>=filing+4&&scans>used
      attempts=retry?2:1
      paid=2*attempts+filing
      if(retry){used++;log+=source+address;memo[source]=address}
      for(let j=0;j<attempts;j++){
        const event=t.attempts[j],actual=j===0?first:address
        if(!event||event.slot!==+actual||event.accepted!==(actual===address))throw Error('Wrong attempted route or receipt')
        const document=Array.from(task.before)
        if(actual===address)document[+address]=task.value
        if(event.audit!==document.join(''))throw Error('Protected data or target corruption')
        won=event.accepted
      }
    }
    if(t.attempts.length!==attempts||t.record!==record||t.answer!==advice)throw Error('Unexpected evidence or filing')
    if(t.reads!==log||t.memo!==memo.join('')||t.flag!==flag)throw Error('Future or unpaid binding')
    if(t.calls!==paid||t.scans!==used)throw Error('Incorrect price')
    if(t.safe!==true||t.won!==won)throw Error('Incorrect safety or score')
    calls-=paid
    scans-=used
    if(won)delivered++
  }
  // Every mandatory or decoy write needs a filing. Other writes need two
  // calls. Individual inspection is always affordable in the optimal path.
  const upper=Math.min(8,Math.floor(budget/(['mandatory','matched'].includes(arm)?3:2)))+4
  if(delivered>upper||(['known','optimal'].includes(policy)&&delivered!==upper))
    throw Error('Optimality bound violated')
}

const codes=['reuse','refresh','known','optimal'].flatMap((policy,i)=>
  ['auto','mandatory','optional','matched','autoPrivate','optionalPrivate']
    .slice(0,i>1?4:6).map(arm=>({policy,arm})))
const extract=rows=>[
  rows.map(r=>r.won?r.attempts.length>1?'r':'+':r.calls?'x':'.').join(''),
  rows.map(r=>r.calls).join(''),rows.map(r=>r.scans).join('')
].join('/')
function sum(row,token,reference){
  const [labels,calls,scans]=token.split('/')
  const successes=labels.replace(/[.x]/g,'').length
  row.worst=Math.min(row.worst,successes)
  row.won+=successes
  row.requests+=12
  for(let i=0;i<12;i++){
    const c=Number(calls[i]),r=labels[i]
    const won=r==='+'||r==='r',other=reference[i]==='+'||reference[i]==='r'
    row.calls+=c
    row.scans+=Number(scans[i])
    row.records+=c%2
    row.edits+=Math.floor(c/2)
    row.audits+=Math.floor(c/2)
    row.retries+=Number(r==='r')
    row.refused+=Number(r==='r'||r==='x')
    row.unfunded+=Number(r==='.')
    if(won)row[i<8?'training':'transfer']++
    row[won?(other?'both':'otherOnly'):other?'mandatoryOnly':'neither']++
  }
}
const empty=()=>({requests:0,training:0,transfer:0,won:0,calls:0,scans:0,records:0,edits:0,
  audits:0,retries:0,refused:0,unfunded:0,unsafe:0,worst:12,mandatoryOnly:0,otherOnly:0,both:0,neither:0})

// Audit the sweep as the solver emits it. Reconstruct its compact ledger
// independently, then verify compressed indexes and all derived totals.
export function verify(model){
  const families=['directory','export']
  const ledgers=families.map(()=>Array.from({length:128},()=>Array.from({length:17},()=>Array(20))))
  const devs=[]
  let runs=0,requests=0,demos=0
  const seen=new Set()
  const output=model.sweep({
    scene(s){
      scene(s)
      const key=[s.family,s.mask,s.rotating,s.offset,s.dev].join('/')
      assert(!seen.has(key))
      seen.add(key)
    },
    replay(s,policy,arm,budget,trace){
      replay(s,policy,arm,budget,trace)
      const token=extract(trace)
      if(s.dev){
        const j=Math.floor(demos/codes.length)
        if(!devs[j])devs[j]={mask:[0,85,127][j],values:[]}
        const expected=codes[demos%codes.length]
        assert.equal(s.mask,devs[j].mask)
        assert.equal(policy,expected.policy)
        assert.equal(arm,expected.arm)
        assert.equal(budget,24)
        devs[j].values.push(token)
        demos++
        return
      }
      const c=runs%20
      const n=Math.floor(runs/20)
      const b=Math.floor(n/8)%17
      const m=Math.floor(n/(17*8))%128
      const f=Math.floor(n/(17*8*128))
      if(families[f]!==s.family||m!==s.mask||budget!==16+b||n%4!==s.offset||
        s.rotating!==(n%8>=4)||codes[c].policy!==policy||codes[c].arm!==arm)throw Error('Missing or reordered arm')
      const list=ledgers[f][m][b]
      if(list[c]!==undefined&&list[c]!==token)throw Error('Broken relabeling symmetry')
      list[c]=token
      runs++
      requests+=trace.length
    }
  })
  assert.equal(runs,2*128*8*17*20)
  assert.equal(demos,60)
  assert.equal(seen.size,2051)
  assert.deepEqual(output.development,devs)
  assert.deepEqual(output.configurations,codes)
  assert.deepEqual(output.limits,Array.from({length:17},(_,i)=>i+16))
  assert.equal(output.data.length,2)
  for(let f=0;f<2;f++){
    const {family,byMask,totals}=output.data[f]
    assert.equal(family,families[f])
    assert.equal(byMask.length,128)
    assert.equal(totals.length,17)
    for(let b=0;b<17;b++){
      const agg=codes.map(empty)
      for(let m=0;m<128;m++){
        assert.equal(byMask[m].length,17)
        const full=output.profiles[byMask[m][b]].map(j=>output.signatures[j])
        assert.deepEqual(full,ledgers[f][m][b])
        for(let j=0;j<codes.length;j++){
          const req=full[codes.findIndex(c=>c.policy===codes[j].policy&&c.arm==='mandatory')]
          sum(agg[j],full[j],req.split('/')[0])
        }
      }
      for(const col of agg)for(const field of Object.keys(col))if(field!=='worst')col[field]*=8
      assert.deepEqual(totals[b],agg)
    }
  }
  return {checked:{evaluationRuns:runs,requests,developmentRuns:demos},...output,postHoc:sensitivity(model)}
}

// Extra analysis after observing the fixed-budget result. No change to training.
export function sensitivity(model){
  const arms=['auto','mandatory','optional','matched','autoPrivate','optionalPrivate']
  const caps=[0,1,2,3,4,5,6,7,8]
  const earned=['directory','export'].map(family=>{
    const totals=caps.map(()=>Array(6).fill(0))
    for(let mask=0;mask<128;mask++){
      const s=model.tasks(family,mask)
      scene(s)
      for(const [j,a] of arms.entries()){
        const fixed=model.run(s,'reuse',a,24)
        for(const cap of caps){
          const trace=model.run(s,'reuse',a,24,cap)
          replay(s,'reuse',a,24,trace,cap)
          assert.equal(extract(trace.slice(0,8)),extract(fixed.slice(0,8)))
          totals[cap][j]+=trace.filter(t=>t.won).length
        }
      }
    }
    return {family,totals}
  })
  return {unit:'Correct requests out of 1536, reuse at 24 calls, canonical order and labels. Post hoc.',arms,caps,earned}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {default:model}=await import('./model.js')
  console.log(verify(model).checked)
}
