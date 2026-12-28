'use strict'
// The browser filters and displays the recorded truth tables. It never executes a cache.
const {worlds,forecasts,traces,seal}=window.S12
const $=id=>document.getElementById(id)
const put=(id,value)=>{ $(id).textContent=value }
const fmt=value=>value.toLocaleString('en-US')
const pick=(id,choices)=>$(id).replaceChildren(...choices.map(([v,label])=>new Option(label,v)))
const range=n=>Array.from({length:n},(_,i)=>i)
const length=mask=>mask.toString(2).split('1').length-1
const names={C:'Coupled',P:'Private',U:'Unrelated'}
const destination={C:'Protected',P:'Private',U:'Other event'}
const tables=new Map(), base=new Map()
let offset=0
for(const w of worlds) {
  const key=w.n+w.kind
  if(!tables.has(key)) tables.set(key,[])
  tables.get(key).push(w)
  base.set(w,offset)
  offset+=2*(w.n+1)
}
const table=(n,kind)=>tables.get(n+(n<2?'C':kind))
const summary=w=>names[w.kind]+' · '+w.n+' module'+(w.n===1?'':'s')+' · case '+w.x
const bitName=b=>(b%2?'Guard ':'Route ')+(1+(b>>1))
const isOn=(x,b)=>!!(x&(1<<b))
const bitsOf=(mask,n)=>range(n*2).filter(b=>isOn(mask,b))
const proofBits=(mask,w)=>bitsOf(mask,w.n).map(b=>bitName(b)+(isOn(w.x,b)?' on':' off')).join(' · ')
const cost=w=>w.proposed.size
const verdict=w=>w.proposed.pass?'Pass':'Fail'
const toMask=ids=>ids.reduce((m,i)=>m|(1<<i),0)
let current, gap, tick, questions=[], budget=4, blind=false, round=0, compatible=[]
const row=(w,g)=>base.get(w)+2*g
const changeCase=(n,kind,x,g=n)=>loadCase(table(n,kind)[x],g)

function loadCase(w,g,preserve=false) {
  const changed=current?.n!==w.n
  const {n,kind,x}=w
  current=w
  gap=g
  if(!preserve) questions=[]
  if(changed) {
    pick('kind',n<=1?[['C',n?'Core only':'No writers']]:Object.entries(names))
    pick('world',range(4**n).map(id=>[id,'Case '+id]))
    pick('gap',range(n+1).map(i=>[i,'Slot '+(i+1)+(i===0?' · first':i===n?' · last':'')]))
    budget=Math.min(4,n*2)
  }
  $('n').value=n
  $('kind').value=kind
  $('kind').disabled=n<2
  $('budget').max=2*n
  $('budget').disabled=n===0
  $('budget').value=budget
  $('solution').hidden=blind
  $('replayLink').hidden=blind
  $('blind').hidden=blind
  $('reveal').hidden=!blind
  $('four').hidden=blind||kind!=='C'||n!==5
  put('mode',blind?'Hidden case':'Guided review')
  const extra=kind==='P'?'Only module 1 can reach the protected cache. Other modules save to private keys.':
    kind==='U'?'Only module 1 runs here. Other modules listen for a different event.':
    n===1?'One module can write to the protected cache.':'Every module can write to the protected cache.'
  put('explain',n?extra+' A writer can publish a stale reply there if its route is on and its guard is off.':
    'Only the fresh result is scheduled. There are no old replies and no hidden facts.')
  if(!blind) {
    $('world').value=x
    $('gap').value=g
    proof()
    playback()
  }
  review()
}

function ask(b) {
  if(questions.includes(b)||questions.length>=budget) return
  questions.push(b)
  review()
}

