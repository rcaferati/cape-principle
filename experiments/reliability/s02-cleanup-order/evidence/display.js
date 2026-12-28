'use strict'
const $ = id => document.getElementById(id)
const evidence = window.S02
const {trials,comparisons,verdicts} = evidence
const sizes = [...new Set(trials.map(t=>t.n))]
const rules = {
  restore:['Restore saved value','Each panel restores the value it saved when it opened.'],
  owner:['Check current owner','A panel restores its saved value only if its own value is still visible.'],
  reset:['Clear to default','Each departing panel clears its setting, even if another panel still needs it.'],
  pop:['Pop the stack','Each closure removes the newest entry, regardless of which panel left.'],
  registry:['Track live panels','Remove the departing panel by ID. Show the newest survivor or the default.']
}
const names = Object.keys(rules)
const initial = {n:2,layout:'shared',policy:'restore',step:2,lang:'js'}
let state = {...initial}, clock = null, scale = 32
const range = n => Array.from({length:n},(_,i)=>i)
const idName = i => i===0 ? '0' : (i>26?'A':'')+String.fromCharCode(65+(i-1)%26)
const list = arr => arr.map(idName).join(', ') || '—'
const describe = i => i ? idName(i)+'’s value' : 'the default'
const pick = ({n,layout,policy},order) => trials.find(t =>
  t.n===n && t.layout===layout && t.policy===policy && t.order===order)
const label = order => order==='forward'?'Oldest first':'Newest first'
const total = (rows,key)=>rows.reduce((acc,t)=>acc+Number(t.metrics[key]),0)
const number = n=>n.toLocaleString('en-US')
const stamp = (text,good)=>{
  const rings = range(36).map(i=>`<ellipse rx="45" ry="31" transform="rotate(${i*5})"/>`).join('')
  const ticks = range(60).map(i=>`<path d="M0 -48 v${i%5?2:4}" transform="rotate(${i*6})"/>`).join('')
  return `<svg class="medal ${good?'ok':'bad'}" viewBox="-50 -50 100 100" aria-hidden="true">
    <g fill="none" stroke="currentColor"><g stroke-width=".36">${rings}</g>
    <circle r="29" stroke-width=".6"/><circle r="46" stroke-width=".35"/><g stroke-width=".65">${ticks}</g></g>
    <text y="12" text-anchor="middle" font-style="italic" font-size="${text.length===1?39:26}" fill="currentColor">${text}</text>
  </svg>`
}
function diagram() {
  const flow = range(21).map(i=>`<path d="M0 ${i-10} C55 ${i-10} 60 ${70-4*i} 125 ${30+(i-10)} S199 ${-28+2*i} 252 ${-4+i/2}"/>`).join('')
  const nodes = ['0','A','B'].map((s,i)=>`
    <g transform="translate(${51+i*125} ${i===1?89:59})" fill="var(--paper)" stroke="currentColor">
      <circle r="29" stroke-width=".7"/><circle r="25" stroke-width=".35"/>
      <text text-anchor="middle" fill="currentColor" stroke="none" y="9" font-size="29" font-style="italic">${s}</text>
      <text text-anchor="middle" class="tag" fill="var(--ink)" stroke="none" y="${i===1?46:-40}">${['DEFAULT','A SAVES 0','B SAVES A'][i]}</text>
    </g>`).join('')
  $('install').innerHTML=`<svg viewBox="0 0 352 148" aria-hidden="true">
    <g transform="translate(51 59)" fill="none" stroke="currentColor" stroke-width=".48">${flow}</g>${nodes}</svg>`
}

