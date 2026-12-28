'use strict'
;(()=>{
const $=id=>document.getElementById(id)
const R=window.E01
const titles=['Final value','Publications','Snapshots','Full audit']
const names=['Current value','Publications','Snapshots','Value + closed flag','Full prefix']
const num=x=>x.toLocaleString('en-US')
const f=x=>Math.abs(x)<1e-9?'0.000':x.toFixed(3)
const pct=x=>x===0?'0%':x<.0001?(100*x).toPrecision(2)+'%':(100*x).toFixed(2)+'%'
const plural=(v,s)=>num(v)+' '+s+(v===1?'':'s')
const use=(id,html)=>{$(id).innerHTML=html}
const set=(id,txt)=>{$(id).textContent=txt}
const buttons=(id,labels,action)=>{
  $(id).replaceChildren()
  labels.forEach((label,i)=>{
    const b=document.createElement('button')
    b.textContent=label;b.type='button';b.onclick=()=>action(i);$(id).append(b)
  })
}
function pressed(id,index){
  ;[...$(id).children].forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
}
const symbol=(ch,order=false)=>ch==='0'?(order?'×':'–'):ch
const chars=(s,input=false)=>s?[...s].map(c=>symbol(c,input)).join(' '):'None'
const chips=(s,input=false)=>s?[...s].map(c=>'<span class="'+(c==='0'&&input?'close':'')+'">'+symbol(c,input)+'</span>').join(''):'<span class="empty">No publications</span>'
const get=(n,m)=>R.cells.find(c=>c.n===n&&c.mode===m)
const read=(row,n,v)=>v===0?row.at(-1):v===1?row.slice(n,-n):v===2?row.slice(-n):row.slice(0,n)
const priors=['uniform','early','late']
let n=8,mode='seal',prior=0,view=1,kind=0,summary=2,rank=0,example=0
let cell,stats,groups=[],tiles=[],aIndex,bIndex,matchedPairs=[]
let hover=-1
function artwork(){
  use('rosette',Array.from({length:16},(_,i)=>'<ellipse cy="-9" rx="3" ry="10.7" transform="rotate('+i*22.5+')" stroke="currentColor" stroke-width=".85" fill="none"/>').join(''))
  let d=''
  for(let i=0;i<64;i++){
    const y=5+i*1.61,y2=14+(i%8)*12
    d+='<path d="M2 '+y+' C75 '+y+' 60 '+y2+' 99 '+y2+' S140 56 174 56" fill="none" stroke="currentColor" stroke-opacity=".53" stroke-width=".65"/>'
  }
  use('seal',d+'<circle cx="174" cy="56" r="3" fill="currentColor"/><circle cx="174" cy="56" r="21" fill="none" stroke="currentColor" stroke-width=".65"/><text x="174" y="94" text-anchor="middle" fill="currentColor" font-family="Georgia" font-style="italic" font-size="16">E01</text>')
}
function refresh(follow=false,prefer){
  const anchor=follow?groups[rank]?.ids[aIndex]:null
  cell=get(n,mode);stats=cell.metrics[priors[prior]]
  const lookup=new Map(),flag=mode==='open'?String(n):'0'
  cell.rows.forEach((row,idx)=>{
    const key=read(row,n,view)
    const j=row.indexOf(flag),mass=prior===0?1:2**(prior===1?n-1-j:j)
    if(!lookup.has(key))lookup.set(key,{key,mass:0,ids:[]})
    const g=lookup.get(key);g.ids.push(idx);g.mass+=mass
  })
  groups=Array.from(lookup.values()).sort((a,b)=>b.mass-a.mass||(a.key<b.key?-1:a.key>b.key?1:0))
  const m=stats.views[view]
  if(m.groups!==groups.length||stats.mass!==groups.reduce((x,g)=>x+g.mass,0))throw Error('Record count mismatch')
  pressed('size',n-3);pressed('mode',Number(mode==='seal'));pressed('prior',prior);pressed('views',view)
  stats.views.forEach((v,i)=>{$('views').children[i].innerHTML='<strong>'+titles[i]+'</strong><small>'+num(v.groups)+'</small>'})
  const open=mode==='open',marked=open?'revision '+n:'the close'
  set('scenario',(open?'Revisions 1–'+n+'. Each new high appears immediately.':'Revisions 1–'+(n-1)+'. Each new high appears until × closes the display.')+' '+(prior===0?'All orders are equally likely.':'Earlier|Later'.split('|')[prior-1]+' positions of '+marked+' carry more weight.'))
  set('base',n===7&&open&&prior===0?'S03 · Known example':n===8?'E01 · Forecast size':'E01 · Size sweep')
  use('heading',num(cell.rows.length)+' orders <i>→</i> '+plural(m.groups,'answer'))
  set('hy',f(m.h)); $('bar').style.width=Math.min(100,100*m.h/stats.views[3].h)+'%'
  set('retained',f(stats.views[3].h)+' bits in the order');set('residual',f(m.lost)+' left unknown')
  set('interpret',[
    open?'Every order ends on '+n+'. The final display alone tells us nothing about the arrival order.':'Keep only the ending. A close may freeze any revision or leave the screen blank.',
    'Keep only the changes a reader saw. Orders merge when they publish the same values, even at different times.',
    'Keep the display after every event. Repeated values reveal when an arrival left the screen unchanged.',
    'Keep every arrival in order. Each answer identifies one input exactly, even if its display never changed.'
  ][view])
  const curr=anchor!=null?read(cell.rows[anchor],n,view):prefer
  const chosen=curr!=null?groups.findIndex(g=>g.key===curr):-1
  const fallback=view===1?groups.findIndex(g=>g.key.length>=2&&g.ids.length>1):-1
  hover=-1;$('tooltip').hidden=true
  setRank(chosen>=0?chosen:Math.max(0,fallback),anchor)
  probes()
  showProof()
}
function setRank(j,anchor=null){
  rank=Math.max(0,Math.min(groups.length-1,j))
  const g=groups[rank],count=g.ids.length
  aIndex=anchor==null?0:Math.max(0,g.ids.indexOf(anchor))
  bIndex=aIndex===count-1?0:count-1
  for(const id of ['group','rank']){
    $(id).max=groups.length;$(id).value=rank+1;$(id).disabled=groups.length===1
  }
  $('rank').setAttribute('aria-valuetext','Answer '+(rank+1)+' of '+groups.length)
  $('prev').disabled=!rank;$('nextGroup').disabled=rank===groups.length-1
  use('answer',chips(g.key,view===3))
  set('mass',plural(count,'order')+' · '+pct(g.mass/stats.mass)+' probability')
  draw();compare()
}
function compare(){
  const group=groups[rank],N=group.ids.length
  const indexes=N===1?[aIndex]:[aIndex,bIndex]
  const rows=indexes.map(i=>cell.rows[group.ids[i]])
  const parts=rows.map(row=>[row.slice(0,n),row.slice(-n)])
  let split=0
  if(N>1)while(split<4&&read(rows[0],n,split)===read(rows[1],n,split))split++
  const diff=(k,i)=>N>1&&parts[0][k][i]!==parts[1][k][i]
  const line=(s,k)=>'<div class="seq" style="--n:'+n+'"><span>'+['Arrival','Display'][k]+'</span>'+[...s].map((ch,i)=>{
    let cl=diff(k,i)?'change':k===0&&ch==='0'?'close':k===1&&ch===(s[i-1]??'0')?'dim':''
    return '<span class="event '+cl+'">'+symbol(ch,k===0)+'</span>'
  }).join('')+'</div>'
  use('traces',parts.map(([x,y],i)=>'<div class="trace"><span class="micro">'+(i?'B':'A')+' &nbsp; / &nbsp; Order '+num(group.ids[indexes[i]]+1)+'</span>'+line(x,0)+line(y,1)+'</div>').join('')+
   (N===1?'<div class="trace"><p>This answer identifies a unique event order. Select a coarser view or a larger group to find a pair.</p></div>':''))
  $('another').disabled=N<=2
  $('another').hidden=N===1
  $('split').hidden=view===0&&N===1
  $('split').onclick=()=>{view=N===1?view-1:split;refresh(true);$('views').scrollIntoView({block:'nearest'})}
  set('split',N===1?'Coarser record ↑':'Separate with '+titles[split].toLowerCase()+' ↑')
  set('comparison',N===1?'Orders are numbered in digit order, with × first. A dash marks a blank display.':
    'Rust marks different steps. Both orders share the selected answer. '+(split===3?'Only the full audit distinguishes them.':split===2?'Snapshots separate them because the displays differ in timing.':'Their endings agree, but the sequences of published revisions differ.'))
}
function draw(){
  if(!groups.length)return
  const canvas=$('map'),w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const scale=Math.min(window.devicePixelRatio||1,2)
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  }
  const ctx=canvas.getContext('2d')
  ctx.setTransform(scale,0,0,scale,0,0)
  ctx.fillStyle='#fcf8ef';ctx.fillRect(0,0,w,h)
  const cumulative=[0]
  for(const g of groups)cumulative.push(cumulative.at(-1)+g.mass)
  tiles=[]
  // Bisect at a prefix of the descending masses nearest half the area.
  function split(i,j,x,y,dx,dy){
    if(j===i+1){tiles.push({x,y,dx,dy});return}
    const start=cumulative[i],total=cumulative[j]-start,target=start+total/2
    let a=i+1,b=j-1
    while(a<b){const k=(a+b)>>1;if(cumulative[k]<target)a=k+1;else b=k}
    if(a>i+1&&target-cumulative[a-1]<cumulative[a]-target)a--
    const r=(cumulative[a]-start)/total
    if(dx>=dy){split(i,a,x,y,dx*r,dy);split(a,j,x+dx*r,y,dx*(1-r),dy)}
    else {split(i,a,x,y,dx,dy*r);split(a,j,x,y+dy*r,dx,dy*(1-r))}
  }
  split(0,groups.length,0,0,w,h)
  const palette=['#144d49','#19605b','#27726a','#387f74','#599587','#7ba89b','#94b8ab','#b3d0bf','#d0dfcb']
  const max=groups[0].mass,min=groups.at(-1).mass,span=Math.log(max/min)||1
  for(const [i,{x,y,dx,dy}] of tiles.entries()){
    const g=groups[i],small=Math.min(dx,dy)
    const k=Math.max(0,Math.min(8,Math.round(Math.log(max/g.mass)/span*7)))
    const gap=Math.min(small*.13,small>12?1.8:.55)
    ctx.fillStyle=i===rank?'#b43b22':palette[k]
    ctx.fillRect(x+gap/2,y+gap/2,dx-gap,dy-gap)
    if(small<18||dx<31)continue
    const label=g.key?[...g.key].map(c=>symbol(c,view===3)).join('·'):'∅'
    const px=Math.min(34,Math.floor(dy*.45),Math.floor(dx/(label.length*.59+1.2)))
    if(px<11)continue
    ctx.save();ctx.beginPath();ctx.rect(x+1,y+1,dx-2,dy-2);ctx.clip()
    ctx.fillStyle=i===rank||k<4?'#fffcf1':'#092d26'
    ctx.textAlign='center';ctx.textBaseline='middle'
    const second=dy>=60&&dx>=70
    ctx.font=px+'px Georgia,serif'
    ctx.fillText(label,x+dx/2,y+dy/2-(second?8:0),dx-8)
    if(second){ctx.font='11px ui-monospace,monospace';ctx.fillText(pct(g.mass/stats.mass),x+dx/2,y+dy/2+px/2+6)}
    ctx.restore()
  }
  const t=tiles[rank]
  if(t.dx<8||t.dy<8){
    ctx.beginPath();ctx.arc(t.x+t.dx/2,t.y+t.dy/2,5,0,Math.PI*2)
    ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.fillStyle='#b43b22';ctx.fill();ctx.stroke()
  }
  canvas.setAttribute('aria-label',plural(groups.length,'answer')+' grouped by '+titles[view]+'. Use the answer rank controls to inspect every tile.')
}
function point(event){
  const box=$('map').getBoundingClientRect()
  const x=event.clientX-box.left,y=event.clientY-box.top
  return {x,y,i:tiles.findIndex(t=>x>=t.x&&x<t.x+t.dx&&y>=t.y&&y<t.y+t.dy)}
}
function bindAtlas(){
  buttons('size',[3,4,5,6,7,8],i=>{n=3+i;example=0;refresh()})
  buttons('mode',['Open','Closing'],i=>{mode=i?'seal':'open';refresh()})
  buttons('prior',['Uniform','Early','Late'],i=>{prior=i;refresh(true)})
  buttons('views',titles,i=>{view=i;refresh(true)})
  $('map').addEventListener('click',ev=>{const t=point(ev);if(t.i>=0)setRank(t.i);$('tooltip').hidden=true})
  $('map').addEventListener('pointermove',ev=>{
    if(ev.pointerType==='touch')return
    const {x,y,i}=point(ev),tip=$('tooltip');if(i<0)return
    if(i!==hover||tip.hidden){
      hover=i;const g=groups[i]
      set('tooltip',chars(g.key,view===3)+' · '+plural(g.ids.length,'order')+' · '+pct(g.mass/stats.mass));tip.hidden=false
    }
    tip.style.left=Math.max(0,Math.min(x+12,$('map').clientWidth-tip.offsetWidth))+'px'
    tip.style.top=(y<48?y+8:y-tip.offsetHeight-7)+'px'
  })
  $('map').addEventListener('pointerleave',()=>{$('tooltip').hidden=true})
  new ResizeObserver(draw).observe($('mapbox'))
  $('rank').oninput=ev=>setRank(Number(ev.target.value)-1)
  $('group').onchange=ev=>setRank(Math.round(Number(ev.target.value)||1)-1)
  $('group').onkeydown=ev=>{if(ev.key==='Enter')ev.target.blur()}
  $('prev').onclick=()=>setRank(rank-1)
  $('nextGroup').onclick=()=>setRank(rank+1)
  $('another').onclick=()=>{
    const len=groups[rank].ids.length
    aIndex=(aIndex+1)%len;bIndex=(bIndex+Math.max(1,Math.floor(len*.37)))%len
    if(bIndex===aIndex)bIndex=(aIndex+1)%len
    compare()
  }
  $('reset').onclick=()=>{n=8;mode='seal';prior=0;view=1;kind=0;summary=2;example=0;refresh(false,'67')}
}

function probes(){
  const list=cell.probes.slice(kind*5,kind*5+5),p=list[summary],w=p.witness
  pressed('branch',kind);pressed('memory',summary)
  set('probecontext',n+' events · '+(mode==='seal'?'Closing':'Open')+' · All prefixes')
  list.forEach((g,i)=>{
    $('memory').children[i].innerHTML='<span>'+names[i]+'</span><span>'+num(g.ambiguous)+' / '+num(g.buckets)+'</span>'
  })
  const heading='<span class="kicker">'+(w?'Shortest counterexample':'All next decisions agree')+'</span>'
  if(w){
    const row=(s,output,id)=>'<div><div class="label">'+id+' &nbsp; / &nbsp; Arrivals so far</div><div class="tokens">'+chips(s,true)+' &nbsp; '+(kind?'withdraw':'then '+symbol(w.next,true))+' → <span class="decision">'+symbol(output)+'</span></div></div>'
    const seen=s=>{
      let max=0,closed=false,seq='',snap=''
      for(const ch of s){if(ch==='0')closed=true;if(!closed&&+ch>max){max=+ch;seq+=ch}snap+=max}
      return [String(max),'['+chars(seq)+']','['+chars(snap)+']',max+(closed?' · closed':' · open'),s][summary]
    }
    const takeaway=kind?'The highest revision can hide a different runner-up. Removing it needs information that this record omitted.':
      'One display has closed. The other still accepts a new high. Keeping the current value and one open-or-closed flag resolves every ordinary arrival here.'
    use('witness',heading+'<h3>Both remember <i>'+seen(w.a)+'</i></h3><div class="duo">'+row(w.a,w.ya,'A')+row(w.b,w.yb,'B')+'</div><p>'+takeaway+'</p>')
  }else{
    const why=kind?'The full prefix identifies every revision still eligible after the withdrawal.':
      summary===4?'The full prefix contains the current maximum and any close. More compact summaries can also be sufficient.':
      mode==='open'?'The display remains open. Its current value is enough to decide whether the next revision sets a new high.':
      summary===3?'Keep the current maximum and a single flag. When closed, hold the value. When open, display any higher arrival. Now try withdrawing the leader.':
      'At this size too few events remain to expose a difference. Try four or more events with a close.'
    use('witness',heading+'<h3>No conflict in <i>'+num(p.tests)+'</i> probes</h3><p>'+why+'</p>')
  }
  set('probefoot','Grouped '+num(p.tests)+' legal next steps by prefix length, memory and common next event. A group is ambiguous if two prefixes would require different outputs. These are unweighted counts. Withdrawal is allowed once on an open, nonempty display.')
}
function bindProbe(){
  buttons('branch',['Next arrival','Withdraw leader'],i=>{kind=i;probes()})
  buttons('memory',names,i=>{summary=i;probes()})
  $('preset').onclick=()=>{n=8;mode='seal';kind=0;summary=2;example=0;refresh()}
}
function showProof(){
  const open=get(n,'open'),closed=get(n,'seal')
  if(matchedPairs[n]==null)matchedPairs[n]=new Map(closed.rows.map(row=>[row.slice(0,n),row]))
  if(!example){
    const wanted=n>3?'2'+n:'1'+n
    example=1+open.rows.findIndex(r=>r.startsWith(wanted))
  }
  const row=open.rows[example-1],corresponding=matchedPairs[n].get(row.slice(0,n).replace(String(n),'0'))
  $('pair').max=open.rows.length;$('pair').value=example
  set('pairid',num(example)+' / '+num(open.rows.length))
  function pair(title,s){
    return '<div><span>'+title+'</span><div class="tokens">'+chips(s.slice(0,n),true)+' → '+chips(s.slice(n,-n))+'</div></div>'
  }
  use('mirror',pair('Open',row)+pair('Closing',corresponding))
  const a=open.metrics[priors[prior]].views,b=closed.metrics[priors[prior]].views
  use('invariant','<span class="kicker">'+n+' events · '+['Uniform','Early','Late'][prior]+' weights</span><h3>'+f(a[1].h)+' bits <i>in both</i></h3><p>Each rule gives '+num(a[1].groups)+' publication sequences. Snapshot entropy changes from '+f(a[2].h)+' to '+f(b[2].h)+' bits. The snapshots lose '+f(a[2].h-b[2].h)+' bits about the timing of the close.</p>')
}
function audit(){
  const a=get(8,'open').metrics,b=get(8,'seal').metrics
  const x=a.uniform.views,y=b.uniform.views
  const checks=[
    ['Each finer view preserves or adds information','All 144 readings checked'],
    ['Mirrored weights preserve input entropy and group counts','12 configurations'],
    ['Open has 1, 128, 1,430 and 40,320 groups','Both modes matched counts'],
    ['Faulty writes pass more endings than histories','Open · 5,040 endings, 1 history for regressions'],
    ['Shortest failures need two prior events','Sizes 4–8 · 2 events'],
    ['Open publications · 5.05–5.40 bits',f(x[1].h)+' bits'],
    ['Closing adds 0.15–1.10 publication bits',f(y[1].h-x[1].h)+' bits added'],
    ['Closing snapshots · 500–1,250 answers',num(y[2].groups)+' answers'],
    ['Open · late minus early adds 1.60–3.40 publication bits',f(a.late.views[1].h-a.early.views[1].h)+' bits'],
    ['Closing · early minus late adds ≥ 0.65 final bits',f(b.early.views[0].h-b.late.views[0].h)+' bits'],
    ['Closing · snapshots add 0.65–2.20 bits over publications',f(y[2].h-y[1].h)+' bits'],
    ['Closing · publications leave 55–70% of input entropy unresolved',pct(y[1].lost/y[3].h)+' unresolved']
  ]
  set('verdict',R.scores.filter(p=>p.pass).length+' of 12 frozen criteria held. Five check the rules and controls. Six of seven new numerical predictions held at eight events. Results below stay fixed while you explore the atlas.')
  use('ledger',R.scores.map(({id,pass},i)=>'<div class="item '+(pass?'':'miss')+'"><small>'+id+'</small><span>'+checks[i][0]+'</span><small>'+checks[i][1]+'</small><small class="'+(pass?'pass':'miss')+'">'+(pass?'Held':'Miss')+'</small></div>').join(''))
  set('digest',R.seal)
  $('download').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(R)+'\n'],{type:'application/json'}))
    a.download='cape-e01-results.json';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),2500)
  }
}
try{
  if(!R||R.cells.length!==12)throw Error('The experiment records are missing.')
  artwork();bindAtlas();bindProbe()
  $('pair').oninput=ev=>{example=Number(ev.target.value);showProof()}
  $('pairnext').onclick=()=>{example=(example+Math.ceil(cell.rows.length*.381966)-1)%cell.rows.length+1;showProof()}
  audit();refresh(false,'67')
}catch(err){
  $('problem').hidden=false
  set('problem','Unable to load the study. '+err.message)
  throw err
}
})()