function review() {
  const {n,kind,x}=current
  const mask=toMask(questions)
  const candidates=table(n,kind)
  compatible=candidates.filter(w=>!((x^w.x)&mask))
  const yes=compatible.filter(w=>w.proposed.pass).length
  const no=compatible.length-yes
  const left=budget-questions.length
  put('yes',fmt(yes))
  put('no',fmt(no))
  put('spent',questions.length)
  put('allowed',budget)
  put('limit',budget+' / '+(n*2))
  put('key',fmt(compatible.length)+' of '+fmt(candidates.length)+' cases left · green circles pass, red squares fail.')
  put('decision',yes&&no?'Both verdicts remain possible.':yes?'The edit is safe.':'The edit is unsafe.')
  const fourGuards=kind==='C' && n===5 && mask===170 && (x&170)===170
  const advice=fourGuards?(left?'Only module 5 remains unresolved. Ask whether its guard is on.':
    'The first four guards are on. Raise the budget to five and ask about guard 5.'):
    left?'Ask another question to narrow the possibilities.':'Raise the budget or try a different set of questions.'
  put('guidance',yes&&no?advice:'Every case consistent with your answers gives the same verdict.')
  $('clear').disabled=questions.length===0
  $('budget').value=budget
  const button=b=>{
    const known=isOn(mask,b)
    const answer=known?(isOn(x,b)?'On':'Off'):'Ask'
    const active=known?' class="known"':''
    return '<button data-bit="'+b+'" aria-label="'+bitName(b)+' · '+answer+'"'+active+
      (known||!left?' disabled':'')+'><span>'+answer+'</span><b aria-hidden="true">'+(known?'✓':'?')+'</b></button>'
  }
  const head='<div class="qrow captions"><span>Module / Target</span><span>Route on?</span><span>Guard on?</span></div>'
  $('questions').innerHTML=n?head+range(n).map(i=>'<div class="qrow"><span><i>'+String(i+1).padStart(2,'0')+
    '</i> '+destination[i?kind:'C']+'</span>'+button(i*2)+button(i*2+1)+'</div>').join(''):
    '<p class="empty">The empty set of answers suffices.</p>'
  if(!blind) alternatives()
  draw()
}

function draw() {
  const canvas=$('matrix')
  const width=canvas.clientWidth, height=canvas.clientHeight
  if(!width||!current) return
  const dpr=window.devicePixelRatio||1
  canvas.width=Math.round(width*dpr)
  canvas.height=Math.round(height*dpr)
  const ctx=canvas.getContext('2d')
  ctx.scale(dpr,dpr)
  const {n,kind}=current
  const all=table(n,kind)
  const cols=n?2**(n+1):1, rows=all.length/cols
  const unit=Math.min(width/cols,height/rows,33)
  const startX=(width-cols*unit)/2,startY=(height-rows*unit)/2
  const radius=Math.max(1.5,unit*.36)
  const visible=new Set(compatible)
  const color=getComputedStyle(document.documentElement)
  const palette=['--hair','--rust','--sea'].map(name=>color.getPropertyValue(name))
  for(const w of all) {
    const a=startX+(w.x%cols+.5)*unit,b=startY+(Math.floor(w.x/cols)+.5)*unit
    const active=visible.has(w)
    const r=active?radius:Math.min(1.4,radius*.44)
    ctx.fillStyle=palette[active?(w.proposed.pass?2:1):0]
    if(!active||w.proposed.pass) {
      ctx.beginPath()
      ctx.arc(a,b,r,0,2*Math.PI)
      ctx.fill()
    } else ctx.fillRect(a-r,b-r,r*2,r*2)
  }
  canvas.setAttribute('aria-label',compatible.length+' compatible cases in a grid of '+all.length+'. '+$('yes').textContent+' pass and '+$('no').textContent+' fail.')
}

function proof() {
  const p=current.proposed
  put('proofSize',p.size)
  $('proofSize').className=p.pass?'good':'bad'
  const detail=!p.size?'No old reply is possible.':p.pass?'Each connected writer needs either a closed route or an active guard.':
    'One writer with access to the protected key has an open route and no guard.'
  put('proofText',verdict(current)+' · '+detail)
  pick('proofChoice',p.masks.map((m,i)=>[m,(i+1)+' of '+p.masks.length]))
  proofNote()
}
function proofNote() {
  put('proofFacts',proofBits(Number($('proofChoice').value),current)||'No answers required.')
}