// The two displays take their actual values only from their respective recordings.
// Rebuild the contract separately so that a retired writer is never a valid target.
function snapshot(trace,t) {
  const frame=trace.steps[t-1]
  const retired = new Set(trace.steps.slice(0,t).map(s=>s.id))
  const values = (frame?.values ?? trace.initial).slice(0,-1)
  const target = values.map(()=>0)
  trace.slots.forEach((j,i)=>{ if(!retired.has(i+1)) target[j]=i+1 })
  const wrong = values.map((v,j)=>v!==target[j])
  return {values,target,wrong,retired,frame}
}
function view(order) {
  const {n,lang,step,policy}=state
  const record=pick(state,order)
  const trace=record[lang]
  const {values,target,wrong,retired,frame}=snapshot(trace,step)
  const failures=wrong.filter(Boolean).length
  const correct=failures===0
  const focus=frame?trace.slots[frame.id-1]:0
  const j=correct?focus:wrong.indexOf(true)
  const v=values[j], want=target[j]
  let title, explanation
  if (values.length===1) {
    title = !correct && retired.has(v) ? idName(v)+' returns' : v ? idName(v)+' is visible' : correct ? 'Back to default' : 'Cleared too soon'
    if(!step) explanation=idName(n)+' opened last and saved '+describe(trace.saved[n-1])+'.'
    else {
      const who=idName(frame.id)
      if (!frame.write) explanation=who+' closed without writing.'
      else if (policy==='restore'||policy==='owner') explanation=who+' restored '+describe(v)+'.'
      else if (policy==='reset') explanation=who+' cleared the setting.'
      else if (policy==='pop') explanation=who+' left. The stack dropped its top entry.'
      else explanation=who+' left. The registry selected '+describe(v)+'.'
      if (!correct) explanation+=retired.has(v)?' '+idName(v)+' had already closed.':want?' '+idName(want)+' is still open.':''
      else if(step===n) explanation+=' All panels are closed.'
    }
  } else {
    title=correct?'All settings correct':failures+' of '+values.length+' wrong'
    explanation=frame?idName(frame.id)+' closed '+(frame.write?'and wrote '+idName(values[focus])+' to setting '+(focus+1):'without writing')+'.':'All '+n+' panels are open.'
  }
  const graphic=values.length===1?stamp(idName(v),correct):
    `<div class="tiles" style="--cols:${Math.min(8,Math.ceil(Math.sqrt(values.length*1.6)))}">${values.map((value,k)=>
    `<span class="${wrong[k]?'wrong':''}" title="Setting ${k+1} · visible ${idName(value)}, expected ${idName(target[k])}">${idName(value)}</span>`).join('')}</div>`
  const track=trace.steps.map((s,i)=>{
    const bad=snapshot(trace,i+1).wrong.some(Boolean)
    const status=idName(s.id)+' closes · '+(bad?'error':'correct')
    return `<button data-at="${i+1}" aria-label="Step ${i+1}, ${status}" title="${status}" class="${i>=step?'pending':bad?'wrong':'right'}" aria-current="${i+1===step?'step':'false'}">${idName(s.id)}</button>`
  }).join('')
  const m=record.metrics
  $(order).innerHTML=`<div class="row"><h3>${label(order)}</h3><span class="micro ${correct?'ok':'bad'}">${correct?'✓ Correct now':'× Wrong now'}</span></div>
    <div class="scene">${graphic}<div><h4>${title}</h4><p>${explanation}</p>
    <div class="readout">${values.length===1?'':('Setting '+(j+1)+' · ')}Visible <b>${idName(v)}</b> &nbsp; Expected <b>${idName(want)}</b></div></div></div>
    <div class="track ${n>16?'dense':''}" style="--steps:${Math.min(n,16)}" role="group" aria-label="Jump to a departure">${track}</div>
    <div class="grade"><span>Full run</span><span class="${m.final?'ok':'bad'}">End ${m.final?'✓':'×'}</span><span class="${m.history?'ok':'bad'}">History ${m.history?'✓':'×'}</span><span>${m.badSteps}/${n} steps wrong</span></div>`
  return {record,trace,failures}
}
function takeaway(a,b) {
  const {step,n,policy,layout}=state
  if(!step) return 'All panels have opened in sequence, starting with A. Each setting should show its newest live panel. Zero means default.'
  if(layout==='solo') return 'No two panels touch the same setting. Every rule works in both orders at all six sizes.'
  if (step<n) {
    const count=n-step
    return count+' panel'+(count===1?' remains':'s remain')+' open in each run. '+(a.failures===b.failures&&a.failures===0?
      'Both orders are correct at this step.':'The oldest-first run has '+a.failures+' incorrect '+(a.failures===1?'setting':'settings')+'. The newest-first run has '+b.failures+'.')
  }
  return {
    restore:'Closing the oldest panel first brings a closed panel back into view. Reversing the order keeps every saved value valid.',
    owner:'Only the owner wrote. Its saved predecessor had already closed. Try “Track live panels” to keep the same write schedule and change the result.',
    reset:'Both orders end at zero. Earlier, a still-open panel lost its setting. The final check misses that error.',
    pop:'Both orders reach zero. A stack works throughout only when the departing panel is the one on top.',
    registry:'Removing the exact panel preserves the newest survivor. All settings stay correct in both orders.'
  }[policy]
}
function inspect(a,b) {
  const {n,layout,policy,lang}=state
  const {both,either}=comparisons.find(r=>r.n===n && r.layout===layout && r.policy===policy)
  const count=a.trace.initial.length-1
  $('setup').textContent='All '+n+' panels close once. Settings run from 1 to '+count+'. Zero is the default. The selected recording is '+(lang==='js'?'JavaScript':'compiled TypeScript')+'.'
  $('ledger').innerHTML=[a,b].map(({record,trace})=>`
    <div><h3>${label(record.order)}</h3>
    <p>${record.metrics.writes} writes · ${record.metrics.changed.length} changes · ${record.metrics.badCells} incorrect observations</p>
    <table><thead><tr><th>Left</th><th>Setting</th><th>Saved</th><th>Wrote</th><th>Expected</th></tr></thead><tbody>${trace.steps.map((s,i)=>{
      const j=trace.slots[s.id-1], want=snapshot(trace,i+1).target[j]
      return `<tr class="${state.step===i+1?'chosen':''}"><td>${idName(s.id)}</td><td>${j+1}</td><td>${idName(trace.saved[s.id-1])}</td><td class="${s.values[j]===want?'ok':'bad'}">${s.write?idName(s.values[j]):'—'}</td><td>${idName(want)}</td></tr>`
    }).join('')}</tbody></table></div>`).join('')
  $('conditionCount').textContent=both.length+' conditions hold in both orders. '+either.length+' hold in at least one of the two, out of '+(2*count+n+1)+'.'
  const describeSet=(keys,kind)=>{
    if(kind==='sentinel') return keys.includes(kind)?'Yes':'No'
    const ids=keys.filter(k=>k.startsWith(kind+':')).map(k=>Number(k.split(':')[1]))
    if(!ids.length) return '—'
    return kind==='changed'?list(ids):ids.map(i=>i+1).join(', ')
  }
  $('sets').innerHTML=Object.entries({base:'Settings back at zero',safe:'Settings always correct',changed:'Panels that changed a value',sentinel:'Protected setting intact'}).map(([k,name])=>
    `<tr><td>${name}</td><td>${describeSet(both,k)}</td><td>${describeSet(either,k)}</td></tr>`).join('')
}
function press(selector,attr,value){
  document.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[attr]===String(value))))
}
function render(){
  const {n,policy,lang,step,layout}=state
  $('policy').value=policy
  $('layout').value=layout
  press('[data-lang]','lang',lang)
  press('#sizes button','n',n)
  $('step').max=n
  $('step').value=step
  $('counter').textContent='Step '+step+' / '+n
  $('prev').disabled=step===0
  $('next').disabled=step===n
  $('play').textContent=clock?'Ⅱ  Pause':step===n?'↻  Replay':'▶  Play'
  $('rule').textContent=rules[policy][1]
  const a=view('forward'),b=view('reverse')
  $('insight').textContent=takeaway(a,b)
  if($('trace').open) inspect(a,b)
  $('source').textContent=window.S02_SOURCE[lang]
  $('compiler').textContent=lang==='ts'?'Strict check passed · Invalid assignment caught by TS2322':'Types erased · Matched compiler output'
}
function stop(){clearInterval(clock);clock=null}
function change(patch){
  stop()
  state={...state,...patch}
  render()
}
function playback(){
  if(clock){stop();render();return}
  if(state.step===state.n) state.step=0
  clock=setInterval(()=>{
    state.step++
    if(state.step===state.n) stop()
    render()
  },state.n<=4?1250:state.n<=8?760:380)
  render()
}

