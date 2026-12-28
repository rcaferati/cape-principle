import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {designID,read} from './design-lock.mjs'
import {checkFreeze,forecastID} from './lock.mjs'
const mode=process.argv[2]
assert([undefined,'--write','--check'].includes(mode)&&process.argv.length<=3,'Use --check or --write')
checkFreeze()
const {makeSites}=await import('./sites.mjs')
const {forecast,readable,families,designs}=await import('./predict.mjs')
const encode=data=>JSON.stringify(data)+'\n'
const sites=makeSites(),labels=JSON.parse(read('calibration.json'))
assert(encode(sites)===read('sites.json'),'Field book changed')
const pre=forecast(sites,labels)
assert(encode(pre)===read('predictions.json'),'Forecast cannot be reproduced')
assert(readable(pre)===read('FORECAST.md'),'Written forecast mismatch')

// A new process is used for each complete experiment. Evaluation receives the
// population and the training labels for regression, never a fitted parameter.
const {evaluate}=await import('./evaluate.mjs')
const {compare,scale}=await import('./compare.mjs')
const {auditStatistics}=await import('./statistics-audit.mjs')
const execution=evaluate(sites,labels)
const {audit,calibrationGap}=execution
const summary=compare(pre,execution)
const positions=execution.conditions.flatMap(c=>c.rows.map(r=>r[2]))
const independent=auditStatistics(sites,labels,pre,positions)
assert.deepEqual(independent.groups,summary.groups,'Independent scores disagree')
assert(independent.bootstrap.every((x,i)=>x===summary.bootstrap[i])&&independent.bootstrap.length===2000,'Bootstrap disagreement')
assert.deepEqual([49,1949].map(i=>independent.bootstrap.toSorted((a,b)=>a-b)[i]),summary.interval)
assert.equal(summary.pass,100*independent.groups.both.advantage>=82944&&summary.interval[0]>0)
const result={designID,forecastID,audit,calibrationGap,columns:pre.columns.slice(0,-1),scale,...summary}
const pct=(n,d)=>Number(100*n/d).toFixed(2)
const pp=n=>pct(n,scale)
const signed=(n,d=scale)=>(n>0?'+':'')+pct(n,d)
const tags={both:'Both unseen',task:'New tasks',interface:'New interfaces'}
const table=(head,rows)=>['| '+head.join(' | ')+' |','| '+head.map((_,i)=>i?'---:':'---').join(' | ')+' |',
  ...rows.map(row=>'| '+row.join(' | ')+' |')].join('\n')
function report(){
  const {groups,conditions,pass,interval}=summary
  const lines=['# CAPE 11D · Observed results','',
    '[Design](DESIGN.md) · [Forecast](FORECAST.md) · [Full numerical record](results.json) · [Interactive replay](index.html)','',
    '**Primary criterion '+(pass?'met':'missed')+'.** Carry-forward MAE minus model MAE was '+signed(groups.both.advantage)+
    ' points. The central 95% site resampling interval was ['+interval.map(n=>signed(n)).join(', ')+
    ']. Transfer required at least +1.00 point and a positive lower endpoint.','',
    'Each panel contains 1,728 decisions in 12 conditions. Delivery and gap use four equally weighted weather outcomes per decision. All-weather coverage requires a receipt in every weather. The carry-forward gap was '+pct(calibrationGap,6912)+' points.','',
    table(['Panel','Choice %','First %','Optimal %','Forecast %','Delivery %','Forecast gap','Gap','Forecast safe %','Safe %','Best safe %','Model MAE','Carry MAE','Advantage'],
      Object.entries(groups).map(([name,t])=>{
        const ids=conditions.map((c,i)=>c.group===name?i:-1).filter(i=>i>=0)
        const f=k=>ids.reduce((n,i)=>n+pre.conditions[i].total[k],0)
        return [tags[name],pct(t.correct,1728),pct(t.firstCorrect,1728),pct(t.v,6912),pct(f('s'),6912),pct(t.s,6912),
          pct(f('g'),6912),pct(t.g,6912),pct(f('safe'),1728),pct(t.safe,1728),
          pct(ids.reduce((n,i)=>n+conditions[i].total.possibleSafe,0),1728),pp(t.modelError),pp(t.baseError),signed(t.advantage)]
      })),'','## Individual errors before averaging','',
    'A choice miss changes the option. A value miss changes its chance of verified delivery. The individual MAEs take the absolute gap error on every single decision before averaging. The main comparison above takes it on each condition mean.','',
    table(['Panel','Choice misses','Value misses','Too pessimistic','Too optimistic','Model MAE','Carry MAE'],
      Object.entries(groups).map(([name,t])=>{
        const subset=conditions.filter(c=>c.group===name)
        const signs=conditions.flatMap((c,i)=>c.group===name?c.rows.map((r,j)=>pre.conditions[i].rows[j][9]-r[9]):[])
        return [tags[name],1728-t.correct,subset.reduce((n,c)=>n+c.total.wrongValue,0),signs.filter(n=>n>0).length,signs.filter(n=>n<0).length,
          pct(t.individualError,6912),pct(subset.reduce((n,c)=>n+c.total.individualBaseline,0),6912*1728)]
      })),'','## All reserved conditions','',
    'Each row contains 144 decisions. A/B/C counts are physical options. Delivery error has the opposite sign to gap error because the optimum is common. All errors are percentage points. Rounding occurs only for display.','']
  for(const name of Object.keys(groups)){
    lines.push('### '+tags[name],'',
      table(['Task / interface','Extra','Pred. A/B/C','Obs. A/B/C','Correct','First correct','V %','Pred. S %','S %','Pred. safe %','Safe %','Pred. gap','Gap','Signed error','Abs. error','Carry signed','Carry abs.'],
      conditions.flatMap(({family,design,slack,group,total:t},i)=>{
        if(group!==name)return []
        const p=pre.conditions[i].total
        return [[families[family]+' / '+designs[design],'+'+slack,p.choices.join('/'),t.choices.join('/'),t.correct,t.firstCorrect,
          pct(t.v,576),pct(p.s,576),pct(t.s,576),pct(p.safe,144),pct(t.safe,144),pct(p.g,576),pct(t.g,576),
          signed(t.signed,6912),pct(t.modelError,6912),signed(t.baseSigned,6912),pct(t.baseError,6912)]]
      })),'')
  }
  lines.push('## Independent checks','',
    'The replay verified '+audit.decisions+' choices, '+audit.executions+' counterfactual executions and '+audit.ticks+' paid ticks, including calibration. The second implementation matched the entire fit, reserved forecast, panel errors and all 2,000 resamples. No reserved view duplicated a training view.','')
  return lines.join('\n')
}
assert(pre.conditions.every(c=>c.total.repeats===0))
const files={
  'results.json':encode(result),'RESULTS.md':report(),
  'evidence.js':'// Generated offline from the frozen forecast and audited outcomes.\nconst Survey='+encode({families,designs,sites,forecast:pre,result})
}
if(mode)for(const [file,data] of Object.entries(files)){
  if(mode==='--write')writeFileSync(new URL(file,import.meta.url),data)
  else assert(read(file)===data,'Stale or changed '+file)
}
console.log('Verified both commitments, execution, selection, forecast and all bootstrap replicates.',audit)
console.log(report().split('## All reserved')[0])
