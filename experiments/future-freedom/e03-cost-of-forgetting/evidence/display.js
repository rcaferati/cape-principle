'use strict'
;(()=>{
const $=id=>document.getElementById(id),set=(id,s)=>$(id).textContent=s,use=(id,s)=>$(id).innerHTML=s
const fmt=n=>n.toLocaleString('en-US'),word=(n,s)=>fmt(n)+' '+s+(n===1?'':'s')
const reads=n=>word(n,'read')
const pct=(a,b)=>Number((100*a/b).toFixed(2))+'%'
const historyCount=n=>fmt(n)+' '+(n===1?'history':'histories')
const digits=s=>s.split('').join(' · ')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const amount=(a,b)=>fmt(a)+' / '+fmt(b)
const D=window.E03,O=window.observations
const ids=new Map(),table=new Map(),bySize=new Map()
const presets=[
  ['52','53','withdraw','max',0],['732164','761234','withdraw','log',2],
  ['876543','876534','audit','index',6],['612345','654321','withdraw','max',0]
]
const labels=['Guaranteed','Priced out','Lost','Missed']
const colors=['var(--sea)','var(--ochre)','var(--rust)','var(--blue)']
const channels=['Maximum','Log · selective','Index','Log · bulk']
const verdict={delivered:'Certified',priced:'Priced out',lost:'Lost',missed:'Missed'}
const asColor={delivered:0,priced:1,lost:2,missed:3}
let pair,examples,cursor=0,active=1
const get=(n,b,task,s)=>table.get([n,b,task,s].join())
function motif(){
  use('rosette',seq(16,i=>'<ellipse cy="-9" rx="3" ry="10.7" transform="rotate('+i*22.5+')" stroke="currentColor" stroke-width=".85" fill="none"/>'))
  let s='<g fill="none" stroke="currentColor" stroke-width=".72">'
  for(let j=0;j<2;j++)for(let i=0;i<12;i++){
    const x=j?117:60,r=8+3.75*i
    s+='<circle cx="'+x+'" cy="55" r="'+r+'" stroke-dasharray="'+(i%3===0?'1.7 2.3':j?3.9*r+' '+2.39*r:'0')+'" transform="rotate('+(13*i+30)+' '+x+' 55)"/>'
  }
  use('seal',s+'</g><circle cx="60" cy="55" r="3" fill="currentColor"/><text x="182" y="61" text-anchor="middle" fill="currentColor" font-family="Georgia" font-size="17" font-style="italic">E03</text>')
}
function shape(k,small){
  return '<b class="key'+(small?' tiny':'')+'" style="background:'+k+'"></b>'
}
// Identical paid observations must look alike even if the hidden truth differs.
const palette=['#563659','var(--ochre)','var(--blue)','#55762c','var(--rust)','var(--sea)','#867055']
function mosaic(x){
  const groups=x.groups.map(([v,num])=>[v,num,x.unique===1?colors[0]:v==='orders'?'var(--blue)':palette[+v-1]])
  // A single square denotes one possible history up to 240. At higher
  // densities we show the exact fractions as contiguous lengths.
  let marks=''
  if(x.count<=240){
    const cols=x.count<=12?x.count:x.count<=60?12:x.count<=120?16:24
    marks='<div class="tiles" style="--cols:'+cols+'">'+groups.map(([v,n,c])=>('<div style="background:'+c+'"></div>').repeat(n)).join('')+'</div>'
  }else{
    marks='<div class="segments wide">'+groups.map(([v,n,c])=>'<div style="background:'+c+';width:'+100*n/x.count+'%"></div>').join('')+'</div>'
  }
  return '<div class="possible">'+historyCount(x.count)+' still possible</div><div class="picture" aria-hidden="true">'+marks+'</div><div class="legend">'+groups.map(([v,num,c])=>'<span>'+shape(c)+(v==='orders'?word(num,'possible order'):fmt(num)+' require '+v)+'</span>').join('')+'</div>'
}
function card(row,x,j,task,store){
  const [order,,rank]=row
  const color=colors[asColor[x.status]]
  const receipt=x.received?(store==='index'?'Rank 2 → ':'Read → ')+digits(x.received):'No IDs read'
  const answer=x.status==='delivered'?digits(x.target):'Refuse'
  const first=x.d===Infinity?'No sufficient read':x.d===0?'Public facts suffice':'Minimum '+reads(x.d)
  const cards=seq(order.length,k=>'<span class="'+((store==='log'||store==='bulk')&&k>=order.length-x.spent?'bought':'')+'">'+order[k]+'</span>')
  return '<article><div class="head"><div class="kicker">History '+(j?'B':'A')+'<span> &nbsp; / &nbsp; Original arrivals</span></div><span class="mono">Leader '+rank[0]+'</span></div>'+
    '<div class="slips">'+cards+'</div><div class="receipt"><b>'+receipt+'</b><span>'+reads(x.spent)+' used</span></div>'+
    mosaic(x)+'<div class="outcome"><div><span class="cap" style="color:'+color+'">'+verdict[x.status]+'</span><h3 style="color:'+color+'">'+answer+'</h3></div><span class="mono">'+first+'</span></div></article>'
}
function witness(row,x,j,task){
  const [order,screen,rank,writes]=row
  const counter=x.alternate
  const actual='The required reply is <b>'+digits(x.target)+'</b>. '
  const example=counter?'Another compatible history, <b>'+digits(counter[0])+'</b>, would require <b>'+digits(O.solution(counter,task))+'</b>.':'Every compatible history requires that same reply.'
  return '<div><div class="kicker">History '+(j?'B':'A')+'</div><p>Display &nbsp; '+digits(screen)+'<br>Index &nbsp; '+digits(rank)+'<br>Preparation &nbsp; '+order.length+' log writes or '+writes+' index writes</p><p>'+actual+example+'</p></div>'
}
function tell(xs,task,store,b){
  const [a,z]=xs
  const test=pair[0][0]==='732164'&&pair[1][0]==='761234'
  const log=store==='log',same=pair[0][1]===pair[1][1],equiv=pair[0][2]===pair[1][2]
  const factor=pair[0][0].length
  let message='',cta='',action
  const suggest=(label,s,k,t=task)=>{cta=label;action=()=>{$('store').value=s;$('budget').value=k;$('task').value=t;update()}}
  if(task==='arrive'){
    message='A delivery of 4 needs only the current leader. The public facts already settle the next display, even if the order has disappeared.'
    suggest('Ask for the original order',store,b,'audit')
  }else if(test&&log&&b===2&&task==='withdraw'){
    message='<b>96 possible histories on each side.</b> In A, seeing 6 just below the leader 7 settles the answer. In B, 72 histories require 6 and 24 require 5. The reader knows the true answer is 6 in both. The controller can prove it only in A.'
    suggest('Give both histories five reads',store,5)
  }else if(task==='audit'&&['max','index'].includes(store)){
    const orders=[1,1,2,6,24,120,720][factor]
    message='Even the complete sorted index admits <b>'+fmt(orders)+' different orders</b> for each active set. Extra reads cannot recover chronology from it.'
    suggest('Recover the order from a log','log',factor)
  }else if(xs.some(x=>x.status==='missed')){
    message='At least one reply is affordable. The bulk reader insists on buying the entire log and refuses before checking the evidence.'
    suggest('Use the same budget selectively','log',b)
  }else if(a.d===0&&z.d===0){
    message='Both leaders equal the number of distinct arrivals. With positive IDs starting at 1, every lower ID must be present. The runner-up follows from the public facts alone.'
    suggest('Try an audit instead',store,b,'audit')
  }else if(xs.some(x=>x.status==='lost')){
    message=(same?'The entire display history matches. ':'')+(a.target===z.target?'The actual answers coincide, but the public facts still allow other answers.':'The required replies differ. The maximum alone cannot guarantee both.')+' No larger read budget can restore a missing record.'
    suggest('Read the log instead','log',1)
  }else if(xs.some(x=>x.status==='priced')){
    const need=Math.max(a.d,z.d)
    message=(same&&equiv?'The same display and the same active IDs can hide different orders. ':'')+'The evidence survives. '+(store==='bulk'?'Bulk access requires the entire log.':'At least one history needs more reads than the current budget allows.')
    suggest('Allow '+reads(store==='bulk'?factor:need),store,store==='bulk'?factor:need)
  }else if(task==='audit'){
    message='Enough evidence survives to reconstruct both orders. Sometimes the public facts determine the last unread ID.'
    suggest('Keep the same IDs in an index','index',b)
  }else{
    message=(same&&equiv?'The two records have the same screen history and the same active IDs. ':'')+'Both withdrawals are now justified. '+(store==='index'?'The ranked index exposes the runner-up directly.':'Each log is read from newest to oldest.')
    suggest('Check whether order survives',store,b,'audit')
  }
  use('insight',message)
  set('action',cta+' →')
  $('action').onclick=action
}
function update(){
  const task=$('task').value,store=$('store').value,b=+$('budget').value
  const n=pair[0][0].length
  const xs=pair.map(r=>O.inspect(bySize.get(n),r,task,store,b))
  const channel={max:'No earlier records survive.',log:'Shaded IDs were read from right to left.',bulk:'Read the complete log or use public facts alone.',index:'The index gives ranks without arrival times.'}[store]
  set('price',reads(b))
  set('scenario','The controller starts with only the length and the leader. '+channel)
  document.querySelectorAll('[data-case]').forEach((button,i)=>button.setAttribute('aria-pressed',i===active))
  use('twins',xs.map((x,i)=>card(pair[i],x,i,task,store)).join(''))
  use('witness',xs.map((x,i)=>witness(pair[i],x,i,task)).join(''))
  tell(xs,task,store,b)
}
function assign(a,b,t,s,cap,i){
  active=i;pair=[ids.get(a),ids.get(b)]
  $('task').value=t;$('store').value=s;$('budget').value=cap
  $('orderA').value=a;$('orderB').value=b;$('invalid').hidden=true
  update()
}
const preset=i=>assign(...presets[i],i)
function bind(){
  for(const id of ['task','store','budget'])$(id).addEventListener(id==='budget'?'input':'change',update)
  document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>preset(+b.dataset.case))
  $('reset').onclick=()=>preset(1)
  $('nextPair').onclick=()=>{
    cursor=(cursor+137)%examples.length
    const [a,b]=examples[cursor];assign(a[0],b[0],'withdraw','log',2,1)
  }
  $('custom').onsubmit=ev=>{
    ev.preventDefault()
    const a=$('orderA').value,b=$('orderB').value
    if(!ids.has(a)||!ids.has(b)||a.length!==b.length||a===b){$('invalid').hidden=false;return}
    assign(a,b,$('task').value,$('store').value,+$('budget').value,-1)
    $('replay').scrollIntoView()
  }
  $('sync').onclick=()=>{
    $('size').value=pair[0][0].length;$('request').value=$('task').value
    $('cap').value=$('budget').value
    coverage()
  }
  for(const id of ['size','request','cap'])$(id).addEventListener(id==='cap'?'input':'change',coverage)
  $('equal').onclick=()=>{$('share').value=50;choice()}
  $('tie').onclick=()=>{$('share').value=62.5;choice()}
  $('share').oninput=choice
}
function bar(counts,total,series=colors){
  return '<div class="segments">'+counts.map((v,k)=>'<div style="background:'+series[k]+';width:'+100*v/total+'%"></div>').join('')+'</div>'
}
function coverage(){
  const n=+$('size').value,b=+$('cap').value,task=$('request').value
  const rows=bySize.get(n), N=rows.length
  set('total',historyCount(N)+' · '+reads(b)+' available')
  set('capValue',reads(b))
  use('legend',labels.map((v,i)=>'<span>'+shape(colors[i])+v+'</span>').join(''))
  const lines=O.choices.map(s=>O.breakdown(get(n,b,task,s==='bulk'?'log':s),s==='bulk'))
  use('summary',lines.map(({counts,spent},j)=>{
    const desc=counts.map((x,k)=>labels[k]+' '+fmt(x)).join(', ')
    return '<div class="result"><div>'+channels[j]+'</div><div role="img" aria-label="'+desc+'">'+bar(counts,N)+'</div><strong>'+pct(counts[0],N)+'</strong><div class="micro">'+fmt(spent)+' reads</div></div>'
  }).join(''))
  const [m,l,i,bulk]=lines, missed=bulk.counts[3]
  let copy
  if(task==='arrive')copy='Every architecture can deliver all the answers for free. None of these arrivals tests what was discarded.'
  else if(missed)copy='With the same log and the same allowance, selective reading recovers <b>'+fmt(missed)+' more replies</b> than the bulk rule. It spends '+fmt(l.spent)+' reads, including partial reads before a refusal. The bulk rule spends '+fmt(bulk.spent)+'.'
  else if(task==='audit')copy='The full index leaves all '+fmt(N)+' arrival orders uncertified. The log can recover '+fmt(l.counts[0])+' within this budget.'
  else if(!b)copy='Public facts force the answer in '+historyCount(m.counts[0])+'. In the remaining '+fmt(m.counts[2])+', the maximum loses the evidence while the other two stores preserve it.'
  else copy='Index delivers '+fmt(i.counts[0])+' replies with '+fmt(i.spent)+' reads. The selective log delivers '+fmt(l.counts[0])+' with '+fmt(l.spent)+' reads.'
  use('context',copy)
  const totalWrites=rows.reduce((v,r)=>v+r[3],0)
  const cells=(title,xs)=>'<tr><th>'+title+'</th>'+xs.map(v=>'<td>'+fmt(v)+'</td>').join('')+'</tr>'
  use('counts','<table><thead><tr><th>Outcome</th><th>Max</th><th>Log</th><th>Index</th><th>Bulk</th></tr></thead><tbody>'+
    labels.map((title,k)=>cells(title,lines.map(d=>d.counts[k]))).join('')+cells('IDs kept¹',[0,n,n,n])+cells('Writes²',[0,n*N,totalWrites,n*N])+'</tbody></table><p>¹ Extra slots per history. &nbsp; ² All preparation writes across this length.</p>')
  const [, ,good,lucky,wrong]=D.guesses.find(r=>r[0]===n&&r[1]===task)
  set('guessIntro',{arrive:'The maximum alone is enough to handle revision 4. The reply is always justified.',withdraw:'Suppose we always return the ID just below the leader. How much of the apparent success was guaranteed?',audit:'Suppose we always give the first compatible order in numerical order. A match can happen by chance.'}[task])
  use('hit','<span>'+pct(good+lucky,N)+' correct</span><span>'+pct(good,N)+' guaranteed</span>')
  use('guesses',bar([good,lucky,wrong],N))
  use('guessLegend',['Guaranteed','Lucky','Wrong'].map((name,k)=>'<span>'+shape(colors[k])+name+' '+fmt([good,lucky,wrong][k])+'</span>').join(''))
}
function meter(label,v,total,c,caption){
  return '<div class="meter"><div class="head"><span>'+label+'</span><span>'+caption+'</span></div>'+bar([v],total,[c])+'</div>'
}
function choice(){
  const audit=+$('share').value/100, N=bySize.get(6).length
  const val=(task,store)=>get(6,5,task,store)[4]
  const log=(1-audit)*val('withdraw','log')+audit*val('audit','log')
  const index=(1-audit)*val('withdraw','index')
  const both=bySize.get(6).filter(r=>r[4]<=5&&r[5]<=5).length
  set('shareValue',$('share').value+'%')
  use('mixChart',meter('Log',log,N,colors[0],pct(log,N))+meter('Index',index,N,colors[3],pct(index,N)))
  set('mixStory',Math.abs(index-log)<1e-6?'They tie on average, yet they preserve different choices.':(log>index?'Log':'Index')+' leads by '+Number((100*Math.abs(log-index)/N).toFixed(2))+' percentage points at this mix.')
  use('bothChart',meter('Log',both,N,colors[0],amount(both,N))+meter('Index',0,N,colors[3],amount(0,N)))
}
function evidence(){
  const names=['Known pair matched','Controls matched','View inconsistencies','Minimum read violations','Lost withdrawals with Maximum','Log withdrawals at two reads','Reads spent at two','Log audits at five reads','Lucky withdrawal replies','Log wins on combined coverage','Matched pairs with different affordability','Affordable replies missed by bulk']
  const ranges=['2','3','0','0','19,440','4,900–6,400','35,600–37,500','3,400–4,400','13,300–14,900','16–18','50,000–110,000','6,500–8,050']
  set('hash',D.seal)
  use('scores','<div class="score lab"><span>Test</span><span>Measure</span><span>Predicted</span><span>Actual</span><span>Result</span></div>'+seq(12,i=>{
    const k='P'+(i+1)
    return '<div class="score"><span>'+k+'</span><span>'+names[i]+'</span><span>'+ranges[i]+'</span><strong>'+fmt(D.observed[k])+'</strong><span>'+(D.passed[k]?'Held':'Miss')+'</span></div>'
  }))
  $('download').onclick=()=>{
    const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(D)+'\n'],{type:'application/json'}))
    link.href=url;link.download='results.json';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
}
try{
  if(!D||D.rows.length!==28952||D.views.length!==315)throw Error('The experiment records are missing.')
  for(let n=2;n<=6;n++)bySize.set(n,[])
  D.rows.forEach(r=>{ids.set(r[0],r);bySize.get(r[0].length).push(r)})
  D.views.forEach(v=>table.set(v.slice(0,4).join(),v))
  examples=O.pairs(bySize.get(6))
  motif();bind();preset(1);coverage();choice();evidence()
}catch(err){
  $('problem').hidden=false;set('problem','This replay could not load. '+err.message)
  throw err
}
})()
