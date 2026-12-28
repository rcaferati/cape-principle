// BEFORE EXECUTION. A closed-form calculation from the printed schedule.
// No simulator, outcome ledger, checker or mutable state is used as input.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const g = [
  [1,4, 2,2, 4,3], [3,2, 1,3, 2,4], [4,4, 2,1, 1,3],
  [2,2, 1,1, 2,2], [5,3, 4,2, 3,1], [2,5, 3,4, 2,5]
]
const wait = [[4,0, 0,3, 1,2],[1,1, 0,1, 2,0],[0,2, 2,0, 4,0]]
const ferry = [2,3,2]
const H=[0,1,2], Z=[0,1,2]
const priorities = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
const sum = xs=>xs.reduce((s,x)=>s+x,0)
const firstMin = (xs,order)=>order.find(i=>xs[i]===Math.min(...xs))
const columns=['harbor','lane','need','spent','stop','bestLane','bestNeed','oracleHarbor','oracleLane','oracleNeed','harborLossThirds','laneLoss']

// Each candidate harbor has a vector of three deadlines for optimal onward travel.
// Count which deadlines fit and integrate over the departure information set.
function forecast(display,signal,B){
  const rows=[]
  for(const sailing of g){
    const full=H.map(h=>Z.map(z=>[0,1].map(l=>
      ferry[h]+wait[z][2*h+l]+sailing[2*h+l]+1)))
    const min=full.map(worlds=>worlds.map(t=>Math.min(...t)))
    for(const order of priorities)for(const lanes of [[0,1],[1,0]])for(const z of Z){
      const prior=signal==='Early'?[z]:Z
      const eta=H.map(h=>sum(prior.map(u=>min[h][u])))
      const counts=H.map(h=>sum(prior.map(u=>Number(min[h][u]<=B))))
      const finalists=order.filter(h=>counts[h]===Math.max(...counts))
      const winner=finalists.find(h=>eta[h]===Math.min(...finalists.map(i=>eta[i])))
      const h=firstMin(display==='Through'?eta:ferry,order)
      const best=firstMin(full[h][z],lanes)
      const l=display==='Sailing'?firstMin(sailing.slice(h*2,h*2+2),lanes):best
      const o=firstMin(full[winner][z],lanes)
      const t=full[h][z][l]
      const stop=B>=t?'delivered':B===t-1?'receipt':B<t-1-sailing[2*h+l]?'wait':'sail'
      const loss=(counts[winner]-counts[h])*3/prior.length
      rows.push([h,l,t,Math.min(B,t),stop,best,min[h][z],winner,o,min[winner][z],
        loss,Number(min[h][z]<=B)-Number(t<=B)])
    }
  }
  assert.equal(rows.length,216)
  const wins=i=>rows.filter(r=>r[i]<=B).length
  const safe=i=>rows.filter((r,k)=>k%3===0&&Math.max(r[i],rows[k+1][i],rows[k+2][i])<=B).length
  const v=wins(9),w=wins(6),s=wins(2),first=sum(rows.map(r=>r[10]))/3,second=sum(rows.map(r=>r[11]))
  const paired=[0,0,0,0]
  for(const r of rows)paired[Number(r[2]<=B)+2*Number(r[9]<=B)]++
  assert.equal(first,v-w)
  assert.equal(second,w-s)
  assert.equal(first+second,v-s)
  return {display,signal,budget:B,totals:{v,w,s,first,second,gap:first+second,
    safeV:safe(9),safeW:safe(6),safeS:safe(2),paired},rows}
}
export function predictions(){
  const panels=[]
  for(const d of ['Sailing','Dock','Through'])for(const z of ['Sealed','Early'])
    for(let b=4;b<=12;b++)panels.push(forecast(d,z,b))
  return {study:'CAPE 11A',columns,panels}
}
export function report(data){
  const pct=x=>(x*100/216).toFixed(2)
  const p=data.panels.find(x=>x.display==='Through'&&x.signal==='Sealed'&&x.budget===6).totals
  const notes=[
    '# CAPE 11A · Forecast before the first trial','',
    'Primary condition, Through with a sealed tide and six ticks. Predicted optimum **'+p.v+'/216**, predicted courier **'+p.s+'/216**, predicted gap **'+p.gap+'/216** ('+pct(p.gap)+' percentage points).',
    '',
    'Each row gives exact numerators out of 216 for the optimum V, best continuation W, courier S, loss at each decision and total gap. The final columns count guaranteed briefs out of 72. All 11,664 route pairs and thresholds are committed in [predictions.json](predictions.json). See the [protocol](FREEZE.md) for case order and decision rules.',
    '',
    '| Display | Signal | Ticks | V | W | S | Harbor loss | Lane loss | Gap | Guaranteed V | Guaranteed S |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |'
  ]
  for(const {display,signal,budget,totals:t} of data.panels)
    notes.push('| '+[display,signal,budget,t.v,t.w,t.s,t.first,t.second,t.gap,t.safeV,t.safeS].join(' | ')+' |')
  return notes.join('\n')+'\n'
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=predictions(),json=JSON.stringify(data)+'\n',md=report(data)
  switch(process.argv[2]){
    case '--check':
      for(const [file,expected] of [['predictions.json',json],['FORECAST.md',md]])
        assert(readFileSync(new URL(file,import.meta.url),'utf8')===expected,file+' differs from prior analytical predictions')
      console.log('Analytical forecast reproduced exactly.')
      break
    case '--report':process.stdout.write(md);break
    case undefined:process.stdout.write(json);break
    default:throw Error('Expected --check or --report')
  }
}
