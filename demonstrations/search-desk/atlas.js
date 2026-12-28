// No timers, live requests or sampling. Point i always means replay order i+1.
const get=id=>document.getElementById(id)
const num=x=>x.toLocaleString('en-US')
const pct=(a,b)=>(100*a/b).toFixed(1).replace(/\.0$/,'')+'%'
const pair=x=>String(x).padStart(2,'0')
const colors=['#006653','#c3922f','#d16131','#ad3522','#6b2030']
const cached=new Map()
function dataset(key){
  if(!cached.has(key))cached.set(key,atlasRows(key))
  return cached.get(key)
}
const baseline=dataset('A'), groups=atlasLayout(baseline)
const allIDs=baseline.map((_,i)=>i)
const restored=groups[0].indices
const lastOnly=restored.filter(i=>baseline[i].exposed===7)
const lookup=[]
groups.forEach((g,n)=>g.indices.forEach((id,i)=>{lookup[id]={...g.dots[i],n}}))
if(baseline.length!==10080||restored.length!==840||lastOnly.length!==534)throw Error('Atlas population changed')
let policy='A',lens='end',scope='all',chosen=lastOnly[0]
const type=()=>policy[0]
const cohort=()=>scope==='all'?allIDs:scope==='last'?lastOnly:groups[scope].indices
const measure=row=>lens==='end'?row.masks[8]:Math.ceil(row.exposed/2)
const angle=(r,a)=>[350+r*Math.sin(a),350-r*Math.cos(a)]
const contexts={A:'All callbacks write',B:'Each handler checks the revision',C:'One gate checks the revision'}
const labelFor=p=>p==='C-off'?'C · Gate disabled':p.length>1?'B · '+names[p[2]]+' unchecked':({A:'A · No guards',B:'B · Local guards',C:'C · Shared gate'})[p]
const policyNames=['A','B','C']
const tagFor=k=>origin(k)===1?'Eye':'Eye color'
const noteFor=p=>p==='B-P'?'The old preview was never issued. This timing cannot expose the missing check.':p==='C-off'?'Disabling the common gate makes every callback behave like A.':p[0]==='B'&&p.length>1?'Only '+names[p[2]].toLowerCase()+' can now accept an obsolete reply.':contexts[p]+'.'
const ring=get('ring')
const canvas=get('plot')
function pos(el,x,y) {
  el.style.left=x/7+'%'
  el.style.top=y/7+'%'
}
function numberButtons(){
  groups.forEach((g,n)=>{
    const b=document.createElement('button')
    b.type='button'
    b.textContent=pair(n+1)
    const old=[...g.base].map((digit,i)=>digit==='1'?names['RFCP'[i]]:'').filter(Boolean)
    b.title='Sector '+pair(n+1)+' · '+num(g.indices.length)+' orders · '+(old.length?'Old in A: '+old.join(', '):'All current in A')
    b.setAttribute('aria-label',b.title)
    pos(b,...angle(325,(g.start+g.end)/2))
    b.onclick=()=>focusGroup(scope===n?'all':n)
    ring.appendChild(b)
  })
}

function draw(){
  const ctx=canvas.getContext('2d')
  const rows=dataset(policy), active=new Set(cohort())
  ctx.setTransform(2,0,0,2,0,0)
  ctx.clearRect(0,0,700,700)
  // One circle for each order. Pack the same locations for every policy.
  const buckets=colors.map(()=>new Path2D()), dim=new Path2D()
  for(const [n,g] of groups.entries()){
    const on=scope==='all'||scope===n||scope==='last'&&n===0
    const mid=(g.start+g.end)/2
    const button=ring.children[n]
    button.setAttribute('aria-pressed',scope===n||scope==='last'&&n===0)
    ctx.lineWidth=scope!=='all'&&on?3:1
    ctx.strokeStyle=on?'#5a382e':'#d5c0a8'
    ctx.beginPath()
    ctx.arc(350,350,296,g.start-Math.PI/2+.006,g.end-Math.PI/2-.006)
    ctx.stroke()
    ctx.lineWidth=1
    ctx.beginPath()
    ctx.moveTo(...angle(294,mid));ctx.lineTo(...angle(303,mid));ctx.stroke()
    for(let j=0;j<g.indices.length;j++){
      const id=g.indices[j]
      const {x,y}=g.dots[j]
      const path=active.has(id)?buckets[measure(rows[id])]:dim
      path.moveTo(x+1.87,y)
      path.arc(x,y,1.87,0,2*Math.PI)
    }
  }
  ctx.fillStyle='#e9dfd1'
  ctx.fill(dim)
  buckets.forEach((path,i)=>{ctx.fillStyle=colors[i];ctx.fill(path)})
  get('dotCount').textContent=num(active.size)+(active.size===baseline.length?' orders':' highlighted')
  get('hubTitle').textContent='Policy '+type()
  const states=new Set(Array.from(active,i=>rows[i].final)).size
  get('distinct').textContent=states
  get('hubText').textContent=states===1?'final state':'final states'
}