function alternatives() {
  const opposite=compatible.filter(w=>w.proposed.pass!==current.proposed.pass)
  // The archive records the lowest numbered witness. For the comparison,
  // show the nearest one first so the changed bits are easy to inspect.
  opposite.sort((a,b)=>length(a.x^current.x)-length(b.x^current.x)||a.x-b.x)
  pick('witness',opposite.map(w=>[w.x,'Case '+w.x+' · '+verdict(w)]))
  $('witnessBox').hidden=opposite.length===0
  const word=opposite.length===1?'case would':'cases would'
  put('alternate',opposite.length?fmt(opposite.length)+' '+word+' give the same answers so far, yet '+(current.proposed.pass?'fail':'pass')+' the review.':
    'No opposite verdict fits your answers. Every remaining configuration agrees.')
  delta()
}
function delta() {
  if($('witnessBox').hidden) return put('delta','')
  const other=table(current.n,current.kind)[Number($('witness').value)]
  put('delta','Changed facts · '+proofBits(current.x^other.x,other))
}

const action={W:'Stale save',N:'Fresh save',G:'Guard stops',F:'Cache stops',U:'Unrelated',P:'Private save',I:'Idle',D:'Route off'}
function slot(token) {
  const code=token[0],rev=token.split('/')[1]
  const status=rev==='-'?'Empty':'Rev. '+rev
  return '<span data-token="'+token+'" class="event '+code+'">'+action[code]+'<small>'+status+'</small></span>'
}
function playback() {
  const i=row(current,gap)
  const old=traces[i].split(' '), proposed=traces[i+1].split(' ')
  const p=current.proposed
  for(const [id,x,kind] of [['late',256,'C'],['safe',1023,'C'],['private',1023,'P']]) {
    $(id).setAttribute('aria-pressed',current.n===5 && current.x===x && current.kind===kind && gap===5)
  }
  put('quiet',current.n===5 && current.x===682 && current.kind==='P'?'Compare coupled writers':
    current.n===5 && current.x===682 && current.kind==='C'?'Compare private writers':'Same trace, different proof')
  put('line','Lines '+(i+1)+' / '+(i+2))
  $('line').href='?line='+(i+1)+'#replay'
  put('timelineScope',summary(current)+'. The fresh result arrives in slot '+(gap+1)+'. Each box shows the action and the protected cache immediately afterward.')
  $('trace').innerHTML=old.map((token,j)=>{
    const who=Number(token[1])
    const label=token[0]==='N'?'Owner':who?'M'+who:'Idle'
    return '<button data-slot="'+(j+1)+'"><span class="slotID">'+(j+1)+' · '+label+'</span>'+slot(token)+slot(proposed[j])+'</button>'
  }).join('')
  $('first').disabled=p.first[gap]<0
  $('schedule').innerHTML=p.stale.map((value,j)=>{
    const ok=!(value||p.missed[j]||p.final[j]!==1)
    return '<button class="'+(ok?'good':'bad')+'" aria-pressed="'+(gap===j)+'" data-gap="'+j+
      '">Slot '+(j+1)+'<strong>'+(ok?'Pass':'Fail')+'</strong></button>'
  }).join('')
  const failed=p.stale.filter(s=>s>0).length
  const focus=p.stale[gap]?p.stale[gap]+' stale '+(p.stale[gap]===1?'write':'writes')+' before the fresh save.':
    'No stale write at this timing.'
  put('outcome',focus+' Both versions finish at revision '+p.final[gap]+'. '+p.private[gap]+' private '+
    (p.private[gap]===1?'update':'updates')+'. '+p.missed[gap]+' missed. '+
    (failed?failed+' of '+(current.n+1)+' orders fail the proposed rule.':'Every order passes.'))
  seek(p.first[gap]>0?p.first[gap]:6)
}
function seek(t) {
  tick=t
  $('tick').value=t
  put('position',t+' / 6')
  $('prev').disabled=t===0
  $('next').disabled=t===6
  for(const b of $('trace').children) {
    b.setAttribute('aria-pressed',Number(b.dataset.slot)===t)
    b.classList.toggle('future',Number(b.dataset.slot)>t)
  }
  if(!t) return put('stepNote','Start · Both caches are empty. The original rule already blocks revision 0. The proposed rule still accepts it.')
  const token=traces[row(current,gap)+1].split(' ')[t-1]
  const notes={
    W:'The old reply passes through the open route without a guard. The original cache blocks it. The proposed cache publishes revision 0.',
    N:'The fresh result publishes revision 1. Both caches now block old replies.'+(current.proposed.stale[gap]?' The overwrite hides earlier violations.':''),
    G:'The local guard compares the old reply with the requested revision and rejects it before the cache checks it.',
    F:'The fresh result has arrived. Both cache rules now reject the old reply, even without a local guard.',
    U:'This module handles a different event. It cannot change the protected key.',
    P:'Revision 0 is still current for this private key. This required save leaves the protected key unchanged.',
    D:'This route is closed. No reply reaches the cache.',
    I:'No work remains. Padding keeps the deadline at slot six.'
  }
  put('stepNote','Slot '+t+' · '+notes[token[0]])
}

