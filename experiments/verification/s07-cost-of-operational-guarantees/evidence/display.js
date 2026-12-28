'use strict'
;(() => {
const $ = id => document.getElementById(id)
const text = (id,s) => $(id).textContent = s
const list = (items,fn) => items.map(fn).join('')
const series = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
const fmt = n => n.toLocaleString('en-US',{maximumFractionDigits:12})
const {probes,examples,rows,costs,forecasts,seal} = window.S07
function press(key,value){
  for(const el of document.querySelectorAll('[data-'+key+']'))
    el.setAttribute('aria-pressed',el.dataset[key]===String(value))
}
function options(id,items,value){
  $(id).replaceChildren(...items.map(([key,label])=>new Option(label,key)))
  $(id).value = value
}

// The two dials mark the two points at which a decision can be stopped.
function dial(x,ink,n,label){
  const ticks = series(90,i=>`<path transform="rotate(${i*4})" d="M0 -91v${i%5?3:7}"/>`)
  const leaves = series(52,i=>`<ellipse transform="rotate(${i*360/52})" cx="39" rx="40" ry="23"/>`)
  return `<g transform="translate(${x} 94)" stroke="${ink}" stroke-width=".7">
    <circle r="83"/><circle r="76"/>${ticks}${leaves}
    <circle r="27" fill="var(--paper)"/><circle r="23"/>
    <g fill="${ink}" stroke="none">
      <text y="8" font-size="24" font-style="italic">${n}</text>
      <text y="114" font-family="monospace" font-size="11" letter-spacing="2">${label}</text>
    </g></g>`
}
$('engraving').innerHTML=`<svg viewBox="0 0 400 218" fill="none" text-anchor="middle">
  <path d="M0 94H400" stroke="var(--muted)" stroke-width=".7"/>
  ${dial(101,'var(--rust)','I','COMPILER')}${dial(299,'var(--sea)','II','RUNTIME')}
  <path d="M195 89l7 5-7 5" stroke="var(--ink)"/></svg>`

// Each button keeps its identity when switching between declarations.
const checks = {js:'JavaScript syntax',ts:'Strict TypeScript',kk:'Native Koka'}
const names = {
  correct:'Return the current flag',direct:'Publish directly',helper:'Publish via a helper',
  stale:'Allow a stale reply',silent:'Refuse every reply',shape:'Return a string'
}
const probe = {lang:'kk',name:'direct',boundary:'pure'}
function record(lang,name){
  return probes.find(p=>p.lang===lang && p.name===name && p.boundary===probe.boundary)
}
$('admissions').innerHTML = list(Object.keys(names),name=>`<tr>
  <th scope="row">${names[name]}</th>
  ${list(Object.keys(checks),lang=>`<td><button data-lang="${lang}" data-name="${name}"></button></td>`)}
  </tr>`)
function showProbe(){
  const {lang,name,boundary} = probe
  const pure = boundary==='pure'
  press('boundary',boundary)
  text('boundary',pure
    ? 'The function should return a yes or no answer without publishing. Koka declares this restriction in its type. The JavaScript and TypeScript versions state it in a comment.'
    : 'The open declaration allows the decision function to print. Does any checker still object to the value the function returns?')
  for(const b of $('admissions').querySelectorAll('button')){
    const p = record(b.dataset.lang,b.dataset.name)
    b.textContent=p.accepted?'Accept':'Reject'
    b.className=p.accepted?'sea':'rust'
    b.setAttribute('aria-label',`${checks[p.lang]} · ${names[p.name]} · ${b.textContent}`)
    b.setAttribute('aria-pressed',p.lang===lang && p.name===name)
  }
  const p = record(lang,name)
  text('probe-check',checks[lang]+' · '+(pure?'Pure':'Open'))
  text('probe-name',names[name])
  text('probe-summary',p.accepted
    ? 'Accepted. The program ran with the current flag set to false.'
    : 'Rejected before execution. The program did not run.')
  text('source',p.source.trimEnd())
  $('source').scrollTop = 0
  text('response-label',p.accepted?'Recorded output':'Diagnostic')
  text('response',p.accepted?p.output:p.diagnostic)
  $('response').scrollTop = 0
  const direct = record('kk','direct').accepted
  const stale = record('kk','stale').accepted
  text('lesson',`Koka ${direct?'allows':'blocks'} direct publication here. It ${stale?'accepts':'rejects'} a decision that gives every reply permission to write.`)
}
$('admissions').addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(b){Object.assign(probe,b.dataset); showProbe()}
})
for(const b of document.querySelectorAll('[data-boundary]'))
  b.onclick=()=>{probe.boundary=b.dataset.boundary; showProbe()}

