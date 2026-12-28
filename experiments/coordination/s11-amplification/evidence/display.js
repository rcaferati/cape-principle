'use strict'
// Every displayed history is a recorded line. Only the presentation of that
// line and the indexing of already scored comparisons happen in the browser.
const {groups, forecasts, traces, seal} = window.S11
const $ = id => document.getElementById(id)
const put = (id,value) => { $(id).textContent=value }
const names = ['Always','One gap','Last receipt','Per store','Global']
const rules = [
  'Every request writes, even when the same store already saved this revision.',
  'Each store remembers its own save, except store 1. Only that store can save twice.',
  'The rule remembers only the last store to save. A different save replaces that receipt.',
  'Each store remembers whether it saved this revision. Other stores cannot erase that memory.',
  'One receipt covers the entire system. After the first save, every store refuses the revision.'
]
const listeners = ['Neither','A only','B only','Both']
const key = (n,k,word,cut,p) => [n,k,word,cut,p].join('/')
const lookup = new Map()
const orders = new Map()
groups.forEach(({n,k,order,cut,policy},index)=>{
  lookup.set(key(n,k,order,cut,policy),index)
  if(!orders.has(n)) orders.set(n,new Set())
  orders.get(n).add(order)
})
const sizes=[...orders.keys()]
const orderTypes=n=>['A'.repeat(n)+'B'.repeat(n),'B'.repeat(n)+'A'.repeat(n),'AB'.repeat(n),'BA'.repeat(n)]
function orderLabel(n,word) {
  const mode=orderTypes(n).indexOf(word)
  const tag=['A then B','B then A','Alternate A first','Alternate B first'][mode]
  return tag || word
}
function options(id,items) {
  $(id).replaceChildren(...items.map(([value,label])=>new Option(label,value)))
}
options('n',sizes.map(n=>[n,n]))
options('policy',names.map((s,i)=>[i,s]))
options('mask',listeners.map((s,i)=>[i,s]))
const initial={n:4,k:4,order:'AAAABBBB',cut:0,policy:2,mask:3}
let state, group, line, steps, before, timer, t, series
function locate(change={}) {
  const {n,k,order,cut,policy}={...state,...change}
  return lookup.get(key(n,k,order,cut,policy))
}
function decode(raw) {
  const saved=new Set()
  let last=0
  return raw.split(' ').map((token,i)=>{
    const code=token[0], store=Number(token.slice(1))
    const kind=code==='W'?(saved.has(store)?'duplicate':'saved'):code==='R'?'refused':'skipped'
    const outcome=({D:'disabled',C:'cut',R:'refused'})[code] || (kind==='duplicate'?'duplicate save':'first save')
    const previous=last
    if(code==='W') {
      saved.add(store)
      last=store
    }
    return {kind,code,store,who:state.order[i],outcome,last,previous}
  })
}
function stop() {
  clearInterval(timer)
  timer=null
  put('play',t===steps?.length?'Replay':'Play')
}
function move(to) {
  t=Math.max(0,Math.min(to,steps.length))
  $('tick').value=t
  put('position',t+' / '+steps.length)
  if(t===steps.length || !timer) stop()
  $('prev').disabled=!t
  $('next').disabled=t===steps.length
  const slot=steps[t-1]
  const children=$('history').querySelectorAll('button')
  for(const [i,child] of children.entries()) {
    child.classList.toggle('future',i>=t)
    child.setAttribute('aria-pressed',i+1===t)
  }
  $('line').href='?line='+line+'&t='+t+'#replay'
  if(!slot) return put('description','All stores start empty. Select a numbered request or advance one slot.')
  let text='Slot '+t+' · '+slot.who+' → store '+slot.store+' · '+slot.outcome+'. '
  if(state.policy===2) {
    text+='Receipt '+(slot.previous || 'empty')+' → '+(slot.last || 'empty')+'. '
    if(slot.kind==='duplicate') text+='The receipt for this store was replaced.'
    if(slot.kind==='refused') text+='The previous receipt still matches.'
  }
  if(before && before[t-1].kind!==slot.kind) text+=' Intact run · '+before[t-1].outcome+'.'
  put('description',text)
}

