'use strict'
const data=window.S03
const $=id=>document.getElementById(id)
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const fmt=n=>Number(n).toLocaleString('en-US')
const escapeAttr=s=>String(s).replaceAll('"','&quot;')
const names={direct:'Publish all',newest:'Newest so far',target:'Wait for final'}
const ranges={n:[8,16,32,64,128,256],w:[2,3,4,5,6,7],k:[1,2,3,4,5,6,7]}
const variables={n:'Modules · N',w:'Writers · W',k:'Shared writers · k'}
const get=(n,w,k)=>data.cells.find(c=>c.n===n && c.w===w && c.k===k)
const at=(axis,x)=>axis==='n'?get(x,3,2):axis==='w'?get(64,x,2):get(64,7,x)
const policy=(c,name)=>c.policies.find(p=>p.name===name)
const metric=(c,name)=>policy(c,name).metrics
const publicPath=(trace,w)=>trace.slice(0,w).replace(/[^1-7]/g,'')
const arrow=word=>[...word].join(' → ')
const numbers=(values,key)=>values.map(v=>`<button data-${key}="${v}">${v}</button>`).join('')
const highlight=(selector,field,value)=>document.querySelectorAll(selector).forEach(b=>{
  b.setAttribute('aria-pressed',String(b.dataset[field]===String(value)))
})
let axis='k',size=7,lang='js',rank=0,stage=7,swap=null,timer=null
let atlasK=7,selected=0,columns=[]
const current=()=>at(axis,size)
const orders=()=>data.orders[current().w]
const language=()=>lang==='js'?'JavaScript':'TypeScript'

function fan(){
  const threads=many(7,i=>{
    const y=13+20*i, end=73
    const lines=many(9,j=>`<path d="M28 ${y} C115 ${y+(j-4)*6} 139 ${end+(4-j)*6} 252 ${end}"/>`).join('')
    return `<g fill="none" stroke="currentColor" stroke-width=".42">${lines}<circle cx="23" cy="${y}" r="4.5" stroke-width="1"/></g>`
  }).join('')
  const flower=many(24,i=>`<ellipse rx="36" ry="11" transform="rotate(${i*7.5})"/>`).join('')
  $('fan').innerHTML=`<svg viewBox="0 0 335 146">${threads}
   <g transform="translate(268 73)" stroke="currentColor">
    <circle r="40" fill="var(--paper)" stroke-width=".55"/><g fill="none" stroke-width=".62">${flower}</g>
    <circle r="8" fill="var(--paper)"/><circle r="4" fill="currentColor"/>
   </g></svg>`
}

