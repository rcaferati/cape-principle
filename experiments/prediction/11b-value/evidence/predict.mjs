// Analytical prediction only. No trial, simulated sheet or observed outcome.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const stocks=[
  ['Laid',[100,40,40,6],[84,70,0,0],[66,38,0,0]],
  ['Vellum',[96,76,6,4],[80,58,8,6],[63,42,8,8]],
  ['Wove',[98,36,4,4],[84,78,17,5],[72,55,20,4]],
  ['Linen',[90,62,27,8],[88,82,5,4],[72,64,0,0]],
  ['Glassine',[92,54,6,3],[76,70,14,10],[70,66,6,4]],
  ['Rag',[96,36,4,3],[86,70,9,4],[74,74,5,5]],
  ['Cotton',[98,62,24,12],[90,32,2,2],[84,56,16,8]],
  ['Bristol',[84,64,9,5],[84,22,4,4],[78,74,21,4]],
  ['Mulberry',[99,44,8,6],[92,64,30,6],[78,76,2,2]]
]
const orders=['ABC','ACB','BAC','BCA','CAB','CBA']
const names=stocks.map(([name])=>name)
const columns=['perceivedRank','trueRank','freshChoice','estimates100','errors100','means',
  'outcomes','inversions','comparable','disagree','inferior','s','v','gap','freshGap','floor','bestFloor']
const index=p=>'ABC'.indexOf(p)
const rank=(values,order)=>[...order].sort((i,j)=>values[index(j)]-values[index(i)]).join('')
const pairs=[[0,1],[0,2],[1,2]]
function predict(weight){
  const rows=[]
  const totals={abs100:0,inversions:0,comparable:0,disagree:0,inferior:0,s:0,v:0,gap:0,freshGap:0,floor:0,bestFloor:0}
  for(const [, ...prices] of stocks){
    const estimates=prices.map(([f,r])=>100*f+weight*(r-f))
    const means=prices.map(([,r,l])=>r+l)
    const signed=means.map((q,i)=>estimates[i]-100*q)
    const terminal=prices.map(([,r,l,d])=>[r+l-d,r+l,r+l+d])
    const distinct=pairs.filter(([i,j])=>means[i]!==means[j])
    const v=Math.max(...means)
    const guaranteed=Math.max(...terminal.map(t=>t[0]))
    for(const order of orders){
      const ranked=rank(estimates,order),actual=rank(means,order)
      const fresh=rank(prices.map(p=>p[0]),order)[0]
      const picked=index(ranked[0])
      const inversions=distinct.filter(([i,j])=>
        (means[i]-means[j])*(ranked.indexOf('ABC'[i])-ranked.indexOf('ABC'[j]))>0).length
      const s=means[picked]
      const row=[ranked,actual,fresh,estimates,signed,means,terminal,inversions,distinct.length,
        Number(ranked[0]!==actual[0]),Number(s<v),s,v,v-s,v-means[index(fresh)],terminal[picked][0],guaranteed]
      rows.push(row)
      totals.abs100+=signed.reduce((a,x)=>a+Math.abs(x),0)
      for(let i=7;i<columns.length;i++)totals[columns[i]]+=row[i]
    }
  }
  assert.equal(rows.length,54)
  assert.equal(totals.gap,totals.v-totals.s)
  return {weight,rows,totals}
}
export function predictions(){
  return {study:'CAPE 11B',names,orders,columns,panels:Array.from({length:101},(_,i)=>predict(i))}
}
const fixed=x=>x.toFixed(3)
const mean=n=>fixed(n/54)
export function report(data){
  const out=['# CAPE 11B · Forecast before the first sheet','',
    'The primary comparison changes the Rub weight from 0 to 50 percent. All 54 briefs have equal weight. Each of the 101 settings has an exact [row forecast](predictions.json) in [protocol order](FREEZE.md). Values below are predictions. Only the displayed decimals are rounded.','',
    '## Selected predictions in ABC order','',
    '| Stock | Rub % | Estimated A / B / C | True means | Ranking | Actual order | Gap |',
    '| --- | ---: | --- | --- | --- | --- | ---: |']
  for(const [i,w] of [[0,0],[0,50],[1,50],[4,50],[5,100]]){
    const r=data.panels[w].rows[i*6]
    out.push('| '+[names[i],w,r[3].map(x=>x/100).join(' / '),r[5].join(' / '),r[0],r[1],r[13]].join(' | ')+' |')
  }
  out.push('','## Complete sensitivity grid','',
    'MAE averages absolute valuation error across 162 offers. Inversions exclude actual ties. Identity and inferior count pre-cure decisions out of 54. Loss per error uses only inferior decisions. Scores, gaps and floors are in stamps per hundred. Fresh gap MAE uses the first-move rule to predict each brief’s gap.','',
    '| Rub % | MAE | Inversions | Identity misses | Inferior | Total loss | Loss per error | Chosen | Attainable | Gap | Chosen floor | Best floor | Fresh gap MAE |',
    '| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |')
  for(const {weight,rows,totals:t} of data.panels){
    out.push('| '+[weight,fixed(t.abs100/16200),t.inversions+'/'+t.comparable,t.disagree,t.inferior,t.gap,
      t.inferior?fixed(t.gap/t.inferior):'—',mean(t.s),mean(t.v),mean(t.gap),mean(t.floor),mean(t.bestFloor),
      mean(rows.reduce((n,r)=>n+Math.abs(r[14]-r[13]),0))].join(' | ')+' |')
  }
  return out.join('\n')+'\n'
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const forecast=predictions(),json=JSON.stringify(forecast)+'\n',md=report(forecast)
  switch(process.argv[2]){
    case undefined:process.stdout.write(json);break
    case '--report':process.stdout.write(md);break
    case '--check':
      for(const [name,value] of [['predictions.json',json],['FORECAST.md',md]])
        assert(readFileSync(new URL(name,import.meta.url),'utf8')===value,name+' does not match the frozen projection')
      console.log('Forecast reproduced exactly.');break
    default:throw Error('Unknown mode')
  }
}