function traceView() {
  const {n,k,order,policy,mask,cut}=state
  const remember=policy===2
  const format=(start,end)=>start===end?start:start+'–'+end
  const routeB=[k?format(1,k):'',k<n?format(n+k+1,2*n):''].filter(Boolean).join(', ')
  put('title',orderLabel(n,order)+' · '+k+' of '+n+' shared')
  put('routes','A targets '+format(1,n)+'. B targets '+routeB+'. '+
    (cut?'Top row shows the intact route, bottom row the cut. ':'Numbers identify stores. ')+
    (remember?'The small number below is the last store to save.':''))
  const mark=(s,changed=false)=>'<span class="mark '+s.kind+(changed?' changed':'')+'">'+s.store+'</span>'+
    (remember?'<span class="receipt">'+(s.last||'–')+'</span>':'')
  const host=$('history')
  host.style.setProperty('--slots',Math.min(steps.length,8))
  host.classList.toggle('compact',steps.length>8)
  host.classList.toggle('paired',!!before)
  host.innerHTML=steps.map((s,i)=>{
    const old=before?.[i]
    const label='Slot '+(i+1)+', '+s.who+', store '+s.store+', '+s.outcome+
      (remember?', receipt '+(s.last||'empty'):'')+(old?', intact '+old.outcome:'')
    const other=old && s.code!=='C' && s.kind!==old.kind
    return '<button data-slot="'+(i+1)+'" aria-label="'+label+'"><span class="tickLabel">'+s.who+' <small>'+ (i+1)+'</small></span>'+
      (old?mark(old)+'<span class="down" aria-hidden="true">↓</span>':'')+mark(s,other)+'</button>'
  }).join('')
  $('tick').max=steps.length
  $('first').disabled=group.firsts[mask]===-1
}

function verdict() {
  const {mask,policy,cut,k,n}=state
  const missed=group.missed[mask], extra=group.duplicates[mask]
  put('duplicates',extra)
  put('missed',missed)
  put('writes',group.writes[mask])
  put('coverage',(2*n-k-missed)+' / '+(2*n-k))
  put('onset',group.firsts[mask]<0?'None':'Slot '+group.firsts[mask])
  put('line',line)
  $('duplicates').classList.toggle('clean',!extra)
  $('missed').classList.toggle('clean',!missed)
  let note=rules[policy]
  if(mask!==3) note='The original '+(2*n-k)+' required '+(2*n-k===1?'store stays':'stores stay')+' on the checklist even when a listener is off.'
  if(cut) {
    const intact=groups[locate({cut:0})]
    const pos=steps.findIndex(s=>s.code==='C')
    const other=steps.findIndex((s,i)=>pos>=0 && s.store!==steps[pos].store && s.kind!==before[i].kind)
    note=pos===-1?'B is off. Removing its request has no additional effect.':
      'Skip B’s request to store '+steps[pos].store+' at slot '+(pos+1)+'. '+
      (other<0?'':'Store '+steps[other].store+' now '+(steps[other].code==='R'?'refuses':'accepts')+' at slot '+(other+1)+'. ')+
      'Duplicates '+intact.duplicates[mask]+' → '+extra+'. Misses '+intact.missed[mask]+' → '+missed+'.'
  } else if(mask===3 && policy===2 && k) {
    const a=groups[locate({order:orderTypes(n)[0]})].duplicates[3]
    const b=groups[locate({order:orderTypes(n)[2]})].duplicates[3]
    note+=' In batches that gives '+a+' extra '+(a===1?'save':'saves')+', against '+b+' when alternating.'
  }
  put('verdict',note)
  put('sample',n<=4?'All '+orders.get(n).size+' possible orders recorded.':'Four selected orders recorded at this size.')
}

function show(change,slot) {
  stop()
  const prev=state
  state={...state,...change}
  const {n,k,order,policy,mask}=state
  if((!k && state.cut===1)||(k===n && state.cut===2)) state.cut=0
  if(prev?.n!==n) {
    options('order',[...orders.get(n)].map(w=>[w,orderLabel(n,w)]))
    $('k').max=$('sweep').max=n
  }
  const cuts=[[0,'None']]
  if(k) cuts.push([1,'B · shared 1'])
  if(k<n) cuts.push([2,'B · private '+2*n])
  options('cut',cuts)
  for(const id of ['n','order','policy','cut','mask','k']) $(id).value=state[id]
  $('sweep').value=k
  put('overlap',k+' / '+n)
  put('point',k+' / '+n)
  const index=locate()
  group=groups[index]
  line=index*4+mask+1
  steps=decode(traces[line-1])
  before=state.cut?decode(traces[locate({cut:0})*4+mask]):null
  traceView()
  move(slot??steps.length)
  verdict()
  compare()
  interaction()
}

