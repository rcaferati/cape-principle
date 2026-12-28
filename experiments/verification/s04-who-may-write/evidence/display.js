'use strict'
const $=id=>document.getElementById(id)
const data=window.S04
const titles={local:'Local checks',guard:'Guarded commit',pure:'Pure transition'}
const modes={fixed:'All updated',miss:'Miss one check',deny:'Block one site'}
const fmt=x=>x.toLocaleString('en-US')
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i+1))
const digits=n=>many(n,i=>i).join('')
const first=(n,i)=>i+digits(n).replace(String(i),'')
const get=n=>data.cells[n-1]
const sum=(group,metric)=>group.reduce((x,r)=>x+r.metrics[metric],0)
const count=(n,mode)=>get(n).orders.length*(mode==='fixed'?n+1:mode==='miss'?n:1)
const highlight=(css,key,value)=>document.querySelectorAll(css).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[key]===String(value))))
let n=7,mode='fixed',site=4,foreign=6,rank=3600,step=7,lang='js',timer=null,swap=null
const rows=()=>get(n).designs
const orders=()=>get(n).orders
const variant=(d,kind,index=1)=>{
  if(kind==='miss' && d.sites===1) kind='prior'
  const id=kind==='miss'||kind==='deny'?Math.min(index,d.sites):0
  return d.variants.find(v=>v.kind===kind && v.site===id)
}
function subset(d,kind,index){
  const cases=variant(d,kind,index).conditions
  return kind==='miss'?cases.slice(1):cases
}
function permissionArt(){
  const rings=many(48,i=>`<ellipse rx="46" ry="22" transform="rotate(${i*3.75})"/>`).join('')
  const ticks=many(72,i=>`<path d="M0 -55v${i%6?3:6}" transform="rotate(${i*5})"/>`).join('')
  const coils=many(10,i=>`<path d="M-90 ${i-5} Q-45 ${11-i*2} 0 ${i-5} T90 ${i-5}"/>`).join('')
  $('sealArt').innerHTML=`<svg viewBox="0 0 335 140">
    <g transform="translate(82 64) rotate(-12)" stroke="currentColor" fill="none">
      <g transform="translate(138 0)" stroke-width=".45">${coils}</g>
      <path stroke-width="1.1" d="M43 -8H233V8H223V27H213V17H204V28H191V8H43Z"/>
      <path stroke-width="1" d="M61 -11V11 M65 -12V12 M71 -9V9 M190 -9V9 M197 -9V9 M220 -9V9"/>
      <circle r="50" stroke-width=".5" fill="var(--paper)"/>
      <g stroke-width=".52">${rings}${ticks}</g>
      <circle r="19"/><circle r="16" stroke-width=".5"/>
      <path d="M-3 0a5 5 0 1 1 6 0l2 9h-10z" fill="currentColor"/>
    </g></svg>`
}