function nearest(e){
  const box=canvas.getBoundingClientRect()
  const x=700*(e.clientX-box.left)/box.width, y=700*(e.clientY-box.top)/box.height
  const r=Math.hypot(x-350,y-350)
  if(r<87||r>297)return null
  let a=Math.atan2(x-350,350-y)
  if(a<groups[0].start)a+=2*Math.PI
  const group=groups.find(g=>a>=g.start&&a<g.end)
  if(!group)return null
  let best=Infinity, result=null
  group.dots.forEach(({x:cx,y:cy},j)=>{
    const dist=(x-cx)**2+(y-cy)**2
    if(dist<best){best=dist;result=group.indices[j]}
  })
  return result
}

function hideTip(){
  get('tip').hidden=true
  canvas.style.cursor='default'
}
canvas.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return
  const id=nearest(e)
  if(id===null){hideTip();return}
  canvas.style.cursor='crosshair'
  const row=dataset(policy)[id], dot=lookup[id]
  const tip=get('tip')
  tip.hidden=false
  tip.textContent='Order '+num(id+1)+' · '+row.masks[8]+' old at end · '+row.exposed+'/8 slots with old data'
  pos(tip,Math.min(530,Math.max(170,dot.x)),dot.y-12)
})
get('wheel').addEventListener('pointerleave',hideTip)
canvas.addEventListener('click',e=>{
  const id=nearest(e)
  if(id===null)return
  focusGroup(scope==='last' && lastOnly.includes(id)?'last':lookup[id].n,id)
})

function summarize(){
  const ids=cohort(), total=ids.length, rows=dataset(policy)
  const bins=Array(5).fill(0), slots=Array(8).fill(0)
  let current=0, clean=0
  for(const i of ids){
    const row=rows[i]
    bins[measure(row)]++
    current+=Number(row.final==='2222')
    clean+=Number(row.exposed===0)
    for(let s=0;s<8;s++)slots[s]+=Number(row.masks[s+1]>0)
  }
  const end=lens==='end'
  const label=scope==='all'?'Full overlap':scope==='last'?'Last-slot recoveries':'Sector '+pair(scope+1)
  get('scope').textContent=label+' · '+num(total)+' orders'
  get('clear').hidden=scope==='all'
  get('headline').innerHTML='<em>'+num(end?current:clean)+'</em> '+(end?'end correctly.':'avoid stale data.')
  let detail=end?num(current-clean)+' of those pass through stale data before finishing correctly.':
     num(current-clean)+' finish correctly after showing stale data.'
  if(current===clean)detail=clean===total?'No obsolete reply changes the screen. Fresh results still appear as they arrive.':'Every order in this group ends with at least one stale field.'
  if(policy==='B')detail='Four local checks protect the fields. Each handler rejects old replies before it writes or requests more data.'
  if(policy==='C')detail='One gate protects every field. The same orders stay safe with the same seven checks per run as B.'
  if(policy==='A'&&scope==='all')detail=end?'All 840 show stale data along the way. Switch to Whole history to see how often.':'Even the 840 orders that end correctly showed stale data after at least four slots.'
  if(scope==='last'&&policy==='A')detail='Every order here has an old field at all seven earlier slots. The last reply replaces it.'
  if(policy.length>1)detail=noteFor(policy)+' '+detail
  if(typeof scope==='number'){
    const namesOld=[...groups[scope].base].flatMap((v,i)=>v==='1'?[names['RFCP'[i]].toLowerCase()]:[])
    const baseLabel=namesOld.length?'Stale fields without guards include '+namesOld.join(', ')+'.':'Without guards, this sector ends correctly after four obsolete writes.'
    detail=baseLabel+' '+(policy==='A'?'Each dot has this same ending.':noteFor(policy))
  }
  get('copy').textContent=detail
  const key=end?['None','One','Two','Three','All four']:['None','1–2 slots','3–4 slots','5–6 slots','7–8 slots']
  get('key').innerHTML='<div class="line lab"><span>'+(end?'Stale fields at finish':'Slots with stale data')+'</span><span>Orders</span><span>Share</span></div>'+
   key.map((k,i)=>'<div class="line"><b><i style="background:'+colors[i]+'"></i>'+k+'</b><span class="rail"><i style="width:'+100*bins[i]/total+'%;background:'+colors[i]+'"></i></span><span>'+num(bins[i])+'</span><span>'+pct(bins[i],total)+'</span></div>').join('')
  get('bars').innerHTML=slots.map((n,i)=>'<div title="Slot '+(i+1)+' · '+num(n)+' of '+num(total)+' with stale data"><small>'+num(n)+'</small><div><i style="height:'+n/total*100+'%"></i></div><small>'+pair(i+1)+'</small></div>').join('')
  get('slotNote').textContent='One slot is one potential response, including skipped replies. The positions do not measure elapsed time.'
}