// Identical axes for all five curves. Separate rows keep coincident curves visible.
function plot() {
  const {n,k,policy}=state
  const width=$('growth').clientWidth
  if(!width) return
  const left=99, right=width-28, h=63, base=52
  const x=j=>left+(right-left)*j/n
  const ticks=n<4?[0,n]:[0,n/2,n]
  let svg=''
  names.forEach((name,p)=>{
    const row=series[p], y=v=>p*h+base-42*v/n
    const points=row.map((v,j)=>x(j)+','+y(v)).join(' ')
    const color=policy===p?'var(--rust)':'var(--sea)'
    svg+='<g fill="'+color+'"><text x="0" y="'+y(n/2)+'" dy="4">'+name+'</text>'+
      '<text x="'+width+'" text-anchor="end" y="'+y(n/2)+'" dy="4">'+row[k]+'</text>'+
      '<line x1="'+left+'" x2="'+right+'" y1="'+y(0)+'" y2="'+y(0)+'" stroke="var(--hair)"/>'+
      '<polygon points="'+left+','+y(0)+' '+points+' '+right+','+y(0)+'" fill-opacity=".075"/>'+
      '<polyline points="'+points+'" fill="none" stroke="'+color+'" stroke-width="'+(policy===p?2.8:1.7)+'"/>'+
      '<circle r="4.7" cx="'+x(k)+'" cy="'+y(row[k])+'"/></g>'
  })
  const bottom=h*5
  for(const j of ticks) svg+='<text x="'+x(j)+'" y="'+(bottom+10)+'" text-anchor="middle" fill="var(--muted)">'+j+'</text>'
  const desc=series.map((row,p)=>names[p]+' '+row.join(', ')).join('. ')
  $('growth').innerHTML='<svg width="100%" height="'+(bottom+15)+'" role="img" aria-label="Duplicates by rule from 0 to '+n+' shared stores. '+desc+'">'+
    '<line x1="'+x(k)+'" x2="'+x(k)+'" y1="0" y2="'+(bottom-3)+'" stroke="var(--rust)" stroke-dasharray="2 3"/>'+svg+'</svg>'
}

function compare() {
  const {n,k,order,policy,mask}=state
  series=names.map((_,p)=>Array.from({length:n+1},(_,j)=>
    groups[locate({k:j,cut:0,policy:p})].duplicates[3]))
  const scope=orderLabel(n,order)+' · '+n+(n===1?' store':' stores')+' each'
  put('scope',scope+'. Keep all '+(2*n)+' requests and vary how many stores the listeners share. The number of required stores falls from '+2*n+' to '+n+'.')
  put('axis','Horizontal · shared stores. Each curve uses the same vertical scale from 0 to '+n+' duplicates. The marker shows '+k+' shared.')
  plot()
  put('activeScope',listeners[mask]+' · '+k+' shared · '+(state.cut?'Cut '+$('cut').selectedOptions[0].text:'Intact'))
  $('policyRows').innerHTML=names.map((name,p)=>{
    const g=groups[locate({policy:p})]
    return '<tr><td><button data-rule="'+p+'" aria-pressed="'+(p===policy)+'">'+name+'</button></td>'+
      '<td>'+g.duplicates[mask]+'</td><td>'+g.missed[mask]+'</td></tr>'
  }).join('')
  put('ruleNote',rules[policy])
  document.querySelectorAll('.distribution button').forEach(b=>{
    const active=n===4 && k===4 && policy===2 && !state.cut && mask===3
    b.setAttribute('aria-pressed',active && group.duplicates[mask]===Number(b.dataset.value))
  })
}

const small=groups.filter(g=>g.n===4 && g.k===4 && g.policy===2 && g.cut===0)
function distribution() {
  const counts=Array.from({length:5},(_,v)=>small.filter(g=>g.duplicates[3]===v).length)
  const total=small.reduce((sum,g)=>sum+g.duplicates[3],0)
  put('orderNote','Last receipt gives '+total+' duplicate saves across the '+small.length+' orders. Only '+counts[0]+' orders avoid them all. In each, both visits to every shared store are consecutive. Every other order produces at least two duplicates.')
  document.querySelector('.distribution').innerHTML=counts.map((count,value)=>
    '<button data-value="'+value+'" '+(count?'':'disabled')+' aria-label="'+count+' orders with '+value+' duplicate saves">'+
    '<span>'+count+'</span><b style="height:'+Math.round(count/Math.max(...counts)*95)+'px"></b><small>'+value+'</small></button>').join('')
}
function interaction() {
  const {n,k,order,policy,mask}=state
  const metric=$('metric').value
  const counts=group[metric]
  const [off,a,b,both,I]=counts
  put('context',names[policy]+' · '+n+' each · '+k+' shared · '+orderLabel(n,order)+' · '+(state.cut?'Cut '+$('cut').selectedOptions[0].text:'Intact'))
  $('arms').innerHTML=listeners.map((name,i)=>'<button data-mask="'+i+'" aria-pressed="'+(mask===i)+'">'+
    name+'<strong>'+counts[i]+'</strong><span><b style="width:'+counts[i]/(2*n)*100+'%"></b></span></button>').join('')
  put('formula','Both − A − B + neither = '+both+' − '+a+' − '+b+' + '+off+' = ')
  put('contrast',I)
  const notes={
    duplicates: I?'Neither listener writes twice to a store on its own. '+(I===1?'One extra save occurs':'All '+I+' extra saves occur')+' when they run together.':
      'No duplicate saves in any of these four runs. With both enabled, '+group.missed[3]+' required '+(group.missed[3]===1?'store was':'stores were')+' missed.',
    missed:'Together they miss '+both+' of '+(2*n-k)+' stores. The contrast compares the change from enabling B with and without A. Both listeners can cover the same obligation, so even complete coverage can give a positive contrast.',
    writes:'This counts successful saves, including repeated saves. The two listeners together saved '+group.duplicates[3]+' extra '+(group.duplicates[3]===1?'copy':'copies')+' and missed '+group.missed[3]+' required '+(group.missed[3]===1?'store.':'stores.')
  }
  put('meaning',notes[metric])
}