// The routing drawing describes code locations. Schedule counts are read from recordings.
function diagram(d){
  const local=d.name==='local', pure=d.name==='pure'
  const x=i=>156+(i-(n+1)/2)*44
  const bad=i=>mode!=='fixed'&&(!local||i===site)
  const ink=i=>bad(i)?'var(--rust)':'var(--sea)'
  const flow=(a,b,y,z,col)=>`<path d="M${a} ${y} C${a} ${(y+z)/2} ${b} ${(y+z)/2} ${b} ${z}" stroke="${col}" fill="none" stroke-width="1.15"/>`
  const inputs=many(n,i=>`<g><circle r="12" cx="${x(i)}" cy="17" stroke="var(--hair)" fill="var(--white)"/><text x="${x(i)}" y="21">${i}</text></g>${flow(x(i),local?x(i):156,29,70,ink(i))}`).join('')
  const sites=many(d.sites,i=>{
    const cx=local?x(i):156
    const mark=!bad(i)?'M-6 0l4 4 8 -9':mode==='miss'?'M-6 0H6':'M-5 -5L5 5M-5 5L5 -5'
    const node=`<g transform="translate(${cx} 76)" stroke="${ink(i)}" fill="var(--paper)">
       <circle r="15" stroke-width="1.1"/><circle r="12.3" stroke-width=".5"/>
       <path d="${mark}" fill="none" stroke-width="2" stroke-linecap="round"/>
       <title>Policy site ${i} · ${!bad(i)?'checks account and revision':mode==='miss'?'checks revision only':'denies all'}</title></g>`
    const end=pure?113:153
    return (mode==='deny'&&bad(i)?'':flow(cx,156,86,end,ink(i)))+node
  }).join('')
  const route=pure?`<rect x="119" y="110" width="74" height="23" rx="3" fill="var(--paper)" stroke="var(--muted)"/><text x="156" y="125">Execute</text>${mode==='deny'?'':flow(156,156,133,154,'var(--sea)')}`:''
  const descriptor=pure?'Decide':'Commit'
  return `<svg viewBox="0 0 312 184" role="img" aria-label="${titles[d.name]}, ${n} inputs and ${d.sites} decision sites">
    <g text-anchor="middle">${inputs}${sites}${route}
    ${local?'':'<text x="182" y="80" class="label" text-anchor="start">'+descriptor+'</text>'}
    <g transform="translate(156 164)"><rect x="-53" y="-13" width="106" height="26" rx="2" stroke="var(--ink)" fill="var(--paper)"/><text y="4">Display</text></g>
    </g></svg>`
}
function overview(){
  const denominator=count(n,mode)
  const fixed=mode==='fixed'
  const metric=fixed?'correct':mode==='miss'?'unsafe':'blocked'
  const scores=rows().map(d=>sum(subset(d,mode,site),metric))
  const checks=sum(subset(rows()[0],'fixed'),'permissions')
  const labels={
    fixed:'Publish a reply only if it belongs to the active account and is newer than the display.',
    miss:'Skip the account check at one local site and at the sole site in each shared design.',
    deny:'One site refuses every reply it receives. All replies belong to the active account.'
  }
  $('scope').textContent=labels[mode]
  $('siteLabel').hidden=fixed
  $('site').value=site
  $('architectures').innerHTML=rows().map((d,i)=>{
    const desc={local:'Each writer checks its own reply and can update the display.',
      guard:'Writers submit replies to one operation that checks and writes.',
      pure:'One rule returns a proposed change. An executor applies it.'}[d.name]
    return `<article>
      <div class="row"><h3>${titles[d.name]}</h3><span class="micro">${d.sites} ${d.sites===1?'site':'sites'}</span></div>
      <p class="description">${desc}</p>
      ${diagram(d)}
      <div class="total"><strong class="${fixed?'ok':'bad'}">${fmt(scores[i])}</strong><span>/ ${fmt(denominator)}</span></div>
      <p class="micro">${fixed?'Correct histories':mode==='miss'?'Wrong-account writes':'Histories missing updates'}</p>
    </article>`
  }).join('')
  const a=fmt(scores[0]), b=fmt(scores[1])
  $('lesson').textContent=n===1?'One writer gives every design a single rule site. Try more writers to see how their responsibilities diverge.':
    fixed?'Each design made '+fmt(checks)+' account checks. The shared designs reduced the number of places to update from '+n+' to one.':
    mode==='miss'?'Missing writer '+site+'’s check affects '+a+' cases. The shared check protects every writer, so leaving it out affects '+b+'.':
    'Blocking writer '+site+' loses required updates in '+a+' orders. Blocking the shared site loses them in all '+b+'.'
}
function recording(c,d,kind,index,f,language,at){
  const {n}=c
  const start=2*n*at
  const raw=variant(d,kind,index).conditions[f][language]
  return {actions:raw.slice(start,start+n),values:raw.slice(start+n,start+2*n)}
}
function code(){
  const name=$('file').value
  const d=rows().find(d=>d.name===name)
  const v=d&&variant(d,mode,site)
  const key=d?[name,n,v.kind,v.site].join('-'):'fixture'
  $('filename').textContent=key+(lang==='js'?'.mjs':'.ts')
  $('source').textContent=window.S04_SOURCE[key][lang]
}
function controls(){
  highlight('[data-mode]','mode',mode)
  highlight('[data-size]','size',n)
  highlight('[data-lang]','lang',lang)
  const revs=many(n,i=>`<option value="${i}">Writer ${i}</option>`).join('')
  $('site').innerHTML=revs
  $('foreign').innerHTML='<option value="0">None</option>'+revs
  $('foreign').value=foreign
  $('foreign').disabled=mode==='deny'
  $('status').textContent=n+(n===1?' writer':' writers')+' · '+modes[mode]+(mode==='fixed'?'':' · Local site '+site)
}
function displayRow(name,r,truth){
  const cells=many(n,i=>{
    const action=r.actions[i-1],value=r.values[i-1],ok=value===truth[i-1]
    const text='Step '+i+' · '+name+' · '+(action==='.'?'No write':'Wrote '+action)+' · display '+value+' · required '+truth[i-1]
    return `<button data-step="${i}" data-action="${action}" data-visible="${value}" class="${i>step?'future':ok?'valid':'invalid'} ${i===step?'current':''}" title="${text}" aria-label="${text}">${value}<small>${!ok?'×':action==='.'?'·':'✓'}</small></button>`
  }).join('')
  return `<span>${name}</span>${cells}`
}
function replay(){
  const c=get(n),order=orders()[rank],group=c.designs
  $('rank').value=rank+1
  $('rank').max=orders().length
  $('scrub').max=orders().length
  $('scrub').value=rank+1
  $('previous').disabled=rank===0
  $('next').disabled=rank===orders().length-1
  $('play').textContent=timer?'Ⅱ  Pause':step===n?'↻  Replay':'▶  Play'
  const trace=(d,kind)=>recording(c,d,kind,site,foreign,lang,rank)
  const old=trace(group[0],'prior'),runs=group.map(d=>trace(d,mode))
  let peak=0
  const truth=[...order].map(id=>{
    if(+id!==foreign) peak=Math.max(peak,+id)
    return String(peak)
  }).join('')
  const header=[...order].map((id,i)=>
    `<button data-swap="${i}" aria-pressed="${swap===i}" class="writer ${+id===foreign?'foreign':''}" aria-label="Writer ${id}, ${+id===foreign?'previous':'active'} account, select to swap">${+id===foreign?'○ ':''}${id}</button>`).join('')
  const target=[...truth].map((v,i)=>`<button data-step="${i+1}" class="expected ${i>=step?'future':''}" aria-label="Step ${i+1}, required value ${v}">${v}</button>`).join('')
  $('board').style.setProperty('--w',n)
  $('board').innerHTML=`<span>Arrival order</span>${header}<span>Required</span>${target}`+
    displayRow('Old rule',old,truth)+group.map((d,i)=>displayRow(titles[d.name],runs[i],truth)).join('')
  const event=+order[step-1],missing=[...truth].filter((v,i)=>v!==(truth[i-1]??'0') && old.actions[i]==='.').length
  let note
  if(swap!==null) note='Writer '+order[swap]+' selected. Choose another revision to swap their arrival positions.'
  else if(!step) note='The display starts empty. Each writer will deliver one reply.'
  else if(step===n){
    if(mode==='deny') note='The shared site refuses every valid write. '+(runs[0].values===truth?'The local refusal is harmless on this order because a higher revision arrived first.':'The local refusal loses a required update from writer '+site+'.')
    else if(old.values===truth) note=foreign?'A higher active revision arrived first. The previous-account reply is too old to expose the missing check on this order.':'All replies belong to the active account. The old rule and the updated designs agree.'
    else {
      const ending=old.values.at(-1)===truth.at(-1)
      note='The old rule displayed revision '+foreign+' from the previous account'+(missing?' and suppressed '+missing+' required '+(missing===1?'update':'updates'):'')+'. '
      note+=ending?'The final value hides the error. ':'The final value is still wrong. '
      if(mode==='miss') note+=runs[0].values===truth?'Only the two shared designs repeat it here.':'All three incomplete designs repeat it.'
    }
  } else {
    const wanted=truth[step-1]
    if(event===foreign) note='Revision '+event+' belongs to the previous account. The display should stay at '+wanted+'.'
    else if(wanted===truth[step-2]) note='Revision '+event+' is older than the highest active reply. The display should remain at '+wanted+'.'
    else note='Revision '+event+' should appear now.'+(old.actions[step-1]==='.'?' The old rule is still holding a higher revision from the previous account.':'')
    const wrong=group.filter((_,i)=>runs[i].values[step-1]!==wanted)
    if(wrong.length) note+=' Incorrect in '+wrong.map(d=>titles[d.name]).join(', ')+'.'
  }
  $('explain').textContent=note
}
function stop(){clearInterval(timer);timer=null}
function play(){
  swap=null
  if(timer){stop();replay();return}
  if(step===n)step=0
  timer=setInterval(()=>{
    step++
    if(step===n)stop()
    replay()
  },880)
  replay()
}
function go(index){
  stop()
  rank=Math.max(0,Math.min(orders().length-1,Math.trunc(index)))
  step=n
  swap=null
  replay()
}