function renderOrder(){
  const row=dataset(policy)[chosen]
  const original=baseline[chosen], group=lookup[chosen].n
  const point=lookup[chosen]
  get('pin').hidden=false
  pos(get('pin'),point.x,point.y)
  get('ordinal').value=chosen+1
  get('orderID').textContent=num(chosen+1)
  get('handoff').textContent=num(chosen+1)
  get('inspect').textContent='Inspect order '+num(chosen+1)+' ↓'
  get('traceGroup').textContent='Sector '+pair(group+1)+' · '+labelFor(policy)
  const history=trace('overlap',row.order,policy).slice(1)
  get('orderNote').textContent='Under '+labelFor(policy)+', this order shows obsolete data after '+row.exposed+' of 8 slots and ends with '+row.masks[8]+' stale field'+(row.masks[8]===1?'':'s')+'.'
  get('tape').innerHTML=history.map((frame,i)=>{
    const k=frame.token, state=row.masks[i+1]
    return '<div class="'+(state?'bad':'ok')+'"><small>'+pair(i+1)+' · '+tagFor(k)+'</small><b>'+names[k.toUpperCase()]+'</b><span>'+({'+':'Written','-':'Rejected','.':'No request'})[frame.action]+'</span><strong>'+(state?state+' stale':'No stale')+'</strong></div>'
  }).join('')
  get('choice').textContent='The shading describes the entire screen after each slot. Use the arrows for another order in the highlighted group.'
  get('fields').innerHTML='<div class="field lab"><span>Field</span><span>Without guards</span><span>Selected policy</span></div>'+
    [...fields('overlap')].map((k,i)=>{
      const badge=d=>'<span class="'+(d==='1'?'bad':'ok')+'">'+(d==='1'?'Eye':'Eye color')+'</span>'
      return '<div class="field"><span>'+names[k]+'</span>'+badge(original.final[i])+badge(row.final[i])+'</div>'
    }).join('')
  get('compareTitle').textContent='What changed for this order?'
  const before=original.masks[8], now=row.masks[8]
  get('compareNote').textContent=policy==='A'?
    'The last write to each field wins. Old replies made '+row.writes+' writes. Apply local guards or the shared gate above to keep the order fixed and change the policy.':
    'The policy changes obsolete writes from '+original.writes+' to '+row.writes+', and stale fields at the finish from '+before+' to '+now+'. '+noteFor(policy)
}
function update(){
  hideTip()
  for(const b of get('architecture').children)b.setAttribute('aria-pressed',b.dataset.policy===type())
  for(const b of get('lens').children)b.setAttribute('aria-pressed',b.dataset.lens===lens)
  for(const p of policyNames)get(p==='A'?'noCheck':'fault'+p).hidden=type()!==p
  draw()
  summarize()
  renderOrder()
}
function selectPolicy(p){
  policy=p
  get('off').checked=p==='C-off'
  get('omit').value=type()==='B'?p:'B'
  update()
}
function focusGroup(next,id){
  scope=next
  const ids=cohort()
  chosen=id??(ids.includes(chosen)?chosen:ids[Math.floor(ids.length/2)])
  update()
}
get('architecture').onclick=e=>{
  const b=e.target.closest('button')
  if(b)selectPolicy(b.dataset.policy)
}
get('omit').onchange=e=>selectPolicy(e.target.value)
get('off').onchange=e=>selectPolicy(e.target.checked?'C-off':'C')
get('lens').onclick=e=>{
  const b=e.target.closest('button')
  if(b){lens=b.dataset.lens;update()}
}
get('clear').onclick=()=>focusGroup('all')
get('reset').onclick=()=>{
  scope='all';lens='end';chosen=lastOnly[0];selectPolicy('A')
}
function showRecoveries(p){
  lens='path'
  scope='last'
  if(!lastOnly.includes(chosen))chosen=lastOnly[0]
  selectPolicy(p)
  get('atlas').scrollIntoView()
}
get('isolate').onclick=()=>showRecoveries('A')
get('protect').onclick=()=>showRecoveries('C')
function advance(by){
  const ids=cohort()
  chosen=ids[(ids.indexOf(chosen)+by+ids.length)%ids.length]
  renderOrder()
}
get('before').onclick=()=>advance(-1)
get('after').onclick=()=>advance(1)
get('seek').onsubmit=e=>{
  e.preventDefault()
  const target=get('ordinal').valueAsNumber-1
  focusGroup(cohort().includes(target)?scope:'all',target)
}
function drawRecoveries(){
  const ctx=get('matrix').getContext('2d')
  for (let i=0;i<restored.length;i++) {
    const r=baseline[restored[i]]
    for(let s=0;s<8;s++){
      ctx.fillStyle=r.masks[s+1]?'#ad3522':'#a1c9b9'
      ctx.fillRect(i,s*42,1,39)
    }
  }
}
numberButtons()
drawRecoveries()
update()