function growth() {
  const sets=[['U',true,'Unrelated'],['P',true,'Private'],['C',true,'Coupled'],['C',false,'Coupled']]
  const widths=[1,2,3,4,5]
  const heading='<div class="gRow captions"><span>Proof / modules</span>'+widths.map(n=>'<span>'+n+'</span>').join('')+'</div>'
  $('growth').innerHTML=heading+sets.map(([kind,pass,title])=>{
    const cols=widths.map(n=>{
      const example=table(n,kind)[pass?4**n-1:1<<(2*n-2)]
      const v=cost(example)
      return '<button data-key="'+n+example.kind+'" data-x="'+example.x+'" aria-label="'+title+', '+n+' modules, prove '+verdict(example)+' with '+v+' facts">'+
        '<span class="bar" style="width:'+v*20+'%"></span><strong>'+v+'</strong></button>'
    })
    return '<div class="gRow '+(pass?'good':'bad')+'"><span>'+title+'<small>'+(pass?'Pass':'Fail')+'</small></span>'+cols.join('')+'</div>'
  }).join('')
  put('same','All five routes are off in case 682. Both designs record exactly the same events. A reviewer who cannot see those events needs one answer when four modules are private, but five when all can reach the protected key.')
}

function evidence() {
  const hits=forecasts.filter(f=>f.actual===f.expected).length
  const witnesses=worlds.reduce((v,w)=>v+w.proposed.witnesses.length,0)
  put('record',fmt(worlds.length)+' configurations · '+fmt(traces.length)+' histories per language · '+fmt(witnesses)+' counterexamples to smaller proofs. All three languages agreed on every slot.')
  put('tally',hits+' of '+forecasts.length+' frozen predictions matched')
  $('forecasts').innerHTML=forecasts.map(f=>'<tr><td>'+f.claim+'</td><td>'+f.expected+'</td><td class="'+(f.expected===f.actual?'':'miss')+'">'+f.actual+'</td></tr>').join('')
  put('seal',seal)
}

