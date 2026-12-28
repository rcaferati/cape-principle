// Pre-execution calculation. No simulator, verifier, A4 outcomes or observed data.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const families={
  book:[
    '123645 123645 234561 213456 123456 123456',
    '123465 123465 123546 321456 234156 234156',
    '231456 231456 321456 123456 123465 123456',
    '213546 213546 234156 132456 213546 123456'
  ],
  clock:[
    '001100 001100 111100 000001 000000 000000',
    '000003 000003 333000 000000 333333 111111',
    '000022 000022 000111 222222 003333 333333',
    '111111 111111 111000 333000 000111 100003'
  ]
}
const routes='SVX',orders=['SVX','SXV','VSX','VXS','XSV','XVS']
const columns=['route','repairs','required','paid','reason','success','rejected','continuation','w','oracle','v']
const weights=i=>Math.floor(i/6)%2?1:4
const best=(rating,order)=>[...order].find(k=>rating[routes.indexOf(k)]===Math.max(...rating))
const stopKeys=['delivered','wrong format','repair','flatten','reseal','convert','submit','retry']
function length(family,s){
  if(family==='book')return [...s].reduce((sum,a,i)=>sum+[...s.slice(i+1)].filter(b=>b<a).length,0)
  return [...s].reduce((sum,d,i)=>sum+((4+Number(s[i-1]||0)-Number(d))%4),0)
}
// Infer the last affordable boundary without executing any action.
function bill(r,c,stale,compatible){
  if(!compatible)return [null,2,'wrong format',0,0]
  const ready=2+r+c,need=ready+2+2*stale
  if(r>5)return [need,7,'repair',0,0]
  if(ready>7)return [need,7,c===1?'convert':r===5?'flatten':'reseal',0,0]
  if(ready>5)return [need,ready,'submit',0,0]
  if(need>7)return [need,ready+2,'retry',0,1]
  return [need,need,'delivered',1,stale]
}
function predict(family,price){
  const specs=families[family].map(line=>line.split(' '))
  const goal=family==='book'?'123456':'000000'
  const rows=[]
  for(const profile of [1,2,3])for(const target of [0,1,2])for(const order of orders)
  for(const extended of [0,1])for(const shift of [0,1,2])for(const world of [0,1]){
    const plans=[...routes].map((key,i)=>{
      const j=2*i+world
      const aligned=[...specs[0][j]].filter((v,k)=>goal[k]===v).length
      const match=Number(key==='X')===extended
      const compatible=match||!extended
      const r=length(family,specs[profile][j]),c=match?0:price
      const allowance=3-r-c
      return {aligned:aligned+Number(match),r,c,compatible,
        cache:!compatible?-1:allowance>=2?3:allowance>=0?1:0,
        lookup:!compatible?-1:allowance>=0?3:0}
    })
    const select=name=>best(plans.map(x=>x[name]),order)
    const a=select('aligned'),b=select('cache'),o=select('lookup')
    const get=id=>plans[routes.indexOf(id)]
    const {r,c,compatible}=get(a)
    const w=Number(get(b).cache>0&&(!shift||get(b).cache===3))
    rows.push([a,r,...bill(r,c,Number(shift!==0),compatible),b,w,o,Number(get(o).lookup===3)])
  }
  assert.equal(rows.length,648)
  const sum=fn=>rows.reduce((n,r,i)=>n+weights(i)*fn(r,i),0)
  const guaranteed=j=>sum((r,i)=>Number(i%6===0&&rows.slice(i,i+6).every(row=>row[j]===1)))
  const s=sum(r=>r[5]),w=sum(r=>r[8]),v=sum(r=>r[10])
  const byType=k=>rows.filter((r,i)=>weights(i)===k&&r[5]===1).length
  const totals={s,w,v,gap:v-s,plain:byType(4),extended:byType(1),calls:sum(r=>r[3]),rejections:sum(r=>r[6]),
    safeS:guaranteed(5),safeW:guaranteed(8),safeV:guaranteed(10),lossCache:v-w,lossRoute:w-s,
    stops:Object.fromEntries(stopKeys.map(key=>[key,sum(r=>Number(key===r[4]))]))}
  return {family,price,rows,totals}
}
function difference(left,right){
  const counts=[0,0,0,0]
  const codes=left.rows.map((r,i)=>{
    const code=r[5]+2*right.rows[i][5]
    counts[code]+=weights(i)
    return code
  }).join('')
  return {family:left.family,from:left.price,to:right.price,codes,counts,
    delivery:right.totals.s-left.totals.s,gap:right.totals.gap-left.totals.gap}
}
export function predictions(){
  const panels=['book','clock'].flatMap(family=>[2,1,0].map(price=>predict(family,price)))
  const contrasts=[0,3].flatMap(k=>[[0,1],[0,2],[1,2]].map(([l,r])=>difference(panels[k+l],panels[k+r])))
  return {study:'CAPE 11C',columns,panels,contrasts}
}
export function report({panels,contrasts}){
  const percent=n=>(n*100/1620).toFixed(2)
  const lines=['# CAPE 11C · Frozen forecast','',
    'All entries are analytical predictions. Two-call bookbinding is a known A4 result. The one-call and included book forecasts were written earlier. Clocks are new. [Protocol](FREEZE.md) · [Every job and paired identity](predictions.json)','',
    'Weighted totals use 1,620 units. Plain and extended successes are raw counts out of 324 each. Guarantees use 270 units. W retains the cached address and optimizes the route. V also optimizes preparation.','',
    '| Family | Price | Sprint | Sprint % | W | V | Gap | Gap in points | Plain | Extended | Safe S | Safe W | Safe V |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |']
  for(const {family,price,totals:t} of panels)
    lines.push('| '+[family,price,t.s,percent(t.s),t.w,t.v,t.gap,percent(t.gap),t.plain,t.extended,t.safeS,t.safeW,t.safeV].join(' | ')+' |')
  lines.push('','## Paired outcomes in weighted units','',
    '| Family | Price | Neither | Lost | Rescued | Both | Delivery change in points | Gap change in points |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |')
  for(const t of contrasts)
    lines.push('| '+[t.family,t.from+' → '+t.to,...t.counts,percent(t.delivery),percent(t.gap)].join(' | ')+' |')
  lines.push('','## Accounting in weighted units','',
    '| Family | Price | Charged calls | Rejections | '+stopKeys.join(' | ')+' |',
    '| --- | '+Array(3+stopKeys.length).fill('---:').join(' | ')+' |')
  for(const {family,price,totals:t} of panels)
    lines.push('| '+[family,price,t.calls,t.rejections,...Object.values(t.stops)].join(' | ')+' |')
  return lines.join('\n')+'\n'
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const data=predictions(),json=JSON.stringify(data)+'\n',md=report(data)
  switch(process.argv[2]){
    case undefined:process.stdout.write(json);break
    case '--report':process.stdout.write(md);break
    case '--check':
      for(const [name,value] of [['predictions.json',json],['FORECAST.md',md]])
        assert(readFileSync(new URL(name,import.meta.url),'utf8')===value,name+' differs from forecast')
      console.log('Forecast reproduced exactly.');break
    default:throw Error('Unknown mode')
  }
}