function evidence() {
  const hits=forecasts.filter(f=>f.actual===f.expected).length
  const fmt=x=>x.toLocaleString('en-US')
  const slots=groups.reduce((s,g)=>s+g.n*8,0)
  put('record',fmt(traces.length)+' histories per language. All '+fmt(slots)+' delivery slots agreed across runtimes, giving '+fmt(groups.length)+' four-way comparisons. Orders are exhaustive through four stores per listener. At 8, 16 and 32 the study covers four fixed orders each.')
  put('tally',hits+' of '+forecasts.length+' frozen predictions matched')
  $('forecasts').innerHTML=forecasts.map(f=>'<tr><td>'+f.claim+'</td><td>'+f.expected+'</td><td class="'+(f.expected===f.actual?'':'miss')+'">'+f.actual+'</td></tr>').join('')
  put('seal',seal)
}

$('n').onchange=()=>{
  const n=Number($('n').value)
  const mode=orderTypes(state.n).indexOf(state.order)
  show({n,k:state.k===state.n?n:Math.min(n,state.k),order:orderTypes(n)[Math.max(0,mode)]})
}
for(const id of ['policy','cut','mask']) $(id).onchange=()=>show({[id]:Number($(id).value)})
$('order').onchange=()=>show({order:$('order').value})
for(const id of ['k','sweep']) $(id).oninput=()=>show({k:Number($(id).value)})
$('metric').onchange=interaction
function seek(value) {
  stop()
  move(value)
}
$('tick').oninput=()=>seek(Number($('tick').value))
$('prev').onclick=()=>seek(t-1)
$('next').onclick=()=>seek(t+1)
$('first').onclick=()=>seek(group.firsts[state.mask])
$('history').onclick=e=>{
  const button=e.target.closest('button')
  if(button) seek(Number(button.dataset.slot))
}
$('play').onclick=()=>{
  if(timer) return stop()
  if(t===steps.length) move(0)
  put('play','Pause')
  timer=setInterval(()=>move(t+1),steps.length<=8?750:280)
}
function jump(params) {
  show({...initial,...params})
  $('replay').scrollIntoView({block:'start'})
}
$('batch').onclick=()=>jump({n:32,k:32,order:orderTypes(32)[0]})
$('paired').onclick=()=>jump({n:32,k:32,order:orderTypes(32)[2]})
$('double').onclick=()=>jump({n:2,k:2,order:'AABB',cut:1})
$('remote').onclick=()=>jump({n:2,k:1,order:'BBAA',cut:2})
$('policyRows').onclick=e=>{
  const button=e.target.closest('button')
  if(!button) return
  const policy=Number(button.dataset.rule)
  show({policy})
  document.querySelector('[data-rule="'+policy+'"]').focus({preventScroll:true})
}
$('arms').onclick=e=>{
  const button=e.target.closest('button')
  if(button) jump({...state,mask:Number(button.dataset.mask)})
}
function chooseBucket(v) {
  jump({order:small.find(g=>g.duplicates[3]===v).order})
}
document.querySelector('.distribution').onclick=e=>{
  const button=e.target.closest('button')
  if(button) chooseBucket(Number(button.dataset.value))
}
$('small').onclick=()=>chooseBucket(0)
$('export').onclick=()=>{
  const item={line,group,mask:state.mask,trace:traces[line-1],seal}
  const blob=new Blob([JSON.stringify(item,null,2)+'\n'],{type:'application/json'})
  const link=document.createElement('a')
  link.download='S11-line-'+line+'.json'
  link.href=URL.createObjectURL(blob)
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}

distribution()
evidence()
const params=new URLSearchParams(location.search)
const index=Number(params.get('line'))-1
const tick=Number(params.get('t'))
if(Number.isInteger(index)&&index>=0&&index<traces.length) {
  const {n,k,order,cut,policy}=groups[Math.floor(index/4)]
  show({n,k,order,cut,policy,mask:index%4},params.has('t')&&Number.isInteger(tick)?tick:undefined)
} else show(initial)
new ResizeObserver(plot).observe($('growth'))