function jump(w,anchor='review') {
  blind=false
  budget=Math.min(4,2*w.n)
  loadCase(w,w.n)
  $(anchor).scrollIntoView({block:'start'})
}
function selectPublic(n,kind) {
  const all=table(n,kind)
  if(blind) return practice(all)
  loadCase(all[Math.min(current.x,all.length-1)],n)
}
function practice(all) {
  // A repeatable walk through the archived cases. The exercise is unscored.
  blind=true
  const index=(511+397*round++)%all.length
  loadCase(all[index],all[index].n)
}
$('n').onchange=()=>selectPublic(Number($('n').value),current.kind)
$('kind').onchange=()=>selectPublic(current.n,$('kind').value)
$('world').onchange=()=>changeCase(current.n,current.kind,Number($('world').value),gap)
$('gap').onchange=()=>{
  gap=Number($('gap').value)
  playback()
}
$('budget').oninput=()=>{
  budget=Number($('budget').value)
  questions=questions.slice(0,budget)
  review()
}
$('blind').onclick=()=>practice(table(current.n,current.kind))
$('reveal').onclick=()=>{
  blind=false
  loadCase(current,gap,true)
  $('proof').scrollIntoView({block:'start'})
}
$('questions').onclick=e=>{
  const b=e.target.closest('button')
  if(!b) return
  const focus=b.matches(':focus-visible')
  const bit=Number(b.dataset.bit)
  ask(bit)
  if(focus) {
    const available=[...$('questions').querySelectorAll('button:enabled')]
    const next=available.find(el=>Number(el.dataset.bit)>bit)||available[0]||$('clear')
    next.focus({preventScroll:true})
  }
}
$('clear').onclick=()=>{questions=[];review()}
$('four').onclick=()=>{
  budget=4
  questions=[1,3,5,7]
  review()
}
$('proofChoice').onchange=proofNote
$('hint').onclick=()=>{
  questions=bitsOf(Number($('proofChoice').value),current.n)
  budget=questions.length
  review()
  $('review').scrollIntoView({block:'start'})
}
$('witness').onchange=delta
$('switch').onclick=()=>{
  const w=table(current.n,current.kind)[Number($('witness').value)]
  loadCase(w,gap,true)
}
$('trace').onclick=e=>{
  const button=e.target.closest('button')
  if(button) seek(Number(button.dataset.slot))
}
$('schedule').onclick=e=>{
  const button=e.target.closest('button')
  if(!button) return
  gap=Number(button.dataset.gap)
  $('gap').value=gap
  playback()
  $('schedule').children[gap].focus({preventScroll:true})
}
$('prev').onclick=()=>seek(tick-1)
$('next').onclick=()=>seek(tick+1)
$('tick').oninput=()=>seek(Number($('tick').value))
$('first').onclick=()=>seek(current.proposed.first[gap])
$('late').onclick=()=>jump(table(5,'C')[256],'replay')
$('safe').onclick=()=>jump(table(5,'C')[1023],'replay')
$('private').onclick=()=>jump(table(5,'P')[1023],'replay')
$('quiet').onclick=()=>jump(table(5,current.kind==='P'&&current.x===682?'C':'P')[682],'proof')
$('quietP').onclick=()=>jump(table(5,'P')[682],'proof')
$('quietC').onclick=()=>jump(table(5,'C')[682],'proof')
$('growth').onclick=e=>{
  const button=e.target.closest('button')
  if(button) jump(tables.get(button.dataset.key)[button.dataset.x],'proof')
}
$('export').onclick=()=>{
  const i=row(current,gap)
  const item={line:i+1,world:current,gap,original:traces[i],proposed:traces[i+1],seal}
  const link=document.createElement('a')
  link.download='S12-lines-'+(i+1)+'-'+(i+2)+'.json'
  link.href=URL.createObjectURL(new Blob([JSON.stringify(item,null,2)+'\n'],{type:'application/json'}))
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
pick('n',range(6).map(n=>[n,n]))
growth()
evidence()
const params=new URLSearchParams(location.search)
const i=Number(params.get('line'))-1
if(Number.isInteger(i)&&i>=0&&i<traces.length) {
  const w=worlds.find(w=>i>=base.get(w)&&i<base.get(w)+2*(w.n+1))
  loadCase(w,Math.floor((i-base.get(w))/2))
} else changeCase(5,'C',1023)
new ResizeObserver(draw).observe($('matrix'))