function repository(c){
  const roles=c[lang+'Roles'], cols=Math.ceil(Math.sqrt(c.n))
  const rows=Math.ceil(c.n/cols)
  const colors={P:'var(--rust)',C:'var(--sea)', '.':'#e6d9c9'}
  const titles={P:'display writer',C:'cache writer','.':'unrelated helper'}
  const files=[...roles].map((role,i)=>{
    const x=(i%cols)*19, y=Math.floor(i/cols)*19
    return `<g transform="translate(${x} ${y})" data-role="${role}"><title>Module ${i+1} · ${titles[role]}</title>
    <path d="M2 0H11L16 5V17H2Z" fill="${colors[role]}"/>
    <path d="M11 0V5H16 M5 9H13 M5 12H11" stroke="var(--paper)" stroke-width="1" fill="none"/></g>`
  }).join('')
  $('repoCount').textContent=fmt(c.n)+' modules'
  $('files').innerHTML=`<svg viewBox="0 0 ${cols*19} ${rows*19}" role="img" aria-label="${c.n} modules, ${c.k} display writers and ${c.w-c.k} independent writers">${files}</svg>`
  $('roles').innerHTML=[['P','Display writers'],['C','Cache writers'],['.','Unrelated helpers']].map(([role,label])=>
    `<div><strong style="color:${role==='.'?'var(--muted)':colors[role]}">${[...roles].filter(r=>r===role).length}</strong><span>${label}</span></div>`).join('')
}
function curve(label,values,ink){
  const ticks=ranges[axis], max=Math.max(...values), chosen=ticks.indexOf(size)
  const x=i=>9+186*i/(ticks.length-1)
  const y=v=>42-34*v/max
  const dots=values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="${i===chosen?4.5:2.4}" stroke="currentColor" stroke-width="1.5" fill="${i===chosen?'currentColor':'var(--paper)'}"><title>${ticks[i]} · ${fmt(v)}</title></circle>`).join('')
  return `<div class="curve" style="color:${ink}"><span>${label}</span>
    <svg viewBox="0 0 204 50" role="img" aria-label="${escapeAttr(ticks.map((v,i)=>v+' gives '+values[i]).join(', '))}">
      <path d="M9 42H195" stroke="var(--hair)" fill="none"/>
      <path d="M${x(chosen)} 5V46" stroke="var(--muted)" stroke-dasharray="2 3" stroke-width=".8"/>
      <polyline points="${values.map((v,i)=>x(i)+','+y(v)).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.65"/>${dots}
    </svg><strong>${fmt(values[chosen])}</strong></div>`
}
function growth(){
  const c=current(), ticks=ranges[axis], sweep=ticks.map(x=>at(axis,x))
  highlight('[data-axis]','axis',axis)
  if ($('scale').dataset.dimension!==axis){
    $('scale').innerHTML=numbers(ticks,'value')
    $('scale').dataset.dimension=axis
  }
  highlight('#scale button','value',size)
  highlight('[data-lang]','lang',lang)
  $('variable').textContent=variables[axis]
  $('held').textContent={
    n:'Add pure helpers. Keep three writers, two of them on the display.',
    w:'Replace helpers with private writers. Keep 64 modules and two display writers.',
    k:'Redirect writers from private caches to one display. Keep 64 modules and seven writers.'
  }[axis]
  repository(c)
  $('domain').textContent=variables[axis].split(' · ')[0]+'  '+ticks[0]+' → '+ticks.at(-1)
  $('curves').innerHTML=curve('All arrival orders',sweep.map(x=>data.orders[x.w].length),'var(--ink)')+
    curve('Orders reaching the display',sweep.map(x=>metric(x,'direct').inputs),'var(--rust)')+
    curve('Required display histories',sweep.map(x=>metric(x,'newest').histories),'var(--sea)')
  const count=metric(c,'direct').inputs, needed=metric(c,'newest').histories
  const multiple=data.orders[c.w].length/count
  $('lesson').textContent={
    n:'The repository has '+c.n+' modules. From 8 through 256, every recording stays identical. The extra helpers never touch the display.',
    w:fmt(data.orders[c.w].length)+' full orders reduce to two display orders. '+(multiple===1?'Both writers currently share the screen. Add a private writer to see the difference.':'Each display order appears '+fmt(multiple)+' times. Moving a private write never changes what the display publishes.'),
    k:count===1?'Only one writer can reach the display. All 5,040 arrival orders lead to the same update.':
      fmt(count)+' orders reach the display. '+(needed===count?'Each requires a different sequence of updates.':
      'They require only '+fmt(needed)+' different sequences of visible revisions. Older arrivals can be ignored once a newer revision appears.')
  }[axis]
  $('proof').innerHTML=`<table><thead><tr><th>Writer</th><th>After first turn</th><th>Moved first</th><th>Moved last</th></tr></thead><tbody>${c.witnesses.map(x=>
    `<tr><td>${x.id} · ${x.after?'Display':'Cache'}</td><td>${x.before} → ${x.after}</td><td>${arrow(x.first)}</td><td>${arrow(x.last)}</td></tr>`).join('')}</tbody></table>`
}

function example(c,kind){
  const asc=data.orders[c.w][0]
  if (kind==='down') return [...asc].reverse().join('')
  if (kind==='hidden' && c.k>=3) return '21'+asc.slice(2)
  if (kind==='cache') {
    const prior=orders()[rank]
    const caches=[...prior].filter(id=>+id>c.k).join('')
    const display=[...prior].filter(id=>+id<=c.k).join('')
    return prior.startsWith(caches)?display+caches:caches+display
  }
  return asc
}
function resize(value){
  const before=orders()[rank]
  const next=at(axis,value)
  const kept=[...before].filter(id=>+id<=next.w).join('')
  const extra=data.orders[next.w][0].slice(kept.length)
  load(axis,value,kept+extra)
}
function stop(){
  clearInterval(timer)
  timer=null
}
function load(axisName,value,order){
  stop()
  axis=axisName
  size=value
  const c=current()
  rank=orders().indexOf(order??example(c,'hidden'))
  if(rank===-1) throw Error('Unknown order')
  stage=c.w
  swap=null
  growth()
  replay()
  summary()
}
function gotoOrder(index){
  stop()
  rank=Math.max(0,Math.min(orders().length-1,Math.trunc(index)))
  stage=current().w
  swap=null
  replay()
}
function required(c,order){
  let highest=0
  return [...order].map(s=>{
    if(+s<=c.k) highest=Math.max(highest,+s)
    return highest
  })
}
function scoreLine(c,p,truth,stepCount){
  const trace=p[lang][rank]
  const cells=many(c.w,i=>{
    const value=Number(trace[c.w+i])
    const ok=value===truth[i], action=trace[i]
    const state=action==='.'?'No write':/[a-g]/.test(action)?'Private cache write':'Published '+action
    const symbol=action==='.'?'·':/[a-g]/.test(action)?'C':ok?'✓':'×'
    const status='Step '+(i+1)+' · '+state+' · display '+value+' · expected '+truth[i]
    return `<button data-step="${i+1}" data-visible="${value}" data-action="${action}" title="${status}" aria-label="${status}" class="${i>=stepCount?'future':ok?'valid':'invalid'} ${i===stepCount-1?'current':''}">${value}<small>${!ok?'×':symbol}</small></button>`
  }).join('')
  return `<span>${names[p.name]}</span>${cells}`
}
function replay(){
  const c=current(),order=orders()[rank],truth=required(c,order)
  $('rank').max=orders().length
  $('rank').value=rank+1
  $('scrub').max=orders().length
  $('scrub').value=rank+1
  $('of').textContent='of '+fmt(orders().length)
  $('previous').disabled=rank===0
  $('next').disabled=rank===orders().length-1
  $('play').textContent=timer?'Ⅱ  Pause':stage===c.w?'↻  Replay':'▶  Play'
  $('presets').querySelector('[data-order=hidden]').disabled=c.k<3
  $('presets').querySelector('[data-order=cache]').disabled=c.k===c.w
  document.querySelector('.status').textContent=c.n+' modules · '+c.w+' writers · '+c.k+' shared'
  const header=[...order].map((id,i)=>
    `<button data-swap="${i}" aria-pressed="${swap===i}" class="writer ${+id<=c.k?'public':'private'}" aria-label="Writer ${id}, ${+id<=c.k?'display':'cache'}, select to swap">${id}</button>`).join('')
  const target=truth.map((v,i)=>`<button data-step="${i+1}" class="expected ${i>=stage?'future':''}" aria-label="Step ${i+1}, required value ${v}">${v}</button>`).join('')
  $('board').style.setProperty('--w',c.w)
  $('board').innerHTML=`<span>Arrival order</span>${header}<span>Required</span>${target}`+c.policies.map(p=>scoreLine(c,p,truth,stage)).join('')
  let note
  if(swap!==null) note='Writer '+order[swap]+' selected. Choose another writer to exchange their arrival positions.'
  else if(stage===0) note='The display is empty. Each revision arrives once.'
  else {
    const now=stage-1, id=+order[now]
    const by=(p)=>policy(c,p)[lang][rank][c.w+now]
    if(stage===c.w){
      const hidden=c.policies.filter(p=>{
        const out=p[lang][rank].slice(c.w)
        return +out.at(-1)===c.k && out!==truth.join('')
      }).map(p=>names[p.name])
      note=hidden.length?hidden.map(n=>'“'+n+'”').join(' and ')+(hidden.length===1?' ends':' end')+' correctly despite earlier errors. Select a red value to see which update was wrong.':
        c.policies.every(p=>p[lang][rank].slice(c.w)===truth.join(''))?'Every rule meets the contract on this order.':
        'An older revision arrived after the highest one. Publish all leaves the display on revision '+by('direct')+' instead of '+c.k+'.'
    } else if (id>c.k) note='Writer '+id+' updated only its private cache. The display should stay at '+truth[now]+'.'
    else if(+by('direct')!==truth[now]) note='Revision '+id+' is older than '+truth[now]+'. “Publish all” shows an obsolete revision. “Newest so far” keeps '+truth[now]+'.'+(+by('target')!==truth[now]?' “Wait for final” still shows nothing.':'')
    else if(+by('target')!==truth[now]) note='Revision '+id+' is the newest available. “Wait for final” withholds it while waiting for '+c.k+'.'
    else note='Revision '+id+' is now the highest available. All three rules show it.'
  }
  $('explain').textContent=note
}
function play(){
  swap=null
  if(timer){stop();replay();return}
  if(stage===current().w) stage=0
  timer=setInterval(()=>{
    stage++
    if(stage===current().w) stop()
    replay()
  },870)
  replay()
}
function summary(){
  const c=current()
  const size=orders().length
  $('allOrders').textContent=fmt(size)
  const rows=c.policies.map(({name,metrics:m})=>
    `<tr><td>${names[name]}</td><td>${fmt(m.histories)}</td><td>${fmt(m.final)}</td><td class="ok">${fmt(m.correct)}</td><td class="${m.hidden?'bad':''}">${fmt(m.hidden)}</td></tr>`).join('')
  $('score').innerHTML=`<table><thead><tr><th>Rule</th><th>Histories</th><th>End</th><th>Every step</th><th>Hidden</th></tr></thead><tbody>${rows}</tbody></table>`
  const d=metric(c,'direct'),g=metric(c,'newest'),t=metric(c,'target')
  $('scoreText').textContent=c.k===1?'One display writer leaves no competing revision. All three rules agree.':
    'Publish all makes '+fmt(d.publicWrites-g.publicWrites)+' obsolete writes. Wait for final skips '+fmt(g.publicWrites-t.publicWrites)+' required writes. Newest so far keeps all '+fmt(g.publicWrites)+' useful writes across these orders.'
}

function atlas(k){
  atlasK=k
  const c=get(64,7,k)
  const groups=new Map()
  const series=policy(c,'newest')[lang]
  series.forEach((trace,i)=>{
    const key=publicPath(trace,c.w)
    if(!groups.has(key)) groups.set(key,{path:key,index:i,count:0})
    groups.get(key).count++
  })
  const mask=key=>[...key].reduce((sum,s)=>sum+2**(+s-1),0)
  columns=[...groups.values()].sort((a,b)=>mask(a.path)-mask(b.path))
  highlight('[data-k]','k',k)
  $('atlasTotal').textContent=fmt(series.length)+' orders · '+columns.length+(columns.length===1?' history':' histories')
  const labels=many(k,i=>`<span>Rev. ${i+1}</span>`).join('')
  const bars=columns.map(({path,count},i)=>{
    const caption=arrow(path)+' · '+fmt(count)+(count===1?' order':' orders')
    return `<button data-column="${i}" aria-label="${caption}" title="${caption}">${many(k,j=>`<i class="${path.includes(String(j+1))?'filled':''}"></i>`).join('')}</button>`
  }).join('')
  $('punch').innerHTML=`<div>${labels}</div><div class="matrix" style="--count:${columns.length}">${bars}</div>`
  $('bound').textContent=k===1?'One writer yields one required history. All policies agree.':
    'The display needs at least '+columns.length+' distinct histories. Each one is required by some arrival order. Waiting for revision '+k+' alone loses '+(columns.length-1)+' of them.'
  choose(0)
}
function choose(i){
  selected=i
  const group=columns[i]
  highlight('[data-column]','column',i)
  $('path').textContent=arrow(group.path)
  $('frequency').textContent=fmt(group.count)+' / 5,040'
  const b=$('punch').querySelector('[aria-pressed="true"]')
  const parent=b.parentElement
  if(b.offsetLeft<parent.scrollLeft || b.offsetLeft+b.offsetWidth>parent.scrollLeft+parent.clientWidth){
    parent.scrollLeft=b.offsetLeft-parent.clientWidth/2
  }
}
function source(){
  $('source').textContent=window.S03_SOURCE[$('file').value][lang]
  $('compiler').textContent=language()+' · Strict TypeScript passed. The compiler rejected the deliberately malformed revision with TS2322. All normalized programs matched.'
}
function audit(){
  const {versions,seal,verdicts}=data
  const [cells,pairs,steps,differences]=verdicts[1].observed
  $('audit').innerHTML=[[verdicts.filter(v=>v.match).length+' / '+verdicts.length,'Forecasts matched'],[fmt(pairs),'Language pairs'],[fmt(steps*2),'Recorded steps'],[differences,'Trace differences']].map(([n,t])=>`<div><strong>${n}</strong><span class="micro">${t}</span></div>`).join('')
  const labels=[
    'Compiler diagnostics, normalized equivalence and catalog size',
    'Configurations, pairs, steps per language, unequal traces and role maps',
    'Different sets of recordings and module maps as N grows',
    'Arrival orders, direct histories and direct passes as W grows',
    'Display inputs and visible histories as k grows',
    'Publish all, correct endings as k grows',
    'Entirely correct runs as k grows',
    'Hidden failures as k grows',
    'Ambiguous projections, failed caches, positive and negative prefix witnesses, changed orders',
    'Seven shared writers, publications, stale runs, missed updates and distinct final values'
  ]
  $('predictions').innerHTML=verdicts.map(({id,match,predicted,observed},i)=>
    `<div class="verdict"><div class="row"><span>${id} · ${labels[i]}</span><b class="${match?'ok':'bad'}">${match?'Match':'Miss'}</b></div>
    <code>Frozen &nbsp; ${JSON.stringify(predicted)}</code><code>Observed ${JSON.stringify(observed)}</code></div>`).join('')
  $('digest').textContent=seal+' · Node '+versions.node+' · TypeScript '+versions.typescript+' · '+cells+' repositories'
}
$('download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(data)+'\n'],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='cape-s03-results.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('atlasScale').innerHTML=numbers(ranges.k,'k')
$('short').onclick=()=>choose(0)
$('long').onclick=()=>choose(columns.length-1)
$('jump').onclick=()=>{
  load('k',atlasK,data.orders['7'][columns[selected].index])
  $('replay').scrollIntoView()
  $('play').focus({preventScroll:true})
}
$('reset').onclick=()=>load('k',7)
$('file').onchange=source
$('rank').onchange=e=>gotoOrder(Number(e.target.value)-1)
$('scrub').oninput=e=>gotoOrder(Number(e.target.value)-1)
$('next').onclick=()=>gotoOrder(rank+1)
$('previous').onclick=()=>gotoOrder(rank-1)
$('play').onclick=play
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button) return
  const d=button.dataset
  if(d.lang){
    lang=d.lang
    const old=selected
    growth()
    replay()
    source()
    atlas(atlasK)
    choose(old)
  }
  if(d.axis) load(d.axis,ranges[d.axis].at(-1))
  if(d.value) resize(+d.value)
  if(d.tour){
    load(d.tour,ranges[d.tour].at(-1))
    $('growth').scrollIntoView({block:'nearest'})
  }
  if(d.order) gotoOrder(orders().indexOf(example(current(),d.order)))
  if(d.step){
    stop()
    swap=null
    stage=+d.step
    const pos=[...$('board').children].indexOf(button)
    replay()
    $('board').children[pos].focus({preventScroll:true})
  }
  if(d.swap!==undefined){
    stop()
    const i=+d.swap
    if(swap===null){swap=i;replay()}
    else {
      const moved=[...orders()[rank]]
      ;[moved[swap],moved[i]]=[moved[i],moved[swap]]
      gotoOrder(orders().indexOf(moved.join('')))
    }
    $('board').querySelector('[data-swap="'+i+'"]').focus({preventScroll:true})
  }
  if(d.k) atlas(+d.k)
  if(d.column!==undefined) choose(+d.column)
})
fan()
load('k',7)
atlas(7)
source()
audit()