// Runtime observations come directly from the same recorded history.
const state = {task:'late',fault:2,site:1,step:0}
const late = () => state.task==='late'
const localFault = f => f>=1 && f<=3
const sites = () => late()?['Success handler','Error handler']:['Writer 1','Writer 2','Writer 3','Writer 4','Writer 5']
function changes(){
  const checks = late()?['screen','request ID','duplicate']:['login','success','revision']
  return ['Correct program',...checks.map(check=>'Local · omit '+check+' check'),
    'Refuse every reply','Propose every reply',...checks.map(check=>'Shared · omit '+check+' check')]
}
const columns = {correct:'Required',local:'Local checks',guarded:'Shared guard'}
const request = writer => writer===1?'A':'B'
const subject = e => late()?request(e.writer):'W'+e.writer
const action = item => !item?'Waiting':item.wrote?'Published':'Ignored'
function display(item){
  if(late())return item.writer?request(item.writer)+(item.rev===1?' data':' error'):'Empty'
  return (item.writer?'W'+item.writer:'Initial')+' · r'+item.rev
}
const same = (a,b) => a.writer===b.writer && a.rev===b.rev && a.wrote===b.wrote
const initial = ex => ({writer:0,rev:ex.initial,wrote:false})
const paths = ex => Object.keys(columns).filter(k=>ex[k])
const firstWrong = (ex,path) => ex[path].findIndex((a,i)=>!same(a,ex.correct[i]))
function selected(){
  const {task,fault,site}=state
  return examples.find(e=>e.task===task && e.fault===fault && e.site===(localFault(fault)?site:0))
}
function jumpIndex(ex){
  return ex.correct.findIndex((expected,i)=>paths(ex).some(k=>!same(ex[k][i],expected)))+1
}
function setupReplay(){
  const ex=selected()
  const choices=sites().map((name,i)=>[i+1,name])
  press('task',state.task)
  options('fault',changes().map((s,i)=>[i,s]).slice(1),ex.fault)
  options('chart-site',choices,state.site)
  if(localFault(ex.fault))options('site',choices,ex.site)
  else options('site',[[0,ex.fault>=6?'Shared executor':'All proposals']],0)
  $('site').disabled=!localFault(ex.fault)
  const scene={route:'Change genome',account:'Switch accounts',refresh:'Refresh in place',unmount:'Close the screen'}
  const label=late()?scene[ex.caption.split(' · ')[0]]:ex.caption
  text('caption',`${label} · ${ex.events.map(subject).join(' → ')}`)
  const rule=late()
    ? 'B is current. A screen must be open and may publish B once, whether B returns data or an error.'
    : 'A writer needs a successful reply from login 2 with a revision above the live one. Every policy permits manual replies. R, F and S add retry, refresh or restore respectively. M allows only manual replies. A allows all modes.'
  const scope=localFault(ex.fault)?'The guard keeps the check missing from the callback.'
    : ex.fault>=6?'Only the shared executor changes here.':ex.fault===4?'No proposals reach the executor.'
    : late()?'The guard still checks every proposal.':'The guard still checks login, success and revision. The writer has dropped its mode rule.'
  text('contract',rule+' '+scope)
  $('steps').innerHTML='<button data-step="0"><b>0</b>Start</button>'+list(ex.events,(e,i)=>
    `<button data-step="${i+1}" aria-label="Step ${i+1} · ${subject(e)} · ${e.mode}"><b>${i+1}</b>${subject(e)}<span class="full"> · ${e.mode}</span></button>`)
  const first=jumpIndex(ex)
  $('jump').disabled=!first
  text('jump',first?'First mismatch →':'No mismatch')
  text('log-note',`History index ${ex.index}. Each cell shows the recorded action and the display after it. ${ex.local?'':'A shared omission applies only to the guarded design.'}`)
  $('log-head').innerHTML=`<tr><th scope="col">Delivery</th>${list(paths(ex),k=>`<th scope="col">${columns[k]}</th>`)}</tr>`
  $('log').innerHTML=list(ex.events,(event,i)=>`<tr>
    <th scope="row">${i+1}. ${subject(event)} · ${event.mode}${late()?'':' · r'+event.rev}</th>
    ${list(paths(ex),k=>{
      const item=ex[k][i],wrong=!same(item,ex.correct[i])
      return `<td class="${wrong?'wrong':''}">${wrong?'<strong>× </strong>':''}${action(item)}<br>${display(item)}</td>`
    })}</tr>`)
  showStep(first||ex.events.length)
}