function exposure(){
  const n=scale, m=n/2, policy=$('heatRule').value
  press('#scale button','n',n)
  const [left,right]=['pairs','woven'].map((layout,index)=>{
    const {metrics,js}=pick({n,layout,policy},'forward')
    const states=range(n).map(i=>snapshot(js,i+1))
    const title=index?'Interleaved pairs':'Adjacent pairs'
    const tiles=range(m).map(j=>states.map(({wrong,values,target},t)=>{
      const desc='Setting '+(j+1)+' after '+idName(t+1)+' closes · visible '+idName(values[j])+', expected '+idName(target[j])
      return `<span class="${wrong[j]?'error':''}" title="${desc}"></span>`
    }).join('')).join('')
    $(layout).innerHTML=`<div class="row"><h3>${title}</h3><span class="micro">${index?m:1} step${index&&m>1?'s':''} apart</span></div>
      <div class="heat" role="img" aria-label="${title}, ${metrics.badCells} incorrect setting observations out of ${n*m}" style="--cols:${n}">${tiles}</div>
      <div class="row ticks"><span>Step 1</span><span>Step ${n}</span></div>
      <div class="score"><strong>${metrics.badCells}</strong><span>incorrect<br>observations</span><button data-open="${layout}">Replay ↗</button></div>`
    return metrics
  })
  $('heatLabel').textContent=n+' panels · '+m+' settings · Oldest first'
  const a=left.badCells, b=right.badCells
  const difference=a===b?'Both layouts tie.':b>a?'Interleaving raises the count from '+a+' to '+b+'.':'Interleaving lowers the count from '+a+' to '+b+'.'
  const result=n===2?'Only one pair exists at this size. Choose a larger group to separate the two layouts.':{
    reset:'Clearing too early costs one observation per adjacent pair and '+m+' per interleaved pair. That’s '+m+'× the exposure.',
    owner:'The owner restores a retired predecessor at the second departure. Interleaving delays that error, leaving fewer steps for it to persist.',
    restore:'The first departure hides a live panel. The second restores a retired one. The error lasts from the first departure to the end.',
    pop:'The first departure pops the other panel. Its missing value stays wrong until that panel also leaves.',
    registry:'The registry removes exactly the panel that left. The distance between the two departures makes no difference here.'
  }[policy]
  $('ratio').textContent=left.writes+(left.writes===1?' write':' writes')+' in each layout. '+difference+' '+result
}
function results() {
  let chart='<div class="key"><span>Cleanup rule</span><span>All cases</span><span>End</span><span>History</span><span>Hidden</span></div>'
  const counts={}
  for(const policy of names){
    const rows=trials.filter(t=>t.policy===policy)
    const final=total(rows,'final'), history=total(rows,'history'), hidden=final-history
    counts[policy]=total(rows,'writes')
    chart+=`<button data-policy="${policy}" class="bar"><span>${rules[policy][0]} ↗</span>
      <span class="measure" aria-hidden="true"><i style="width:${100*history/rows.length}%"></i><i style="width:${100*hidden/rows.length}%"></i></span>
      <span>${final}/${rows.length}</span><span>${history}/${rows.length}</span><span>${hidden}</span></button>`
  }
  $('chart').innerHTML=chart
  const sameMoments=trials.filter(t=>t.policy==='owner').every(t=>{
    const other=pick({...t,policy:'registry'},t.order)
    return t.js.steps.every((s,i)=>s.write===other.js.steps[i].write)
  })
  $('comparison').textContent=sameMoments?
    'The owner check and the registry each made '+counts.owner+' writes at exactly the same steps. The registry checked who was still present before choosing the value. That changed 18 failed histories into passes.':'The write schedules differ.'
}
function audit(){
  const {versions,seal}=evidence
  const steps=trials.reduce((sum,t)=>sum+t.js.steps.length+t.ts.steps.length,0)
  const ok=verdicts.filter(v=>v.match).length
  const diff=trials.filter(t=>JSON.stringify(t.js)!==JSON.stringify(t.ts)).length
  $('audit').innerHTML=[[ok+' / '+verdicts.length,'Forecasts matched'],[trials.length,'Language pairs'],[number(steps),'Cleanup snapshots'],[diff,'Trace differences']].map(([n,t])=>`<div><strong>${n}</strong><span class="micro">${t}</span></div>`).join('')
  const labels=[
    'Compiler diagnostics and runtime equivalence',
    'Cases, differences, steps per language, complete removals with protected setting intact',
    'Isolated settings, end and history passes',
    'Correct endings by rule',
    'Correct histories by rule',
    'Earlier failures hidden at the end',
    'Wrong steps, 32 panels on one setting',
    'Wrong observations, 32 panels in pairs, oldest first',
    'Conditions [both, either], 32 panels on one setting',
    'Reset errors by size, then writes and changes by rule for 32 on one setting, oldest first'
  ]
  $('predictions').innerHTML=verdicts.map(({id,match,predicted,observed},i)=>
    `<div class="verdict"><div class="row"><span>${id} · ${labels[i]}</span><b class="${match?'ok':'bad'}">${match?'Match':'Miss'}</b></div>
    <code>Frozen &nbsp; ${JSON.stringify(predicted)}</code><code>Observed ${JSON.stringify(observed)}</code></div>`).join('')
  $('digest').textContent=seal+' · Node '+versions.node+' · TypeScript '+versions.typescript
}
function jump(config){
  change({...config,step:config.n})
  $('replay').scrollIntoView()
  $('policy').focus({preventScroll:true})
}
$('export').onclick=()=>{
  const url=URL.createObjectURL(new Blob([JSON.stringify(evidence)+'\n'],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='cape-s02-results.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('policy').innerHTML=$('heatRule').innerHTML=names.map(key=>`<option value="${key}">${rules[key][0]}</option>`).join('')
$('heatRule').value='reset'
$('sizes').innerHTML=$('scale').innerHTML=sizes.map(n=>`<button data-n="${n}" aria-label="${n} panels">${n}</button>`).join('')
$('policy').onchange=e=>change({policy:e.target.value})
$('layout').onchange=e=>change({layout:e.target.value})
$('step').oninput=e=>change({step:Number(e.target.value)})
$('prev').onclick=()=>change({step:state.step-1})
$('next').onclick=()=>change({step:state.step+1})
$('play').onclick=playback
$('reset').onclick=()=>change(initial)
$('trace').ontoggle=()=>{if($('trace').open) render()}
$('heatRule').onchange=exposure
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button) return
  const d=button.dataset
  if (d.lang) change({lang:d.lang})
  if (d.n && button.closest('#sizes')) change({n:+d.n,step:+d.n})
  if (d.n && button.closest('#scale')) {scale=+d.n;exposure()}
  if (d.at) {
    const id=button.closest('article').id
    change({step:+d.at})
    $(id).querySelector('[aria-current="step"]').focus({preventScroll:true})
  }
  if (d.case) change({n:4,layout:'shared',policy:d.case,step:d.case==='pop'?1:4})
  if (d.policy) jump({n:2,layout:'shared',policy:d.policy})
  if (d.open) jump({n:scale,layout:d.open,policy:$('heatRule').value})
})
diagram()
render()
exposure()
results()
audit()
