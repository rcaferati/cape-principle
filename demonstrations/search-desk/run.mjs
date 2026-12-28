// Generate the observation without using predictions as input to the workers.
import {createHash} from 'node:crypto'
import {writeFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {at,read,verifyLock,sha} from './lock.mjs'
import {samples,panels,fields,createDesk,schedules,terminal,verdict,origin} from './desk.mjs'

const costs=['requests','writes','staleWrites','checks','skipped']
const require=(ok,why)=>{if(!ok)throw Error(why)}
const encode=x=>JSON.stringify(x,null,2)+'\n'
const zero=()=>({total:0,correct:0,mixed:0,stale:0,unsafe:0,histogram:{},
  requests:0,writes:0,staleWrites:0,checks:0,skipped:0})
const replies=Object.fromEntries([...'rRfFcCpPsS'].map(t=>[t,samples[origin(t)-1].replies[t.toUpperCase()]]))

function compare(b,c,keys) {
  if (b.state.rev!==c.state.rev || b.state.text!==c.state.text || b.state.url!==c.state.url ||
      b.state.selected!==c.state.selected || b.pending!==c.pending) return false
  for (const f of keys) if (b.state[f]!==c.state[f]) return false
  for (const k of costs) if (b.cost[k]!==c.cost[k]) return false
  return true
}

function end(d,keys) {
  const s=d.state
  require(!d.pending && s.rev===2 && s.text==='Eye color' && s.url==='?q=Eye%20color','Query or pending work')
  for (const f of keys) require(s[f]===samples[s[f].rev-1].replies[f],'Payload changed')
  require(s.selected===s.R.value[0].id,'Selection detached')
  if (s.P.rev===s.R.rev) require(s.P.value.id===s.selected,'Unlinked preview')
  require(d.cost.staleWrites<=d.cost.writes && d.cost.checks<=d.cost.requests &&
          d.cost.writes<=d.cost.requests && d.cost.requests+d.cost.skipped===keys.length*2,'Accounting')
}

export function observe(panel) {
  const variants=panels[panel], keys=fields(panel)
  const rows=variants.map(zero), hashes=variants.map(()=>createHash('sha256'))
  const first=[]
  for (const order of schedules(panel)) {
    const desks=variants.map(v=>createDesk(v,panel==='extension'))
    const codes=variants.map(()=>'')
    for (const d of desks) {
      d.submit(samples[0])
      if (panel!=='preview') d.submit(samples[1])
    }
    for (let i=0;i<order.length;i++) {
      for (let k=0;k<desks.length;k++) codes[k]+=desks[k].receive(replies[order[i]])
      require(compare(desks[1],desks[2],keys),'Protected trajectories disagree')
      if (panel==='preview' && i===0) for (const d of desks) d.submit(samples[1])
    }
    for (let k=0;k<desks.length;k++) {
      const desk=desks[k], r=rows[k]
      end(desk,keys)
      const vector=terminal(desk.state,panel)
      const status=verdict(vector)
      require(status!=='loading','Unfinished desk')
      r.total++
      r[status]++
      r.histogram[vector]=(r.histogram[vector]??0)+1
      if (desk.cost.staleWrites>0) r.unsafe++
      first[k]??=desk.cost
      for (const c of costs) {
        require(first[k][c]===desk.cost[c],'Nonconstant resource cost')
        r[c]+=desk.cost[c]
      }
      hashes[k].update(order+':'+codes[k]+':'+vector+'\n','ascii')
    }
  }
  return Object.fromEntries(variants.map((v,k)=>[v,{...rows[k],digest:hashes[k].digest('hex')}]))
}

export function differences(result,forecast) {
  const errors=[]
  for (const [panel,group] of Object.entries(result.panels)) {
    for (const [v,r] of Object.entries(group)) {
      const measures={...r,distinct:Object.keys(r.histogram).length}
      for (const c of costs) measures[c]=r[c]/r.total
      const expected=forecast.panels[panel][v]
      for (const [i,key] of forecast.fields.entries()) {
        if (expected[i]!==measures[key]) errors.push({panel,v,key,expected:expected[i],observed:measures[key]})
      }
    }
  }
  return errors
}

function execute(mode) {
  require(['--record','--check'].includes(mode),'Use --record once or --check for replay')
  const lock=verifyLock()
  const first=mode==='--record'
  if (first) {
    require(!['results.json','run-start.json','receipt.json'].some(f=>existsSync(at(f))),'Existing run')
    const start={seal:lock.seal,utc:new Date().toISOString()}
    require(start.utc>lock.utc,'Freeze must precede collection')
    writeFileSync(at('run-start.json'),encode(start),{flag:'wx',flush:true})
  }
  const start=JSON.parse(read('run-start.json'))
  require(start.seal===lock.seal && start.utc>lock.utc,'Start record')
  const result={seal:lock.seal,panels:{}}
  for (const p of Object.keys(panels)) {
    const r=observe(p)
    result.panels[p]=r
    console.log(p,r.A.total,'orders across',Object.keys(r).length,'implementations')
  }
  require(verifyLock().seal===lock.seal,'Inputs changed')
  const data=encode(result)
  if (first) writeFileSync(at('results.json'),data,{flag:'wx',flush:true})
  require(data===read('results.json'),'Replay differs from observation')
  const errors=differences(result,JSON.parse(read('predictions.json')))
  const receipt={seal:lock.seal,started:start.utc,ended:new Date().toISOString(),results:sha(data),errors}
  if (first) writeFileSync(at('receipt.json'),encode(receipt),{flag:'wx',flush:true})
  const recorded=JSON.parse(read('receipt.json'))
  require(recorded.seal===lock.seal && recorded.started===start.utc &&
          recorded.ended>=recorded.started && recorded.results===sha(data) &&
          encode(recorded.errors)===encode(errors),'Receipt mismatch')
  console.log('Recorded',recorded)
  if (errors.length) process.exitCode=1
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) execute(process.argv[2])
