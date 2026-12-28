(() => {
'use strict'
const {rows,contrasts,traces,forecasts,seal}=window.S09
const $=id=>document.getElementById(id)
const put=(id,value)=>{ $(id).textContent=value }
const on=(id,fn)=>{ $(id).onclick=fn }
const orderNames=['AaBb','BbAa','ABba','BAab','ABab','BAba']
const profileValues=[[0,1,2],[0,1,1],[0,0,2],[0,1,0],[0,0,0]]
const arms=['Neither','A only','B only','Both']
const names=['Base','A','B']
const rules=Array.from($('policy').options,opt=>opt.textContent)
const explain=[
  'Each panel restores whatever it saved on opening, even when another panel has since taken over.',
  'Only the installed owner may restore its saved predecessor. A once-valid predecessor may have closed.',
  'Each panel checks the displayed number before restoring its saved owner. Different owners can display the same number.',
  'Every closing panel resets its setting to Base, even if another panel is still using it.',
  'The registry consults the remaining live claims and writes only when the installed owner needs to change.',
  'If another panel saved the closing panel, replace that reference with the closing panel’s predecessor. Only the installed owner restores.',
  'The failure control records lifetimes and captures but suppresses all writes, including required updates.'
]
const measures={
  wrong:'One error per setting per slot with a different owner from the newest active panel, or from Base when no panel remains.',
  values:'One error per setting per slot showing the wrong number. Two owners can have an identical display value.',
  forbidden:'One error per publication that installs a wrong owner. A slot without a publication contributes zero.',
  missed:'One error each time a required change of owner fails to receive the correct publication in its slot.',
  end:'One error per setting that finishes with the wrong owner. This measure ignores the first three slots.'
}
const bank=new Map()
contrasts.forEach((group,k)=>{
  const histories=rows.slice(k*4,k*4+4).map((row,m)=>{
    const trace=traces[k*4+m]
    return {row,trace,line:k*4+m+1,frames:trace.split(' ').map(s=>s.split(',').map(Number))}
  })
  bank.set([group.order,group.layout,group.profile,group.policy].join(),{group,histories})
})
let order=4,layout=0,profile=0,policy=0,mask=3,tick=3,metric='wrong',lens='wrong',timer=null
const active=(o=order,p=policy)=>bank.get([o,layout,profile,p].join())
const label=id=>id<0?'—':names[id]
const projection=id=>profileValues[profile][id]
const sign=n=>n>0?'+'+n:n<0?'−'+(-n):'0'
const action=letter=>letter.toUpperCase()+(letter===letter.toUpperCase()?' opens':' closes')
const setting=()=>layout?'Private':'Shared'
const valuesText=()=>'A = '+projection(1)+' · B = '+projection(2)
const rowText=(owners,mode=lens)=>{
  const items=owners.slice(0,layout+1)
  return items.map(id=>mode==='values'?projection(id):label(id)).join(' / ')
}
const ref=()=>active().histories[mask]
const stepErr=(idx,m)=>active().histories[m].row.steps[idx][lens]!==0
const moveToReplay=()=>{
  $('replay').scrollIntoView()
  $('matrix').querySelector('[aria-pressed=true]').focus({preventScroll:true})
}

function historyMatrix() {
  const plan=orderNames[order]
  let drawing='<div class="small left">Slot</div>'
  for (const [index,op] of [...plan].entries()) {
    drawing+=`<span class="slot ${index+1===tick?'current':''}">${action(op)}</span>`
  }
  for (const [i,letter] of ['A','B'].entries()) {
    const row=i+2, start=plan.indexOf(letter), last=plan.indexOf(letter.toLowerCase())
    const muted=!(mask & (i+1))
    drawing+=`<span class="lane ${letter.toLowerCase()}" style="grid-row:${row}">Panel ${letter}</span>
      <div class="duration ${letter.toLowerCase()} ${muted?'dim':''}"
        style="grid-row:${row};grid-column:${start+2}/-1;width:${100*(last-start)/(4-start)}%;margin-left:${50/(4-start)}%"
        aria-label="Panel ${letter} ${muted?'disabled':'open from slot '+(start+1)+' to slot '+(last+1)}"></div>`
  }
  $('timeline').innerHTML=drawing
  const {histories}=active()
  const html=histories.map(({row,frames},m)=>{
    const cells=frames.map((frame,i)=>{
      const text=rowText(frame.slice(1,3))
      const required=rowText(row.steps[i].required)
      const mismatch=stepErr(i,m)
      const letter=plan[i], enabled=Boolean(m & (letter.toUpperCase()==='A'?1:2))
      const description=[arms[m],'slot '+(i+1),enabled?action(letter):'disabled operation',text,
        mismatch?'incorrect, expected '+required:'correct'].join(', ')
      return `<button data-mask="${m}" data-tick="${i+1}" aria-label="${description}"
        aria-pressed="${mask===m&&tick===i+1}" class="${mismatch?'bad':''} ${enabled?'':'idle'} ${layout?'private':''}">${text}</button>`
    }).join('')
    return `<span class="arm ${m===mask?'selected':''}">${arms[m]}</span>`+cells
  }).join('')
  const hadFocus=$('matrix').contains(document.activeElement)
  $('matrix').innerHTML=html
  if (hadFocus) $('matrix').querySelector('[aria-pressed=true]').focus({preventScroll:true})
  put('errorLabel',lens==='values'?'Wrong value':'Wrong owner')
  put('readout',(layout?'Left / right settings':'Shared setting')+' · Select a cell to inspect it')
  for (const el of document.querySelectorAll('[data-lens]')) el.setAttribute('aria-pressed',el.dataset.lens===lens)
}

function inspector() {
  const {row,frames,line}=ref()
  const slot=tick-1, code=orderNames[order][slot], letter=code.toUpperCase()
  const panel=letter==='A'?1:2, other=3-panel, opening=code===letter
  const enabled=Boolean(mask & panel), target=layout?panel-1:0
  const step=row.steps[slot], frame=frames[slot], before=frames[slot-1]||[-1,0,0,-1,-1]
  const published=frame[0], installed=frame[target+1], want=step.required[target]
  const current=before[target+1]
  let heading=action(code)+'.', story=''
  if (!enabled) {
    heading=letter+' is absent.'
    story='This operation is disabled. Both settings keep their previous owners and the checkpoint still counts.'
  } else if (policy===6) {
    heading='No publication.'
    story=action(code)+'. The control blocks the write. '+(step.missed?'The setting should now belong to '+label(want)+'.':'No change of installed owner is required here.')
  } else if (opening) {
    story=letter+' saves '+label(current)+' and takes ownership of '+(layout?'its own setting.':'the shared setting.')
  } else if (step.forbidden) {
    heading=letter+' restores '+label(published)+'.'
    if (want===0) story=label(published)+' has already closed. The last panel must return the setting to Base.'
    else story=label(want)+' is still active. Closing '+letter+' should leave '+label(want)+' in charge of the setting.'
    if (policy===2 && current!==panel) story+=' Equal values let the wrong panel write.'
    if (!step.values) story+=' The displayed number still looks correct.'
  } else if (policy===5 && frame[other+2]!==before[other+2]) {
    heading=letter+' repairs the link.'
    story=label(other)+' saved '+letter+'. Before leaving, '+letter+' changes that saved reference to '+label(frame[other+2])+'. The installed owner stays '+label(installed)+'.'
  } else if (published===-1) {
    story=policy===2?'The displayed number no longer matches '+letter+'’s override. The callback skips the write.':
      'The installed owner stays '+label(installed)+'. No publication is needed.'
  } else {
    story=policy===4?'The live claims select '+label(published)+' as the next owner.':
      policy===3?'Closing '+letter+' resets the setting to Base. No panel remains on that setting.':
      letter+' returns the setting to '+label(published)+', the predecessor it saved.'
  }
  put('context',arms[mask]+' · Slot 0'+tick)
  put('lineNo','Line '+line)
  put('title',heading)
  put('story',story)
  const fields=[
    ['Required owner',rowText(step.required,'wrong')],
    ['Installed owner',rowText(frame.slice(1,3),'wrong')],
    ['Displayed value',rowText(frame.slice(1,3),'values')],
    ['Publication',published<0?'None':label(published)]]
  $('facts').innerHTML=fields.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')
  const peer=active(order,policy===4?5:4).histories[mask].frames[slot]
  const annotation=(policy===4||policy===5) && (peer[3]!==frame[3]||peer[4]!==frame[4]) ?
    ' · '+(policy===4?'Splice':'Live registry')+' would save '+label(peer[other+2])+' for '+label(other)+' with the same public state.' : ''
  put('capture','Saved after slot · A holds '+label(frame[3])+' · B holds '+label(frame[4])+annotation)
  put('tick',tick)
  $('prev').disabled=tick===1
  $('next').disabled=$('last').disabled=tick===4
  $('first').disabled=row.first===-1
  $('first').setAttribute('aria-label','First ownership error')
  put('play',timer?'Pause':tick===4?'Replay':'Play')
  put('ruleNote',rules[policy]+' · '+explain[policy])
  if (!timer) put('announce',arms[mask]+', slot '+tick+'. '+heading+' '+story)
}

function interaction() {
  const {group}=active()
  const [none,a,b,both,delta]=group[metric]
  put('caseName',[rules[policy],setting(),orderNames[order],valuesText()].join(' · '))
  put('verdict',group.collision?'Collision':policy===6?'Failure control':'No collision')
  const terms=[['Both',both,''],['A only',a,'−'],['B only',b,'−'],['Neither',none,'+']]
  $('terms').innerHTML=terms.map(([name,value,op])=>`<div><i>${op}</i><span class="small">${name}</span><strong>${value}</strong></div>`).join('')
  put('delta',sign(delta))
  put('description',measures[metric])
  let interpretation
  if (policy===6) {
    interpretation=delta<0?'Both panels fail alone. When their lifetimes overlap, the shared setting can count as wrong only once per slot. The negative interaction reflects that overlap.':'Both panels already fail on their own. A zero interaction here cannot establish that the rule is safe.'
  } else if (!group.collision) {
    interpretation='All four histories satisfy the ownership contract under this configuration.'
  } else if (delta===0) {
    interpretation=metric==='values'?'The owner is wrong at least once, yet every number is correct. Switch to wrong owners to see the collision.':
      metric==='end'?'The last slot looks correct. Earlier checkpoints reveal the collision.':
      'The ownership history fails even though this measure shows no excess harm.'
  } else {
    interpretation='Both panels pass separately. Enabling them together adds '+delta+' '+(delta===1?'error':'errors')+' on this measure.'
  }
  put('interpret',interpretation)
}
function map() {
  put('mapScope',setting()+' settings · '+valuesText()+' · Both enabled')
  put('switchLayout',layout?'Compare shared setting':'Compare private settings')
  const grid=$('grid')
  const html=['<span></span>']
  for (const name of ['Disjoint','Nested','Overlap']) html.push('<span class="group" style="grid-column:span 2">'+name+'</span>')
  html.push('<span class="letters">Rule</span>')
  for (const code of orderNames) html.push('<span class="letters">'+code+'</span>')
  for (const [p,name] of rules.entries()) {
    html.push('<span class="name">'+name+'</span>')
    for (const [o,code] of orderNames.entries()) {
      const group=active(o,p).group
      const count=group.wrong[3]
      html.push(`<button data-order="${o}" data-policy="${p}" aria-pressed="${o===order&&p===policy}"
        aria-label="${name}, ${[...code].map(action).join(', ')}, ${count} wrong owner observations"
        class="${p===6?'control':'heat'+count}">${count}</button>`)
    }
  }
  grid.innerHTML=html.join('')
  const n=contrasts.filter(c=>c.layout===layout && c.profile===profile && c.collision).length
  put('mapStory',n+' of 36 comparisons under the six cleanup rules show a collision for these settings and values. Silence is a separate control.')
}

function stopped() {
  clearInterval(timer)
  timer=null
}
function frame() {
  historyMatrix()
  inspector()
}
function render() {
  stopped()
  for (const [id,n] of Object.entries({order,layout,profile,policy,metric})) $(id).value=n
  frame()
  interaction()
  map()
}
function loadCase() {
  mask=3
  tick=ref().row.first>0?ref().row.first:3
  render()
}
function example(rule,profileId=0,measure='wrong',go=false) {
  policy=rule
  profile=profileId
  metric=lens=measure
  order=4
  layout=0
  loadCase()
  if (go) moveToReplay()
}
function show(t) {
  stopped()
  tick=t
  frame()
}
on('matrix',event=>{
  const cell=event.target.closest('[data-mask]')
  if (!cell) return
  mask=Number(cell.dataset.mask)
  show(Number(cell.dataset.tick))
})
on('prev',()=>show(Math.max(1,tick-1)))
on('next',()=>show(Math.min(4,tick+1)))
on('first',()=>show(ref().row.first))
on('last',()=>show(4))
on('play',()=>{
  if (timer) {
    show(tick)
    return
  }
  if (tick===4) tick=1
  timer=setInterval(()=>{
    tick++
    if (tick===4) stopped()
    frame()
  },1050)
  frame()
})
for (const id of ['order','layout','profile','policy']) $(id).onchange=()=>{
  ;[order,layout,profile,policy]=['order','layout','profile','policy'].map(k=>Number($(k).value))
  loadCase()
}
function changeMetric(v) {
  metric=v
  $('metric').value=metric
  if (metric==='wrong'||metric==='values') {
    lens=metric
    historyMatrix()
  }
  interaction()
}
$('metric').onchange=e=>changeMetric(e.target.value)
for (const toggle of document.querySelectorAll('[data-lens]')) toggle.onclick=()=>changeMetric(toggle.dataset.lens)
on('switchLayout',()=>{layout=1-layout;loadCase()})
on('grid',event=>{
  const cell=event.target.closest('[data-order]')
  if (!cell) return
  order=Number(cell.dataset.order)
  policy=Number(cell.dataset.policy)
  lens=metric='wrong'
  loadCase()
  moveToReplay()
})
on('ghost',()=>example(1,2,'values',true))
on('ending',()=>example(3,0,'wrong',true))
on('bothChecks',()=>example(3,3,'values',true))
on('repair',()=>example(5,0,'wrong',true))
on('original',()=>example(0))
on('silence',()=>example(6))
on('export',()=>{
  const {row,trace,line}=ref()
  const data={seal,line,row,trace,schedule:orderNames[order],ownerValues:profileValues[profile],
    fields:['published','left','right','savedA','savedB'],tokens:{'-1':'none',0:'Base',1:'A',2:'B'}}
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)+'\n'],{type:'application/json'}))
  link.download='s09-history-'+line+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2000)
})

