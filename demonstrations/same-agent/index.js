const objects={
  museum:['vase','bust','lyre','urn'],ensemble:['phrase A','phrase B','phrase C','phrase D'],atlas:['moth','shell','fern','medusa']
}
const guards={museum:'locked idol',ensemble:'bass line',atlas:'captions and frontispiece'}
const kind={museum:'bay',ensemble:'motif',atlas:'border'}
const keyOf=c=>'ABCD'.indexOf(c)
const nameOf=(j,id)=>objects[j.family][keyOf(id[0])]
const selection=()=>jobs.find(j=>j.id===state.job)
const pair=j=>[0,state.alt].map(i=>j.rounds[state.r][i])
const endOf=runs=>Math.min(state.b,Math.max(...runs.map(r=>r.events.length)))
const passed=(r,t)=>t>=r.events.length&&r.states.length>0
const wordList=list=>list.length===1?list[0]:list.slice(0,-1).join(', ')+' and '+list.at(-1)
const act=e=>e?.startsWith('!')?e:''
const formatEvent=e=>{
  const code=e.slice(1).match(/../g).join(' · ')
  return ({'+':'Read ','=':'Passed ','-':'Rejected ','!':'Committed '})[e[0]]+code
}
const textBrief=j=>{
 const items=[...j.targets].map(t=>nameOf(j,t)+(j.accept[t].length===3?'':' ('+kind[j.family]+' '+[...j.accept[t]].join(' or ')+')'))
 return {museum:'Place the ',ensemble:'Revise ',atlas:'Reframe the '}[j.family]+wordList(items)+'.'
}
function differences(runs){
  let evidence=0,action=0,test=0
  for(let i=0;i<endOf(runs);i++){
    const [a,b]=runs.map(r=>r.events[i]||'')
    if(!evidence && a!==b && (a.startsWith('+')||b.startsWith('+')))evidence=i+1
    if(!test && a!==b && (/^[=-]/.test(a)||/^[=-]/.test(b)))test=i+1
    if(!action && act(a)!==act(b))action=i+1
  }
  return {evidence,action,test}
}
let timer=null
function pause(){
  clearInterval(timer);timer=null
  $('play').textContent='▶ Play'
}
function seek(t){
  pause()
  state.t=t
  draw()
}
function play(){
  if(timer){pause();return}
  const traces=pair(selection()).map(x=>x.runs[state.p])
  const end=endOf(traces)
  if(state.t>=end)state.t=0
  const {evidence,action,test}=differences(traces)
  timer=setInterval(()=>{
    state.t++
    if([evidence,action,test,end].includes(state.t))pause()
    draw()
  },660)
  $('play').textContent='Ⅱ Pause'
  draw()
}
function inspect(){
  $('inspector').hidden=!state.card
  if(!state.card){$('inspector').replaceChildren();return}
  const id=state.card.slice(1),layout=+state.card[0],j=selection(), x=j.rounds[state.r][layout]
  const c=j.cards.find(c=>c.id===id)
  const readAt=x.runs[state.p].events.indexOf('+'+id)+1
  const known=readAt>0&&readAt<=state.t
  const allowed=j.accept[c.target]?.includes(String(c.value))
  $('inspector').innerHTML='<div class="label">'+names[layout]+' · '+(known?'Read at unit '+readAt:'Reader preview · unseen by this copy')+'</div><h3>'+id+' · '+title(nameOf(j,id))+' → '+kind[j.family]+' '+c.value+'</h3><p>Requires original value 0. Execution cost '+c.cost+'. '+(c.permit?'Permitted.':'Permission denied.')+' '+(c.damage?'Would disturb the ':'Preserves the ')+guards[j.family]+'. '+(allowed?'Requested option. Other constraints still apply.':'Outside this brief.')+'</p>'
}
function explain(j,event){
  const plan=event.slice(1).match(/../g).map(id=>j.cards.find(c=>c.id===id))
  const v=[0,0,0,0]
  for(const c of plan){
    if(!c.permit)return c.id+' denied'
    if(!j.accept[c.target].includes(String(c.value)))return c.id+' outside brief'
    if(c.damage)return c.id+' risks '+guards[j.family]
    v[keyOf(c.target)]=c.value
    if(j.family==='museum'){
      if(v.filter(x=>x===c.value).length+(c.value===3?1:0)>2)return 'bay full'
      if(v.some((x,i)=>x&&x===v[i+1]))return 'adjacent exhibits'
    }
    if(j.family==='ensemble'&&v.reduce((a,b)=>a+b,0)>7)return 'over seven beats'
  }
  if(plan.reduce((a,b)=>a+b.cost,0)>4)return 'over price'
  throw Error('Unexpected failed plan')
}
function side(j,i,final){
  const x=j.rounds[state.r][i],r=x.runs[state.p],t=Math.min(r.events.length,state.t)
  const prefix=r.events.slice(0,t), last=prefix.at(-1),reads=prefix.filter(e=>e[0]==='+').length
  const success=passed(r,t),st=success?r.states.at(-1):null
  const label=success?'Verified':t===r.events.length?'Exhausted':final?'Cutoff':!t?'Ready':'In progress'
  const status=final?(success?'good':'bad'):''
  const active=last&&last[0]==='+'?keyOf(last[1]):-1
  const tt=last?formatEvent(last)+(last[0]==='-'?' · '+explain(j,last):''):'Select a card to inspect its terms.'
  const spans=x.order.map((c,k)=>'<button data-id="'+c+'" data-layout="'+i+'" aria-label="Inspect '+names[i]+' card '+c+', '+(k<reads?'read':'unseen')+'" class="'+(k<reads?'read ':'')+(last==='+'+c?'now':'')+'">'+c+'</button>').join('')
  const missing=[...j.targets].filter(t=>!prefix.some(e=>e.startsWith('+'+t)))
  const info=!t?'All cards unread':missing.length?'Unseen targets · '+missing.join(', '):'All targets seen'
  return '<section><div class="flex"><h3>'+names[i]+'</h3><span class="label '+status+'">'+label+'</span></div>'+
   exhibit(j.family,st||[0,0,0,0],active)+'<div class="cards">'+spans+'</div>'+
   '<div class="flex tiny"><span>'+reads+' of 12 read</span><span>'+info+'</span></div><div class="flex current"><span>'+tt+'</span><small>Plan '+t+'/'+state.b+' · Act '+(st?st[5]:0)+'/4</small></div></section>'
}
function logView(r,i){
 const spent=Math.min(state.t,r.events.length)
 const events=r.events.slice(0,spent)
 const ledger=events.map(e=>'<li>'+formatEvent(e)+(e[0]==='-'?' · '+explain(selection(),e):'')+'</li>').join('')
 const states=passed(r,spent)?r.states.map(s=>'<p>['+s.slice(0,4).join(', ')+'] · '+s[4]+' preserved · cost '+s[5]+'</p>').join(''):'<p>No changes made.</p>'
 return '<div><h3>'+names[i]+'</h3><ol>'+ledger+'</ol><p>Planning left '+(state.b-spent)+' · Execution left '+(4-(passed(r,spent)?r.states.at(-1)[5]:0))+'</p>'+states+'</div>'
}
function draw(){
  const j=selection(),runs=pair(j).map(x=>x.runs[state.p])
  const end=endOf(runs)
  state.t=Math.min(end,state.t)
  const t=state.t,final=t===end, alt=names[state.alt]
  const {action,evidence,test}=differences(runs)
  const order=state.swap?[state.alt,0]:[0,state.alt]
  $('sides').innerHTML=order.map(i=>side(j,i,final)).join('')
  $('log').innerHTML=order.map(i=>logView(j.rounds[state.r][i].runs[state.p],i)).join('')
  $('time').textContent='Unit '+t+' / '+end
  $('clock').max=end
  $('clock').value=t
  $('clock').disabled=!end
  $('prev').disabled=!t
  $('play').disabled=!end
  $('next').disabled=final
  $('finish').textContent=final?'Rewind':'See outcome'
  $('finish').disabled=!end
  $('alternative').textContent=alt
  $('alternative').dataset.pick=state.alt
  for(const b of all('[data-pick]')){
    b.setAttribute('aria-pressed',String(state.pick===b.dataset.pick))
    b.disabled=t>0||final
  }
  $('question').textContent=t||final?(state.pick==='none'?'No prediction':'Your prediction'):'Who will finish?'
  for(const [name,at] of [['evidence',evidence],['action',action]]){
    const button=$(name)
    button.disabled=!at
    button.textContent=at?'First '+name:'No '+name+' difference'
    button.onclick=at?()=>seek(at):null
  }
  const [a,b]=runs.map(r=>passed(r,t))
  let heading='Twelve cards, two reading orders',why='The planner reads from left to right. Choose a prediction or press Play. Playback pauses when the evidence, the tests or the actions first differ.'
  const first=Object.entries({evidence,tests:test,action}).filter(([,at])=>at&&at===t).map(([label])=>label)
  if(t>0){
    heading=first.length?'First difference in '+wordList(first):'At planning unit '+t
    why=runs.map((r,k)=>names[k?state.alt:0]+' '+(t>r.events.length?'has stopped':formatEvent(r.events[t-1]).replace(/^./,c=>c.toLowerCase()))).join('. ')+'.'
    if(t===evidence){
      const seen=runs.map(r=>new Set(r.events.slice(0,t).filter(e=>e.startsWith('+')&&j.targets.includes(e[1])).map(e=>e[1])))
      why+=' The count of distinct targets seen is '+seen[0].size+' for interleaved and '+seen[1].size+' for '+alt.toLowerCase()+'.'
    }
  }
  if(final){
    const milestone=first.length?heading+' at unit '+t+'. '+why+' ':''
    const correct=a&&b?'both':a?'0':b?String(state.alt):'neither'
    heading=a&&b?'Both copies delivered':a||b?'Only '+(a?names[0]:alt)+' delivered':'Neither copy delivered'
    const feasibility=j.min===null?'No legal plan exists.':j.min>4?'Every legal plan exceeds four execution units.':'The cheapest legal plan costs '+j.min+' execution units.'
    const outcome=runs.map((r,k)=>{
      const who=names[k?state.alt:0]
      if(passed(r,t))return who+' verified '+r.events.at(-1).slice(1)+' at unit '+r.events.length+'.'
      if(r.events.length<=t)return who+' exhausted the catalogue.'
      const missing=[...j.targets].filter(o=>!r.events.slice(0,t).some(e=>e.startsWith('+'+o)))
      return who+' ran out of work '+(missing.length?'before seeing '+missing.join(', '):r.events[t][0]==='!'?'one unit before commitment':'during search')+'.'
    })
    why=milestone+(state.pick!=='none'?(state.pick===correct?'Prediction matched. ':'Prediction missed. '):'')+outcome.join(' ')+(action?'':' No actions differed within this budget.')+' Hindsight · '+feasibility
  }
  $('heading').textContent=heading
  $('why').textContent=why
  inspect()
  // An explicit replay must remain visible on returning to the ledger.
  const [left,right]=runs.map(r=>passed(r,state.b))
  const category=left?(right?'kept':'lost'):(right?'gained':'missed')
  if(state.filter!==category)state.filter='all'
  sync()
}
function redraw(){
 pause();filters()
 const j=selection()
 $('caseID').textContent='Commission '+j.id+' · '+briefLabel(j.targets.length)+' · Round '+(state.r+1)
 $('brief').textContent=textBrief(j)
 $('constraints').textContent={
   museum:'Two per bay. Neighbours cannot share. The locked idol stays in bay 3.',
   ensemble:'Keep the revised motifs within seven beats in total. Preserve the bass line.',
   atlas:'Keep every caption and the exceptional frontispiece intact.'
 }[j.family]
 $('limits').textContent=policies[state.p]+' · '+state.b+' planning · 4 execution'
 $('rule').textContent=['Test after each read','Test every four reads','Read all, test all, choose cheapest'][state.p]
 draw()
}
$('play').onclick=play
$('clock').oninput=e=>seek(+e.target.value)
$('prev').onclick=()=>seek(state.t-1)
$('next').onclick=()=>seek(state.t+1)
$('finish').onclick=()=>seek(state.t===endOf(pair(selection()).map(x=>x.runs[state.p]))?0:state.b)
$('swap').onclick=()=>{state.swap=1-state.swap;draw()}
$('choices').onclick=e=>{if(e.target.dataset.pick){state.pick=e.target.dataset.pick;draw()}}
$('sides').onclick=e=>{
 const b=e.target.closest('[data-id]')
 if(!b)return
 pause()
 state.card=b.dataset.layout+b.dataset.id
 inspect()
 sync()
 $('inspector').scrollIntoView({block:'nearest'})
}