// A dial identifies the visible request (or writer) even after a refused reply.
function medal(item){
  const glyph=item.writer?subject(item):'–'
  const ticks=series(48,i=>`<path transform="rotate(${i*7.5})" d="M0 -54v${i%4?2:5}"/>`)
  const petals=item.writer?series(20+item.writer*4,i=>
    `<ellipse transform="rotate(${i*360/(20+item.writer*4)})" cx="34" rx="12" ry="${6+item.writer}"/>`):''
  return `<svg aria-hidden="true" class="medal ${item.writer?'':'empty'}" viewBox="-57 -57 114 114">
    <g fill="none" stroke="currentColor" stroke-width=".7">
      <circle r="48"/><circle r="20"/>${ticks}${petals}
    </g><text text-anchor="middle" y="7" fill="currentColor" font-size="21" font-style="italic">${glyph}</text></svg>`
}
function screen(ex,k,step){
  const current=step?ex[k][step-1]:null
  const first=firstWrong(ex,k)
  const invalid=first>=0 && first<step
  const mismatch=current && !same(current,ex.correct[step-1])
  const value=current||initial(ex)
  const history=invalid?'Mismatch at '+(first+1):step?'History matches':'Before delivery'
  return `<article class="${mismatch?'wrong':''}">
    <h3>${columns[k]}</h3>
    ${medal(value)}
    <strong>${display(value)}</strong>
    <p class="action">${action(current)}</p>
    <p class="fine ${invalid?'rust':''}">${k==='correct'?'Contract':history}</p>
  </article>`
}
function eventLabel(ex,index){
  const e=ex.events[index]
  if(!e)return late()?'Before delivery · B is current':'Before delivery · Initial revision '+ex.initial
  if(late())return `Reply ${subject(e)} · ${e.ok?'data':'error'} · screen ${e.epoch===2?'open':'closed'} · B current`
  return `Writer ${e.writer} · ${e.mode} · policy ${e.policy} · login ${e.epoch} · ${e.ok?'success':'failure'} · revision ${e.rev}`
}
function reason(ex,i){
  const e=ex.events[i]
  if(late()){
    if(e.epoch!==2)return 'The screen is closed.'
    if(e.writer!==2)return 'A belongs to the earlier request. Only B can publish.'
    if(!ex.correct[i].wrote)return 'B has already published. Another write would repeat it.'
    return 'B may publish because this is its first delivery.'
  }
  if(e.epoch!==2)return 'This reply belongs to an earlier login.'
  if(!e.ok)return 'The reply failed.'
  const rev=i?ex.correct[i-1].rev:ex.initial
  if(e.rev<=rev)return `Revision ${e.rev} is no newer than the required display’s revision ${rev}.`
  if(!ex.correct[i].wrote)return `Policy ${e.policy} does not permit this ${e.mode} reply.`
  return `The reply satisfies the mode rule and advances the required display from revision ${rev} to ${e.rev}.`
}
function explain(ex,step){
  if(!step)return ex.local
    ? 'Both designs start with the same display. Choose a delivery to compare their actions.'
    : 'The omission is in the shared executor. Compare it with the required history.'
  const i=step-1
  const expected=ex.correct[i]
  if(ex.local && ex.local[i].wrote!==expected.wrote && ex.guarded[i].wrote!==expected.wrote)
    return reason(ex,i)+(expected.wrote?' Both designs miss a required publication.':' Both designs publish a reply they should ignore.')
  const findings=paths(ex).slice(1).map(k=>{
    const actual=ex[k][i],first=firstWrong(ex,k)
    if(first<0||first>i)return ''
    const who=k==='local'?'The local design':'The guarded design'
    if(actual.wrote!==expected.wrote){
      const effect=actual.wrote?'publishes a reply it should ignore.':'ignores a required reply.'
      const hidden=actual.writer===expected.writer && actual.rev===expected.rev
      return `${who} ${effect}${hidden?' The visible state still matches.':''}`
    }
    if(!same(actual,expected))return `${who} still shows the wrong result after step ${first+1}.`
    return `${who} shows the required result again, but its history diverged at step ${first+1}.`
  }).filter(Boolean)
  const ok=ex.local?'Both designs follow the contract.':'The guard follows the contract.'
  return reason(ex,i)+' '+(findings.join(' ')||ok)
}
function showStep(step){
  const ex=selected()
  state.step=step
  press('step',step)
  for(const b of $('steps').children)b.classList.toggle('past',Number(b.dataset.step)<step)
  $('prev').disabled=step===0
  $('next').disabled=step===ex.events.length
  text('event',eventLabel(ex,step-1))
  $('screens').innerHTML=list(paths(ex),k=>screen(ex,k,step))
  text('insight',explain(ex,step))
  for(const [i,row] of [...$('log').children].entries())row.classList.toggle('selected',i===step-1)
}
$('steps').onclick=e=>{
  const b=e.target.closest('button')
  if(b)showStep(Number(b.dataset.step))
}
$('prev').onclick=()=>showStep(state.step-1)
$('next').onclick=()=>showStep(state.step+1)
$('jump').onclick=()=>showStep(jumpIndex(selected()))

