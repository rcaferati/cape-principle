const el=id=>document.getElementById(id)
const fmt=n=>n.toLocaleString('en-US')
const percent=n=>(100*n).toFixed(2).replace(/\.00$/,'')+'%'
const orderNames={A:'Uncoordinated',B:'Local guards',C:'Shared gate'}
const labels={correct:'Current',mixed:'Mixed',stale:'All old',loading:'Loading'}
const tones={correct:'fresh',mixed:'mix',stale:'old'}
const all=archive.results.panels
const line=(n=1)=>n===1?'':'s'
const demo={
  overlap:'Both searches start before the first reply arrives. Select any slot to see the screen immediately after it.',
  preview:'Eye returned results before the second search. Its preview is already in flight. The new search clears the screen. Seven response slots remain.',
  extension:'Both searches start before the first reply. A new handler displays suggestions. Remove its local check below to see what changes.'
}
const presets={
  overlap:[['Late preview','rRfFcCPp'],['Looks right at the end','rfcpRFCP'],['Old search wins','RFCPrfcp'],['Old results last','RfFcCPrp']],
  preview:[['Late preview','rRfFcCPp'],['Looks right at the end','rfcpRFCP'],['Old filters last','rRcCpPFf']],
  extension:[['Late suggestion','rRfFcCpPSs'],['Looks right at the end','rfcpsRFCPS'],['Old search wins','RFCPSrfcps'],['Late preview','rRfFcCsSPp']]
}
let panel='overlap',order='',step=0,timer=null,frames=[],variants=[],last=0
const countOrders=()=>all[panel].A.total
const active=()=>variants.map(k=>all[panel][k])
const offset=()=>panel==='preview'?1:0
function drawIris() {
  const a=all.overlap.A
  el('key').innerHTML=['correct','mixed','stale'].map(k=>'<div><i class="'+tones[k]+'"></i>'+labels[k]+'<strong>'+fmt(a[k])+'</strong></div>').join('')
  // One engraved sector per 420 schedules. The ticks make all 24 sectors countable.
  const segments=[]
  const pt=(r,theta)=>(r*Math.sin(theta)).toFixed(2)+' '+(-r*Math.cos(theta)).toFixed(2)
  for(let j=0;j<24;j++) {
    const k=j<24*a.correct/a.total?'correct':j<24*(1-a.stale/a.total)?'mixed':'stale'
    const t=Math.PI/12
    let paths=''
    for (let i=0;i<15;i++) {
      const u=(j+(i+.7)/16)*t, f=Math.sin(j*17+i*3)
      paths+='M'+pt(42+f*2,u)+' Q'+pt(62+4*f,u+0.04*f)+' '+pt(83+Math.sin(j*3+i*5)*3,u)
    }
    segments.push('<g class="'+tones[k]+'"><path d="'+paths+'" stroke="currentColor" fill="none" stroke-width="'+(k==='mixed'?.72:1.05)+'"/><path d="M'+pt(88,j*t)+' L'+pt(j%6?92:98,j*t)+'" stroke="currentColor"/></g>')
  }
  el('iris').innerHTML='<g fill="none" stroke="currentColor" stroke-width=".6"><circle r="88"/><circle r="39"/><circle r="35" stroke-dasharray="1 2"/></g>'+segments.join('')+
    '<text text-anchor="middle" y="4" font-size="26" font-style="italic">1 / 12</text><text text-anchor="middle" y="16" font-size="7" letter-spacing=".9">CURRENT</text>'
}
function init(panelName,initial=0) {
  panel=panelName
  document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.panel===panel))
  el('scenario').textContent=demo[panel]
  el('example').innerHTML=presets[panel].map(([title,s])=>'<option value="'+s+'">'+title+'</option>').join('')+'<option disabled value="">Custom order</option>'
  el('omit').innerHTML='<option value="B">All checks on</option>'+[...fields(panel)].filter(k=>all[panel]['B-'+k]).map(k=>'<option value="B-'+k+'">Omit '+names[k].toLowerCase()+'</option>').join('')
  el('unguard').checked=false
  el('toggle').hidden=panel==='extension'
  el('rank').max=countOrders()
  el('maxOrder').textContent='/ '+fmt(countOrders())
  loadOrder(presets[panel][initial][1])
}
function loadOrder(s) {
  if(!legal(panel,s)) throw Error('Invalid schedule '+s)
  order=s
  el('rank').value=address(panel,s)+1
  el('example').value=presets[panel].some(([,o])=>o===s)?s:''
  loadTraces(true)
}
function loadTraces(atEnd=false){
  pause()
  variants=['A',el('omit').value,el('unguard').checked?'C-off':'C']
  frames=variants.map(key=>trace(panel,order,key))
  last=frames[0].length-1
  if(atEnd) step=last
  el('track').dataset.steps=String(last)
  el('track').style.setProperty('--steps',last)
  el('track').innerHTML=[...order.slice(offset())].map((t,i)=>{
    const old=origin(t)===1
    return '<button data-step="'+(i+1)+'" class="'+(old?'old':'fresh')+'" aria-label="Slot '+(i+1)+' '+names[t.toUpperCase()]+' for Eye'+(old?'':' color')+'"><small>'+String(i+1).padStart(2,'0')+' · '+(old?'Eye':'Eye color')+'</small>'+names[t.toUpperCase()]+'</button>'
  }).join('')
  evidence()
  render()
}
function pause(){
  clearInterval(timer)
  timer=null
  el('play').textContent=step>=last?'▶ Replay':'▶ Play'
}
function seek(n){
  pause()
  step=Math.max(0,Math.min(n,last))
  render()
}
function render(){
  el('counter').textContent=step+' / '+last
  el('prev').disabled=el('reset').disabled=step===0
  el('next').disabled=step===last
  el('play').textContent=timer?'Ⅱ Pause':step===last?'▶ Replay':'▶ Play'
  for(const b of el('track').children){
    const n=Number(b.dataset.step)
    b.setAttribute('aria-pressed',n===step)
    b.classList.toggle('future',n>step)
  }
  const {token}=frames[0][step]
  el('explain').textContent=step===0?'Eye color is now active. All fields start empty.':
    (origin(token)===1?'Old':'Current')+' '+names[token.toUpperCase()].toLowerCase()+' slot · '+(token==='p'?'A preview can arrive only if its request was sent.':token.toUpperCase()==='R'?'Accepted results select an item and request its preview.':'Each desk decides whether to write this reply.')
  el('desks').innerHTML=frames.map((f,i)=>{
    const key=variants[i], arm=key[0], {state,cost,action}=f[step]
    const vector=terminal(state,panel), result=verdict(vector)
    const changed=action==='+' && origin(token)===1
    const detail=action==='.'?'No request issued':action==='-'?'Rejected old reply':action==='+'?
      (changed?'Wrote obsolete data':'Wrote current data'):'Waiting for replies'
    const cells=[...fields(panel)].map(k=>{
      const reply=state[k], old=reply?.rev===1
      return '<div class="field '+(old?'expired':'')+(action==='+'&&token.toUpperCase()===k?' touched':'')+'"><span>'+ (k==='R'?'Top result':names[k])+'</span><b>'+display(state,k)+'</b><small class="'+(old?'old':'fresh')+'">'+(reply?(old?'old':'new'):'—')+'</small></div>'
    }).join('')
    return '<article data-variant="'+key+'"><div class="row space cardhead"><h3><em>'+arm+'</em>'+orderNames[arm]+'</h3><span class="status '+(tones[result]||'')+'">'+labels[result]+'</span></div>'+
    '<div class="search"><span aria-hidden="true"></span>'+state.text+'<small>'+state.url+'</small></div>'+cells+
    '<div class="decision '+(changed?'old':action==='+'||action==='-'?'fresh':'')+'">'+detail+'</div>'+
    '<div class="counts"><span>Requests <b>'+cost.requests+'</b></span><span>Writes <b>'+cost.writes+'</b></span><span>Stale <b class="'+(cost.staleWrites?'old':'')+'">'+cost.staleWrites+'</b></span><span>Checks <b>'+cost.checks+'</b></span></div></article>'
  }).join('')
}
function witness(v) {
  return [...fields(panel)].map((k,i)=>v[i]==='2'?k.toLowerCase()+k:k+k.toLowerCase()).join('')
}
function evidence(){
  const [a,b,c]=active()
  const n=a.total, width=fields(panel).length
  const badB=variants[1]!=='B', badC=variants[2]!=='C'
  el('restore').disabled=!badB&&!badC
  const local=variants[1].slice(2)
  let statement
  if(badB && !b.unsafe){
    const reason=local==='P'?'Rejected results never launch the old preview.':'Both results replies arrive while current.'
    statement=reason+' Omitting B’s '+names[local].toLowerCase()+' check leaves the screen unchanged in this panel and reduces checks per order from '+all[panel].B.checks/n+' to '+b.checks/n+'.'
    if(local==='P')statement+=' <button id="carry" class="text">Test it with a preview in flight ↗</button>'
  }else if(badB){
    statement='Without the '+names[local].toLowerCase()+' check, B allows an obsolete write in '+fmt(b.unsafe)+' orders. It ends incorrectly in <b>'+fmt(n-b.correct)+' of '+fmt(n)+'</b> orders.'
  }else if(badC){
    statement='B checks '+b.checks/n+' replies per order and keeps every field fresh.'
  }else{
    statement='B and C agree at every step. Each checks '+b.checks/n+' replies. '+
      (panel==='extension'?'Suggestions add a fifth local decision to B. C uses its existing gate.':'B distributes this rule across four handlers. C applies it in one place.')
  }
  if(badC)statement+=' With the gate disabled, C performs '+c.checks/n+' checks and behaves like A. It ends correctly in '+fmt(c.correct)+' of '+fmt(n)+' orders.'
  el('insight').innerHTML=statement
  el('population').textContent=fmt(n)+' orders · '+width+' fields'
  el('readout').textContent='A finishes correctly in '+fmt(a.correct)+' of '+fmt(n)+' orders ('+percent(a.correct/n)+'). Its screen accepts obsolete data in every order. '+(badB||badC?'The chart includes the selected omissions.':'B and C prevent every obsolete write.')
  el('chart').innerHTML='<div class="chartrow cap"><span>Policy</span><span>Final screen</span><span>Current</span><span>Mixed</span><span>All old</span><span>Ever stale</span></div>'+active().map((r,i)=>{
    const key=variants[i], k=key[0], arm=key==='C-off'?'C · Gate off':key.length>1?'B · No '+local:k+' · '+orderNames[k]
    return '<div class="chartrow"><b>'+arm+'</b><div class="stack" aria-hidden="true">'+['correct','mixed','stale'].map(k=>'<i class="'+tones[k]+'" style="width:'+100*r[k]/n+'%"></i>').join('')+'</div>'+
      ['correct','mixed','stale','unsafe'].map(k=>'<span data-label="'+(labels[k]||'Ever stale')+'">'+fmt(r[k])+'</span>').join('')+'</div>'
  }).join('')
  el('originKey').textContent='Read each pattern from left to right. '+[...fields(panel)].map(k=>names[k]).join(' · ')+'. 1 = Eye, 2 = Eye color. The number below counts matching schedules.'
  const current=terminal(frames[0][last].state,panel)
  el('patterns').innerHTML=Object.entries(a.histogram).sort().map(([v,num])=>
    '<button data-vector="'+v+'" aria-pressed="'+(v===current)+'" aria-label="Replay '+v+', '+fmt(num)+' orders">'+
    [...v].map(d=>'<i class="'+(d==='1'?'old':'fresh')+'">'+d+'</i>').join('')+'<small>'+fmt(num)+'</small></button>').join('')
  const metrics=[['requests','Requests'],['writes','Writes'],['staleWrites','Stale writes'],['checks','Checks'],['skipped','Skipped slots'],['sites','Policy sites']]
  el('ledger').innerHTML='<table><thead><tr><th>Per order</th>'+variants.map(key=>'<th>'+key+'</th>').join('')+'</tr></thead><tbody>'+
   metrics.map(([k,title])=>'<tr><th>'+title+'</th>'+active().map((r,i)=>'<td>'+(k==='sites'?[0,width-Number(badB),Number(!badC)][i]:r[k]/n)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
  el('costNote').textContent=badB||badC?'A missing check can lower the cost of a callback by weakening its guarantee. Restore both protections to compare implementations at equal reliability.':
    'With all guards in place, B and C do equal work on these counters. C centralizes the freshness decision. Removing that one gate would expose every handler.'
  showCosts()
}
const sliders=[...document.querySelectorAll('.weights input')]
function showCosts(){
  const [q,w,g]=sliders.map(input=>{
    input.nextElementSibling.textContent=input.value
    return input.valueAsNumber
  })
  const cost=r=>(q*r.requests+w*r.writes+g*r.checks)/r.total
  const totals=active().map(cost)
  const longest=Math.max(1,...totals)
  el('costBars').innerHTML=totals.map((t,i)=>'<div><span>'+variants[i]+'</span><span class="rule"><i style="width:'+100*t/longest+'%"></i></span><output>'+t+'</output></div>').join('')
  const a=all[panel].A,b=all[panel].B
  const saving=cost(a)-cost(b)
  const avoided=(a.requests-b.requests)/a.total
  const writes=(a.writes-b.writes)/a.total
  const limit=b.checks/b.total
  const note=variants[1]!=='B'||variants[2]!=='C'?'Bars include the selected omissions. This threshold describes intact B and C. ':''
  el('balance').textContent=note+'With all guards intact, B and C each '+(saving===0?'tie A':(saving>0?'save ':'spend ')+Math.abs(saving)+' cost unit'+line(Math.abs(saving))+(saving>0?' per order against A':' more per order than A'))+
    '. They break even when '+limit+' checks cost as much as '+(avoided?'one request and ':'')+writes+' writes.'
}
for (const slider of sliders) slider.oninput=showCosts
el('resetWeights').onclick=()=>{
  for (const slider of sliders) slider.value=slider.defaultValue
  showCosts()
}
function showTrap(){
  init('preview')
  el('omit').value='B-P'
  loadTraces()
  el('replay').scrollIntoView()
}
el('tabs').onclick=e=>{if(e.target.dataset.panel)init(e.target.dataset.panel)}
el('track').onclick=e=>{const b=e.target.closest('button');if(b)seek(Number(b.dataset.step))}
el('play').onclick=()=>{
  if(timer){pause();return}
  if(step===last)step=0
  timer=setInterval(()=>{step++; if(step===last)pause();render()},1100)
  render()
}
el('next').onclick=()=>seek(step+1)
el('prev').onclick=()=>seek(step-1)
el('reset').onclick=()=>seek(0)
el('example').onchange=e=>loadOrder(e.target.value)
el('address').onsubmit=e=>{e.preventDefault();loadOrder(address(panel,el('rank').valueAsNumber-1))}
el('shuffle').onclick=()=>loadOrder(address(panel,(address(panel,order)+1877)%countOrders()))
el('omit').onchange=el('unguard').onchange=()=>loadTraces()
el('restore').onclick=()=>{el('omit').value='B';el('unguard').checked=false;loadTraces()}
el('trap').onclick=showTrap
el('insight').onclick=e=>{if(e.target.id==='carry')showTrap()}
el('patterns').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  loadOrder(witness(b.dataset.vector))
  el('replay').scrollIntoView()
}
function scale(){
  const n=BigInt(el('n').value)
  let orders=1n
  for(let i=2n;i<=2n*n;i++) orders*=i
  orders/=4n
  const fraction=3n*2n**(n-2n)
  el('size').textContent=String(n)
  el('totals').innerHTML=[
    ['Potential orders',fmt(orders),'(2n)! / 4'],
    ['Final patterns in A',fmt(2n**n),'2ⁿ · B and C always have 1'],
    ['A ends current','1 in '+fmt(fraction),'1 / (3 × 2ⁿ⁻²)']
  ].map(([k,v,m])=>'<div><small>'+k+'</small><strong>'+v+'</strong><span>'+m+'</span></div>').join('')
  el('scaleNote').textContent=(n===4n||n===5n?'Exhaustively checked. ':'Formula only. ')+'With '+n+' fields and one preview dependency per search, '+fmt(orders/fraction)+' orders end current in A. Every order ends current in B and C. These counts describe schedules, not the time required to reason about them.'
}
function documentation(){
  el('chains').innerHTML=['rpRP','rRpP','rRPp','RPrp','RrPp','RrpP'].map(s=>{
    const current=s.indexOf('R')>s.indexOf('r') && s.indexOf('P')>s.indexOf('p')
    return '<div>'+[...s].map(k=>'<b class="'+(origin(k)===1?'old':'fresh')+'">'+k.toUpperCase()+(origin(k)===1?'₁':'₂')+'</b>').join('<span>→</span>')+'<small class="'+(current?'fresh':'')+'">'+(current?'Both new ✓':s.indexOf('R')<s.indexOf('r') && s.indexOf('P')<s.indexOf('p')?'Both old':'Split')+'</small></div>'
  }).join('')
  const sum=xs=>xs.reduce((a,b)=>a+b,0)
  const trials=Object.values(all).flatMap(a=>Object.values(a))
  const stats=[[sum(Object.values(all).map(a=>a.A.total)),'Potential orders'],[sum(trials.map(r=>r.total)),'Executions with fault tests'],[trials.length*archive.columns,'Numeric predictions matched']]
  el('stats').innerHTML=stats.map(([n,label])=>'<div><strong>'+fmt(n)+'</strong><span>'+label+'</span></div>').join('')
  el('seal').textContent='Frozen '+archive.lock.utc.replace('T',' ').replace('Z',' UTC')+' · First run '+archive.receipt.started.slice(11,-1)+' UTC · SHA-256 '+archive.lock.seal
}
el('n').oninput=scale
drawIris()
documentation()
scale()
init('overlap')