const collisions=contrasts.filter(g=>g.collision)
const countCases=contrasts.filter(g=>g.policy!==6).length
const fmt=n=>n.toLocaleString('en-US')
const stats=[
  [collisions.length,'collisions in '+countCases+' non-silent comparisons'],
  [collisions.filter(c=>!c.end[3]).length,'collisions ended with correct ownership'],
  [collisions.filter(c=>!c.values[3]).length,'collisions showed the right value throughout']
]
$('counts').innerHTML=stats.map(([n,text])=>`<div><strong>${n}</strong>${text}</div>`).join('')
const overlap=collisions.filter(c=>!c.end[3]&&!c.values[3]).length
put('overlap',`A follow-up count found ${overlap} collisions in both groups. The displayed number was always right and the last owner was correct. Inspect the owner at slot 3.`)
put('record',`JavaScript, strict TypeScript and native Koka each replayed ${fmt(rows.length)} histories. Every publication, saved reference and installed owner agreed across ${fmt(rows.length*4)} checkpoints per language.`)
put('tally',forecasts.filter(f=>f.expected===f.actual).length+' of '+forecasts.length+' frozen predictions matched')
$('forecasts').innerHTML=forecasts.map(f=>`<tr><td>${f.claim}</td><td>${f.expected}</td><td class="${f.actual===f.expected?'':'miss'}">${f.actual}</td></tr>`).join('')
put('seal',seal)
// Direct references in the report point into the same immutable recordings.
const params=new URLSearchParams(location.search)
const initial=rows[Number(params.get('line'))-1]
if (initial) {
  ;({order,layout,profile,policy,mask}=initial)
  if (params.get('lens')==='values') metric=lens='values'
  tick=initial.first>0?initial.first:3
}
render()
})()
