'use strict'
;(()=>{
const $=id=>document.getElementById(id), set=(id,s)=>$(id).textContent=s, use=(id,s)=>$(id).innerHTML=s
const fmt=x=>x.toLocaleString('en-US'), sign=x=>(x>0?'+':'')+fmt(x).replace('-','−')
const req=x=>fmt(x)+' request'+(x===1?'':'s')
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const names=['Rescan','Maximum','Index'], colors=['var(--rescan)','var(--max)','var(--sea)']
const phases=['Build','Maintain','Answer','Append'], resources=['Ledger reads','Comparisons','Slot reads','Slot writes','Appends']
const fields=['size','order','mode','timing','mix','access','price','q']
const cases=[
  [16,'stride','steady','even','varied','slot',16,8],
  [4,'falling','steady','early','varied','slot',16,8],
  [4,'stride','steady','even','varied','slot',16,8],
  [16,'stride','steady','even','varied','slot',16,1]
]
const data=window.E02, table=new Map(), number=v=>typeof v==='number'?fmt(v):'—'
let current,active=0
const strategy=(costs)=>names.filter((_,j)=>costs[j]===Math.min(...costs)).join(' + ')
function artwork(){
  use('rosette',each(16,i=>`<ellipse cy="-9" rx="3" ry="10.7" transform="rotate(${i*22.5})" stroke="currentColor" stroke-width=".85" fill="none"/>`))
  use('seal','<g fill="none" stroke="currentColor" stroke-width=".75">'+
    each(22,i=>'<path transform="translate(0 '+i*2.7+')" d="M2 26 L68 3 L134 26 L68 49 Z" fill="var(--paper)"/>')+
    each(11,i=>'<path d="M'+(4+i*6)+' '+(26-i*2.08)+' l63 22"/>')+
    '<path d="M132 27 H163 M132 81 H163 M163 27 V81" stroke-dasharray="2 3"/><circle cx="163" cy="54" r="21" fill="var(--paper)"/></g><text x="163" y="59" font-style="italic" font-size="16" fill="currentColor" text-anchor="middle">E02</text>')
}
function load(k){
  active=k
  cases[k].forEach((v,i)=>$(fields[i]).value=v)
  refresh()
}
function refresh(){
  const [size,order,mode,ts,mix,access,price,q]=fields.map(f=>$(f).value)
  const stat=mode==='static', timing=stat?'even':ts
  $('timing').disabled=stat
  $('timing').value=timing
  const id=data.logs.findIndex(l=>l.n===+size&&l.order===order)
  const row=table.get([id,mode,timing,mix,access,price].join())
  if(!row)throw Error('Unknown configuration')
  const log=data.logs[id], num=+q, tasks=num*(stat?1:8)
  const values=row.slice(6,9).map(v=>v[num]), low=Math.min(...values)
  current={row,log,q:num,values,tasks,low}
  document.querySelectorAll('[data-case]').forEach((el,i)=>{
    const exact=cases[i].every((val,j)=>String(val)===$(fields[j]).value)
    el.setAttribute('aria-pressed',i===active&&exact)
  })
  const arrivals=stat?'A fixed ledger of '+size+' revisions.':size+' existing revisions and eight updates. '+({even:'One batch per update.',early:'Eight batches immediately after update 1.',late:'Eight batches immediately after update 8.'})[timing]
  set('scenario',arrivals)
  set('questionCount',req(tasks)+' · '+(access==='block'?4:1)+' × '+price+' units per Index lookup')
  set('qvalue',q);set('count',req(tasks))
  const win=strategy(values)
  const diff=values[0]-low
  use('winner','<h2>'+win+'</h2><p><b>'+fmt(low)+'</b> units'+(diff?' · '+(100*diff/values[0]).toFixed(1)+'% below Rescan':win==='Rescan'?' · no extra storage':' · tied')+'</p>')
  use('totalsBody',each(3,k=>'<tr class="'+(values[k]===low?'best':'')+'"><th><em class="s'+k+'"></em>'+names[k]+'</th><td>'+fmt(values[k])+'</td><td>'+(k?number(row[k+8][0]):'Base')+'</td></tr>'))
  compare()
  draw()
  ledger()
}
function compare(){
  const {row,values,q,tasks}=current
  const [id,mode,t,mix,a,p]=row, stat=mode==='static'
  const setSwap=(label,fn)=>{set('swap',label+' →');$('swap').onclick=fn}
  const change=(k,v)=>{$(k).value=v;refresh()}
  if(active===1&&!stat){
    const early=table.get([id,mode,'early',mix,a,p].join())
    const late=table.get([id,mode,'late',mix,a,p].join())
    set('comparison','Move all '+req(tasks)+' from the first update to the last. Index stays at '+fmt(values[2])+' units. Rescan goes from '+fmt(early[6][q])+' to '+fmt(late[6][q])+'.'+(current.log.order==='falling'?' Every answer stays the same.':''))
    setSwap(t==='late'?'Move all requests early':'Move all requests late',()=>change('timing',t==='late'?'early':'late'))
  }else if(active===2&&!stat){
    const expense=m=>table.get([id,m,t,mix,a,p].join())[8][q]
    const delta=expense('flush')-expense('steady')
    set('comparison','Rebuilding after every arrival costs '+fmt(Math.abs(delta))+(delta<0?' fewer':' more')+' Index units than incremental updates.'+(delta<0?' This ledger is cheap to read compared with fetching stored slots.':''))
    setSwap(mode==='flush'?'Use incremental updates':'Rebuild on every update',()=>change('mode',mode==='flush'?'steady':'flush'))
  }else if(active===3&&!stat){
    const [r,x]=naive()
    set('comparison','Ignoring updates predicts '+sign(r-x)+' units saved by Index. The actual saving is '+sign(values[0]-values[2])+'. Negative numbers mean a loss.')
    setSwap('See the missing costs',()=>$('ledger').scrollIntoView())
  }else{
    const alt=a==='slot'?'block':'slot'
    const next=table.get([id,mode,t,mix,alt,p].join())[8][q]
    set('comparison','Fetching all four slots adds '+fmt(3*tasks*p)+' units to Index. '+(alt==='block'?'With all four':'With one slot')+', its total is '+fmt(next)+'. The answers stay identical.')
    setSwap(alt==='block'?'Read all four slots':'Read only one slot',()=>change('access',alt))
  }
}
const ink='var(--ink)',muted='var(--muted)',rule='var(--line)'
const text=(x,y,s,anchor='middle',fill=muted)=>`<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}">${s}</text>`
const svg=(w,h,marks)=>'<svg aria-hidden="true" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+marks+'</svg>'
function draw(){
  const {row,q,values}=current
  const curves=row.slice(6,9), w=$('chart').clientWidth
  if(!w)return
  const h=w<500?246:277, max=Math.max(...curves.map(c=>c[32]))
  const u=10**Math.floor(Math.log10(max/4)), inc=Math.ceil(max/(4*u)*2)*u/2
  const L=fmt(inc*4).length*7+11,R=w-15,H=h-48,step=(R-L)/32
  const X=i=>L+i*step,Y=v=>H-(H-27)*v/(4*inc)
  $('chart').dataset.left=L
  let out='<defs><pattern id="tie" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="'+muted+'" stroke-width="2"/></pattern></defs>'
  out+=each(5,j=>'<path d="M'+L+' '+Y(inc*j)+'H'+R+'" stroke="'+rule+'" stroke-dasharray="'+(j?'2 3':'0')+'"/>'+text(L-7,Y(inc*j)+4,fmt(inc*j),'end'))
  out+=each(33,j=>{
    const best=strategy(curves.map(c=>c[j])),k=names.indexOf(best)
    return '<rect x="'+(X(j)-step*.47)+'" y="'+(H+8)+'" width="'+(step*.94)+'" height="11" fill="'+(k<0?'url(#tie)':colors[k])+'"/>'+
      (j%(w<450?8:4)?'':text(X(j),H+38,j))
  })
  out+='<path d="M'+X(q)+' 20V'+(H+22)+'" stroke="'+ink+'" stroke-dasharray="3 3"/>'+text(X(q),13,q,'middle',ink)
  for(let j=0;j<3;j++){
    out+='<polyline fill="none" stroke="'+colors[j]+'" stroke-linejoin="round" stroke-width="2.45" stroke-dasharray="'+['0','6 4','0'][j]+'" points="'+curves[j].map((v,i)=>[X(i),Y(v)]).join(' ')+'"/>'
  }
  out+=each(3,j=>{
    const x=X(q),y=Y(values[j])
    const a=' fill="'+colors[j]+'" stroke="var(--paper)" stroke-width="1.3"'
    return j===0?'<circle cx="'+x+'" cy="'+y+'" r="5.4"'+a+'/>':'<rect x="'+(x-4.35)+'" y="'+(y-4.35)+'" width="8.7" height="8.7" transform="rotate('+(j===2?45:0)+' '+x+' '+y+')"'+a+'/>'
  })
  use('chart',svg(w,h,out))
  $('chart').setAttribute('aria-label','At '+q+' requests per batch, '+values.map((v,j)=>names[j]+' '+fmt(v)).join(', ')+' units.')
}
function naive(){
  const {row,q}=current
  const [i,,,mix,a,p]=row
  const fixed=table.get([i,'static','even',mix,a,p].join())
  if(row[1]==='static')return [fixed[6][q],fixed[8][q]]
  return [q*fixed[6][8],fixed[8][0]+q*(fixed[8][8]-fixed[8][0])]
}
function ledger(){
  const {log,row,q,values}=current
  const {requests,policies}=remembering.summarize(log,row,q)
  const top=Math.max(...values)
  const [r,x]=naive()
  const savings=r-x, actual=values[0]-values[2]
  const [build,maintenance]=policies[2].work
  set('ledgerText','Index spends '+fmt(build)+' units to build and '+fmt(maintenance)+' to stay current. '+(actual>0?'Serving the requests recovers both costs with '+fmt(actual)+' units to spare.':actual===0?'It exactly breaks even against Rescan.':'Its total exceeds Rescan by '+fmt(-actual)+' units.'))
  use('parts',each(4,k=>'<span><b class="phase p'+k+'"></b>'+phases[k]+'</span>'))
  use('bills',each(3,j=>{
    const v=policies[j].work
    return '<div class="bill"><div>'+names[j]+'</div><div class="bar">'+each(4,k=>'<div class="p'+k+'" style="width:'+100*v[k]/top+'%"></div>')+'</div><strong>'+fmt(values[j])+'</strong><div class="costs">'+each(4,k=>'<span>'+phases[k]+' '+fmt(v[k])+'</span>')+'</div></div>'
  }))
  const cells=vs=>vs.map(x=>'<td>'+fmt(x)+'</td>').join('')
  use('resourceData',each(5,j=>'<tr><th>'+resources[j]+'</th>'+cells(policies.map(p=>p.totals[j]))+'</tr>')+'<tr class="best"><th>Work units</th>'+cells(values)+'</tr><tr><th>Peak slots</th>'+cells([0,1,4])+'</tr>')
  $('estimate').hidden=row[1]==='static'
  use('estimate','<div class="kicker">If the ledger had stayed fixed</div><p>At the initial ledger size, Index would cost <b>'+fmt(x)+'</b> units and Rescan <b>'+fmt(r)+'</b>. The projected saving is <b>'+sign(savings)+'</b>. With updates, the saving is <b>'+sign(actual)+'</b>.</p><p class="note">Actual saving = projected saving + extra rescan work ('+fmt(values[0]-8-r)+') − maintenance ('+fmt(maintenance)+'). Both policies pay for eight appends.</p>')
  set('arrivals','Initial ledger in arrival order — '+log.values.slice(0,log.n).join(' · '))
  use('trace','<div class="state lab"><span>Step</span><span>Arrival</span><span>Top four</span><span>Rank counts</span></div>'+each(requests.length,t=>'<div class="state"><span>'+(t||'Start')+'</span><span>'+(t?log.values[log.n+t-1]:'—')+'</span><span>'+log.steps[t].top.join(' · ')+'</span><span>'+requests[t].join(' · ')+'</span></div>'))
}
function sensitivity(){
  const p=+$('interpolate').value, w=$('mini').clientWidth,h=172
  if(!w)return
  const record=table.get('4,static,even,varied,slot,16')
  const points=record[6].slice(0,17).map((y,j)=>y-record[8][0]-p*j)
  const from=Math.min(...points,0),to=Math.max(...points,0)
  const y=v=>24+111*(to-v)/(to-from)
  const pad=6,b=(w-2*pad)/16,mid=i=>pad+(i+.5)*b
  let d='<path stroke="'+ink+'" d="M0 '+y(0)+'H'+w+'"/>'
  for(let j=1;j<=16;j++){
    const v=points[j],hi=Math.min(y(0),y(v)),col=v>0?colors[2]:v<0?colors[0]:ink
    d+='<rect x="'+(mid(j-1)-b*.38)+'" width="'+(b*.76)+'" y="'+hi+'" height="'+(v===0?0:Math.abs(y(0)-y(v)))+'" fill="'+col+'"/>'
    if(j%2===0||w>415)d+=text(mid(j-1),h-11,j)
    if(j===8||j===11||(j===9&&(w>565||points[8]*points[9]<0)))
      d+=text(mid(j-1),y(v)+(v<0?14:-7),sign(v),'middle',col)
  }
  use('mini',svg(w,h,d))
  set('altPrice',p)
  const phrase='Requests 8, 9, 10 and 11 leave savings of '+points.slice(8,12).map(sign).join(', ')+' units.'
  set('alt',phrase+(points[8]>0&&points[9]<=0?' The ninth query erases the saving.':''))
  $('mini').setAttribute('aria-label','Savings after one through sixteen requests. '+phrase)
}
function evidence(){
  const labels=['Wrong answer vectors','Control traces matched','Static formula errors','Read price identity errors','Maximum first wins, steady','Maximum first wins, rebuild','Index beats both rivals','First to last on a wider read','Rebuilding costs less','Timing changes first saving','Temporary Index wins','False early promises']
  const ranges=['0','3','0','0','1–2','2–3','2–4','25–85','3–4','75–210','1–20','350–800']
  set('sealText',data.seal)
  use('scores','<div class="score lab"><span>Test</span><span>Measure</span><span>Predicted</span><span>Actual</span><span>Result</span></div>'+each(12,i=>{
    const k='P'+(i+1),ok=data.passed[k]
    return '<div class="score '+(ok?'':'miss')+'"><span>'+k+'</span><span>'+labels[i]+'</span><span>'+ranges[i]+'</span><strong>'+data.observed[k]+'</strong><span>'+(ok?'Held':'Miss')+'</span></div>'
  }))
  $('download').onclick=()=>{
    const link=document.createElement('a'), url=URL.createObjectURL(new Blob([JSON.stringify(data)+'\n'],{type:'application/json'}))
    link.href=url;link.download='results.json';link.click()
    setTimeout(()=>URL.revokeObjectURL(url),3000)
  }
  const lines=['early','late'].map(t=>table.get('1,steady,'+t+',varied,slot,16'))
  use('paired','<table><thead><tr><th>Demand</th><th>Rescan</th><th>Maximum</th><th>Index</th></tr></thead><tbody>'+each(2,i=>{
    const vs=lines[i].slice(6,9).map(v=>v[8])
    return '<tr><th>'+(i?'Late':'Early')+'</th>'+vs.map(v=>'<td class="'+(v===Math.min(...vs)?'best':'')+'">'+fmt(v)+'</td>').join('')+'</tr>'
  })+'</tbody></table>')
  $('tryTiming').onclick=()=>{load(1);$('payback').scrollIntoView()}
}
try{
  if(!data||data.curves.length!==2160)throw Error('Missing records')
  data.curves.forEach(r=>table.set(r.slice(0,6).join(),r))
  artwork();evidence()
  for(const id of fields)$(id).addEventListener(id==='q'?'input':'change',refresh)
  document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>load(+b.dataset.case))
  $('chart').onclick=ev=>{
    const box=$('chart').getBoundingClientRect(),left=+$('chart').dataset.left
    $('q').value=Math.max(0,Math.min(32,Math.round((ev.clientX-box.left-left)*32/(box.width-left-15))))
    refresh()
  }
  $('interpolate').oninput=sensitivity
  load(0);sensitivity()
  const resize=new ResizeObserver(()=>{draw();sensitivity()})
  resize.observe($('chart'));resize.observe($('mini'))
}catch(err){
  $('problem').hidden=false
  set('problem','The study could not load. '+err.message)
  throw err
}
})()