function faults(){
  const {orders,designs}=get(n)
  const total=n*orders.length
  $('denominator').textContent=fmt(total)+' cases with one previous-account reply'
  const all=designs.flatMap((d,index)=>many(d.sites,i=>{
    const affected=subset(d,'miss',i)
    return {index,i,label:index===0?'Local site '+i:titles[d.name],
      hidden:sum(affected,'hidden'),unsafe:sum(affected,'unsafe')}
  }))
  $('bars').innerHTML=all.map(({index,i,label,hidden,unsafe})=>
    `<button class="bar" data-fault="${index}" data-id="${i}" title="${fmt(hidden)} hidden, ${fmt(unsafe-hidden)} wrong endings">
      <span>${label} ↗</span><span class="line"><i style="width:${100*hidden/total}%"></i><i style="width:${100*(unsafe-hidden)/total}%"></i></span>
      <strong>${fmt(unsafe)}</strong></button>`).join('')
  const shared=all.at(-1)
  $('union').textContent=n===1?'With a single writer, omitting any design’s check lets the previous-account reply through.':
    'The shared omission exposes '+fmt(shared.unsafe)+' cases. Each appears in exactly one local row. In '+fmt(shared.hidden)+' of those cases, a later active reply repairs the display before the end.'
}
function costs(){
  const c=get(n)
  const items=[['Account rule sites','sites'],['Display assignment sites','sinks'],['Account checks','permissions'],['Revision comparisons','comparisons'],['Pure transition calls','transitions'],['Effects executed','effects'],['Display writes','writes'],['Incorrect histories','errors']]
  const traffic=count(n,'fixed')
  $('costTotal').textContent=fmt(traffic)+' cases · full rule'
  $('costTable').innerHTML=items.map(([label,key])=>`<tr><td>${label}</td>${c.designs.map(d=>{
    const group=subset(d,'fixed')
    const value=key==='errors'?traffic-sum(group,'correct'):d[key]??sum(group,key)
    return `<td>${fmt(value)}</td>`
  }).join('')}</tr>`).join('')
  $('tradeoff').textContent='The pure transition produces a plan for each reply. Its executor applies '+fmt(sum(subset(c.designs[2],'fixed'),'effects'))+' effects. The three displays agree after every step.'
}
function render(){
  controls()
  overview()
  replay()
  code()
  faults()
  costs()
}
function select({width=n,kind=mode,at=site,other=foreign,order}={}){
  stop()
  swap=null
  const last=orders()[rank]
  n=width
  mode=kind
  site=Math.min(n,at)
  foreign=kind==='deny'?0:Math.min(n,other)
  const kept=[...last].filter(s=>+s<=n).join('')
  rank=orders().indexOf(order??kept+digits(n).slice(kept.length))
  if(rank<0) throw Error('Unknown order')
  step=n
  render()
}
function jump(){
  $('replay').scrollIntoView()
  $('play').focus({preventScroll:true})
}
function preset(which){
  if(which==='hidden')select({width:7,kind:'fixed',at:4,other:6,order:first(7,6)})
  if(which==='leak')select({width:7,kind:'miss',at:4,other:6,order:first(7,6)})
  if(which==='last')select({width:7,kind:'miss',at:7,other:7,order:first(7,7)})
  if(which==='deny')select({width:7,kind:'deny',at:4,order:digits(7)})
}
function audit(){
  const {versions,seal,verdicts}=data
  let pairs=0,snapshots=0
  for(const c of data.cells) for(const d of c.designs)for(const build of d.variants){
    const runs=c.orders.length*build.conditions.length
    pairs+=runs
    snapshots+=2*c.n*runs
  }
  $('audit').innerHTML=[[verdicts.filter(v=>v.match).length+' / '+verdicts.length,'Forecasts matched'],[data.compiler.modules,'Paired builds'],[fmt(pairs),'Paired runs'],[fmt(snapshots),'Display snapshots']].map(([value,t])=>`<div><strong>${value}</strong><span class="micro">${t}</span></div>`).join('')
  const labels=[
    'Compiler diagnostics, normalized equivalence and generated builds',
    'Build count, language differences, architecture differences and clean baseline differences',
    'Locations of the rule and the display assignments',
    'All-active histories, correct orders and violations with the full rule',
    'Operation counts with seven writers and all account conditions',
    'Unsafe orders by previous-account revision under the old rule',
    'Old rule, seven writers and one previous-account delivery',
    'One omitted check, orders with a wrong-account publication per site',
    'One blocked site, all-active orders missing an update per site',
    'Invalid publications and missed updates by size, then missed updates summed across single-site blocks at seven'
  ]
  $('predictions').innerHTML=verdicts.map(({id,match,predicted,observed},i)=>
    `<div class="verdict"><div class="row"><span>${id} · ${labels[i]}</span><b class="${match?'ok':'bad'}">${match?'Match':'Miss'}</b></div>
    <code>Frozen &nbsp; ${JSON.stringify(predicted)}</code><code>Observed ${JSON.stringify(observed)}</code></div>`).join('')
  $('digest').textContent=seal+' · Node '+versions.node+' · TypeScript '+versions.typescript
}
$('download').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(data)+'\n'],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='cape-s04-results.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
}
for(const target of ['sizes','costSizes','faultSizes']){
  $(target).innerHTML=many(7,i=>`<button data-size="${i}">${i}</button>`).join('')
}
$('reset').onclick=()=>{lang='js';preset('hidden')}
$('file').onchange=code
$('site').onchange=e=>select({at:+e.target.value})
$('foreign').onchange=e=>select({other:+e.target.value})
$('rank').onchange=e=>go(+e.target.value-1)
$('scrub').oninput=e=>go(+e.target.value-1)
$('next').onclick=()=>go(rank+1)
$('previous').onclick=()=>go(rank-1)
$('play').onclick=play
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  const d=button.dataset
  if(d.lang){lang=d.lang;highlight('[data-lang]','lang',lang);replay();code()}
  if(d.size)select({width:+d.size})
  if(d.mode)select({kind:d.mode,other:mode==='deny'?Math.max(1,n-1):foreign})
  if(d.case){preset(d.case);jump()}
  if(d.fault!==undefined){
    const id=+d.fault===0?+d.id:Math.max(1,n-1)
    select({kind:'miss',at:+d.fault===0?id:site,other:id,order:first(n,id)})
    $('file').value=rows()[+d.fault].name
    code()
    jump()
  }
  if(d.step){
    stop()
    swap=null
    step=+d.step
    const pos=[...$('board').children].indexOf(button)
    replay()
    $('board').children[pos].focus({preventScroll:true})
  }
  if(d.swap!==undefined){
    stop()
    const i=+d.swap
    if(swap===null){swap=i;replay()}
    else{
      const moved=[...orders()[rank]]
      ;[moved[swap],moved[i]]=[moved[i],moved[swap]]
      go(orders().indexOf(moved.join('')))
    }
    $('board').querySelector('[data-swap="'+i+'"]').focus({preventScroll:true})
  }
})
permissionArt()
render()
audit()