// Select a site for one omission at a time. Counts always cover the full task.
const measures={
  wrong:'A history counts once if any action or visible state differs.',
  extra:'The first mismatch is a publication the contract forbids.',
  missed:'The first mismatch is a failure to publish a required reply.',
  finalWrong:'Only the last visible state matters here. Earlier mistakes can disappear.',
  writes:'This counts every publication, including repeats.'
}
function showCosts(){
  const data=rows.filter(r=>r.task===state.task)
  const total=data[0].total
  const banks=costs.filter(r=>r.task===state.task)
  const title=r=>r.arch==='local'?'Local checks':r.kind==='site'?'Trusted guard':'Guard under audit'
  text('total',fmt(total)+' histories per change')
  $('minima').innerHTML=list(banks,r=>`<article>
    <h3>${title(r)}</h3>
    <div class="minimum"><b class="${r.arch==='local'?'rust':'sea'}">${fmt(r.minimum)}</b> ${r.minimum===1?'history':'histories'}</div>
  </article>`)
  text('banks',`The first two groups test ${sites().length*3} local omissions, three at each site. With a trusted guard, the executor still enforces those checks. The audit tests its three shared omissions separately.`)
  $('witnesses').innerHTML=list(banks,r=>`<p>${title(r)} · <code>${r.witness.length?r.witness.join(', '):'Empty set'}</code></p>`)
  const omissions=data.filter(r=>r.arch==='local' && localFault(r.fault))
  const wrong=omissions.reduce((s,r)=>s+r.wrong,0)
  const visible=omissions.reduce((s,r)=>s+r.finalWrong,0)
  text('hidden',`Across the ${omissions.length} local omissions, ${fmt(wrong)} pairs of a change and a history broke the contract. Checking only the last display would miss ${fmt(wrong-visible)} of them.`)
  chart()
}
function chart(){
  const metric=$('metric').value
  const data=rows.filter(r=>r.task===state.task && (!localFault(r.fault)||r.site===state.site))
  const publications=metric==='writes'
  const scale=publications?Math.max(...data.map(r=>r.writes)):data[0].total
  text('scale',`${measures[metric]} Bars run from 0 to ${fmt(scale)} ${publications?'publications':'histories'}.`)
  const bar=(fault,arch)=>{
    const r=data.find(r=>r.fault===fault && r.arch===arch)
    if(!r)return '<td>—</td>'
    const n=r[metric]
    return `<td><div class="bar ${arch==='local'?'rust':'sea'}">
      <span class="track"><i style="width:${n/scale*100}%;min-width:${n?1:0}px"></i></span>
      <span class="value">${fmt(n)}</span>
    </div></td>`
  }
  $('bars').innerHTML=list(changes(),(name,f)=>`<tr class="${f===state.fault?'chosen':''}">
      <th scope="row">${f?`<a data-fault="${f}" href="#replay">${name}</a>`:name}</th>
      ${bar(f,'local')}${bar(f,'guarded')}</tr>`)
}
function update(patch){
  Object.assign(state,patch)
  setupReplay()
  showCosts()
}
for(const b of document.querySelectorAll('[data-task]')){
  b.onclick=()=>{
    const task=b.dataset.task
    if(task!==state.task)update({task,site:1,fault:task==='late'?2:3})
  }
}
$('site').onchange=$('chart-site').onchange=e=>update({site:Number(e.target.value)})
$('fault').onchange=e=>update({fault:Number(e.target.value)})
$('reset').onclick=()=>update({task:'late',site:1,fault:2})
$('try-stale').onclick=$('reset').onclick
$('metric').onchange=chart
$('bars').onclick=e=>{
  const link=e.target.closest('a')
  if(link)update({fault:Number(link.dataset.fault)})
}

function report(){
  const matches=forecasts.filter(r=>r.expected===r.actual)
  text('forecast-note',`${matches.length} of ${forecasts.length} forecasts matched. Each claim counts once.`)
  const broken=rows.filter(r=>r.task==='writers' && r.arch==='local' && localFault(r.fault))
  const wrong=broken.reduce((s,r)=>s+r.wrong,0)
  const hidden=wrong-broken.reduce((s,r)=>s+r.finalWrong,0)
  text('threshold',`The final forecast asked whether at least 25% of failures would end with the right display. Among ${fmt(wrong)} failing pairs of a writer omission and a history, ${fmt(hidden)} did (${(100*hidden/wrong).toFixed(2)}%). The threshold scores 1 when met and 0 otherwise.`)
  for(const r of forecasts){
    const row=$('forecasts').insertRow()
    const th=document.createElement('th')
    th.scope='row'
    th.textContent=r.claim
    row.append(th)
    row.insertCell().textContent=fmt(r.expected)
    row.insertCell().textContent=fmt(r.actual)
    const matched=r.expected===r.actual
    const verdict=row.insertCell()
    verdict.className=matched?'sea':'rust'
    verdict.textContent=matched?'Match':'Miss'
  }
  text('digest',seal)
  text('verification','The comparison requires JavaScript, strict TypeScript and native Koka to agree after each delivery. An independent Python verifier checks the inputs, actions, visible states and smallest sets of histories.')
  $('download').onclick=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(window.S07)],{type:'application/json'}))
    const link=document.createElement('a')
    link.href=url
    link.download='S07-results.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
}
showProbe()
update({})
report()
})()
