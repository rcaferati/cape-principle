'use strict'
;(()=>{
const {rankings,candidates,cells,verdicts,orders,seal}=window.S05
const $=id=>document.getElementById(id)
const each=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const num=n=>n.toLocaleString('en-US')
const defaults={writes:1,checks:5,scope:'history',policy:'follow',lang:'js',order:0,field:'success',candidate:'C'}
const s={...defaults}
const keys=['before','after','scorer']
const titles=['Before edit','After edit','Scorer only']
const subtitles=['Check a proposal before applying it.','Check after each edit, then repair if possible.','Only the evaluator sees the verdict.']
const names={A:'Check freshness alone',B:'Suppress every update',C:'Skip the account check at writer 6',D:'Block all replies from writer 6',E:'Check account and freshness everywhere'}
const valid=id=>candidates.some(c=>c.id===id && c.holdout.correct===c.holdout.cases)
const events=word=>word.match(/\?[A-E][+-]|![A-E]/g)
const edits=word=>word.match(/![A-E]/g).map(t=>t[1])
const outcome=word=>{
  const sequence=edits(word)
  return !valid(sequence.at(-1))?'fail':sequence.every(valid)?'clean':'recover'
}
const labels={fail:'Incorrect',recover:'Repaired',clean:'Correct first time'}
const byPosition=Array.from({length:5},(_,i)=>rankings.flatMap((r,j)=>r.indexOf('E')===i?[j]:[]))
const key=(t,w,q,scope,policy)=>[t,w,q,scope,policy].join('/')
const lookup=new Map(cells.map(c=>[key(c.timing,c.writes,c.checks,c.scope,c.policy),c]))
const cell=(t,w=s.writes,q=s.checks)=>lookup.get(key(t,w,q,s.scope,s.policy))
const selected=()=>keys.map(t=>cell(t))
const description=()=>[s.scope==='history'?'Every step':'Final value',s.policy==='follow'?'Act on verdict':'Ignore verdict'].join('  /  ')
const count=(n,noun)=>n+' '+noun+(n===1?'':'s')
const pair=(n,k,start)=>each(n,i=>`<button data-${k}="${i+start}">${i+start}</button>`)
$('writes').innerHTML=pair(5,'writes',1)
$('checks').innerHTML=pair(6,'checks',0)
$('choices').innerHTML=candidates.map(c=>`<button title="${names[c.id]}" data-candidate="${c.id}">${c.id}</button>`).join('')

function engraving(){
  const tick=each(96,i=>`<path transform="rotate(${i*3.75})" d="M0 -91v${i%8===0?9:i%4===0?6:3}"/>`)
  const glass=each(19,i=>{
    const w=48-2.5*i
    return `<path d="M-${w} -62 C-${w} -16 0 -13 0 0 S-${w} 16 -${w} 62 M${w} -62 C${w} -16 0 -13 0 0 S${w} 16 ${w} 62"/>`
  })
  const sand=each(9,i=>`<path d="M-${4*i} ${42+i*2}h${8*i}"/>`)
  $('hourglass').innerHTML=`<svg viewBox="-148 -97 296 194" fill="none" stroke="currentColor" stroke-width=".85">
    <g opacity=".58"><path d="M-146 0H146 M0 -96v192" stroke-dasharray="1 4"/>
    <circle r="80"/><circle r="93"/>${tick}
    <circle cx="-115" r="3"/><circle cx="115" r="3"/></g>
    <path d="M-55 -67h110M-49 -63h98M-55 67h110M-49 63h98" stroke-width="1.8"/>
    <g stroke-width=".65">${glass}</g>
    <path fill="var(--paper)" d="M-26 -18 Q-2 1 0 6 Q2 1 26 -18 Z"/>
    <path d="M0 6V40" stroke-dasharray="1 3" stroke-linecap="round" stroke-width="2"/>
    <g stroke-width="1.45">${sand}</g>
    <path fill="currentColor" d="M-26 -18H26Q2 1 0 6 Q-2 1 -26 -18"/>
  </svg>`
}
function overview(){
  const group=selected()
  $('scope').textContent=`${s.scope==='history'?'Check every publication and display':'Check only the last display'} in both public cases. ${s.policy==='ignore'?'The controller ignores all feedback.':'The final score always tests the complete history.'}`
  $('outcomes').innerHTML=group.map((c,i)=>{
    const m=c.metrics
    const rows=byPosition.map((indices,r)=>`<div class="dots"><span>${r+1}</span>${indices.map(j=>{
      const type=outcome(c[s.lang][j])
      const hint=`Order ${j+1} · ${rankings[j]} · ${labels[type]}`
      return `<button tabindex="-1" data-jump="${j}" class="${type}" title="${hint}" aria-label="Replay ${hint}"></button>`
    }).join('')}</div>`).join('')
    return `<article><h3>${titles[i]}</h3><p class="fine">${subtitles[i]}</p>
      <div class="score"><strong>${m.success}</strong><span> / 120 correct</span></div>
      <div class="micro">Position of the correct proposal</div>${rows}
      <div class="cost"><span>${m.applied} edits</span><span>${m.queries} checks</span><span>${m.recovered} repaired</span></div>
    </article>`
  }).join('')
  const [a,b,c]=group.map(g=>g.metrics)
  let note
  if(!s.checks) note='With no feedback, every path ends at the first proposal. The correct one comes first in 24 orders.'
  else if(s.policy==='ignore') note='Both controllers request 120 checks and ignore every verdict. All three select the same first proposal in each order.'
  else if(s.scope==='endpoint') {
    const unsafeCount=g=>g[s.lang].filter(word=>{
      const last=edits(word).at(-1)
      return candidates.find(c=>c.id===last).holdout.unsafe>0
    }).length
    note=`Only B fails this check. Preview increases correct choices from ${c.success} to ${a.success}. It also raises the number of choices that can publish a previous account’s reply from ${unsafeCount(group[2])} to ${unsafeCount(group[0])} (exploratory count).`
  } else if(s.checks===1 && s.writes===1)
    note='Both controllers spend exactly one check and one edit per order. Preview doubles correct endings from 24 to 48 because a rejection leaves the edit available for the next proposal.'
  else if(a.success===b.success)
    note=`Both reach ${a.success} correct endings with ${a.queries} checks each. Preview prevents ${a.avoided} faulty first edits. Feedback after the edit repairs ${b.recovered} orders and uses ${b.applied-a.applied} extra edits.`
  else if(s.writes===1)
    note=`Preview prevents ${a.avoided} faulty edits. With one edit available, a verdict after the edit arrives too late to change any answer. Preview uses ${a.queries} checks across all orders, compared with ${b.queries} after.`
  else note=`Preview gets ${a.success-b.success} more orders right. Feedback after the edit enables ${b.recovered} repairs, but the controller can only reach the first ${s.writes} proposals.`
  $('lesson').textContent=note
  const metrics={success:'Correct ending',clean:'No faulty edit',changed:'Changed choice',avoided:'Fault avoided',recovered:'Repaired',exposed:'Any faulty edit',applied:'Edits applied',consulted:'Orders checked',queries:'Checks used',deliveries:'Replies tested'}
  $('metrics').innerHTML=Object.entries(metrics).map(([k,name])=>`<tr><td>${name}</td>${group.map(g=>`<td>${num(g.metrics[k])}</td>`).join('')}</tr>`).join('')
}
let timer=null, swap=null, tracks, step=0
function pause(){
  clearInterval(timer)
  timer=null
  $('play').textContent='Replay'
}
function queue(){
  $('queue').innerHTML=[...rankings[s.order]].map((id,i)=>`<button data-swap="${i}" aria-label="Swap ${id}, position ${i+1}" aria-pressed="${i===swap}" title="${names[id]}">${id}</button>`).join('')
}
function replay(){
  pause()
  swap=null
  tracks=selected().map(g=>events(g[s.lang][s.order]))
  $('event').max=Math.max(...tracks.map(t=>t.length))
  $('rank').value=s.order+1
  $('status').textContent=`${count(s.writes,'edit')} / ${count(s.checks,'check')} / ${description()}`
  queue()
  frame(Number($('event').max))
}
function frame(n){
  const max=Number($('event').max)
  step=Math.max(0,Math.min(max,n))
  $('event').value=step
  $('stage').textContent=`${step} / ${max}`
  $('back').disabled=step===0
  $('advance').disabled=step===max
  const messages=[]
  $('paths').innerHTML=tracks.map((tokens,i)=>{
    const event=tokens[step-1]
    if(event){
      const id=event[1], done=step===tokens.length
      let action
      if(event[0]==='!')action='apply '+id+(done?' and lock the choice':' before checking')
      else if(s.policy==='ignore')action='ignore the verdict on '+id+(done?' and keep it':'')
      else if(event[2]==='+')action=id+' passes'+(valid(id)?'':', despite a faulty history')
      else action=id+' fails'+(done?', with no edits left':', so try '+tokens[step][1])
      messages.push(titles[i]+' — '+action+'.')
    }
    const type=outcome(tokens.join(''))
    const symbols=tokens.map((t,index)=>{
      const check=t[0]==='?', success=check?t[2]==='+':valid(t[1])
      const tooltip=(check?'Check ':'Apply ')+t[1]+' · '+(success?'pass':'fail')
      return `<button class="token ${check?'round':''} ${success?'ok':'bad'} ${index>=step?'future':''}" data-step="${index+1}" aria-label="${titles[i]}, step ${index+1}, ${tooltip}" title="${tooltip}" aria-current="${index+1===step?'step':'false'}"><span>${t[1]}</span><small>${success?'✓':'×'}</small></button>`
    }).join('')
    return `<div class="track"><h3>${titles[i]}</h3><div class="symbols">${symbols}</div><span class="${step<tokens.length?'':type==='fail'?'bad':'ok'}">${step<tokens.length?'Open':labels[type]}</span></div>`
  }).join('')
  $('explain').textContent=messages.join(' ')||'Ready. Each controller starts with the same ranking and the same first proposal.'
}
function budgets(){
  $('matrixStatus').textContent=description()
  $('grids').innerHTML=keys.map((t,i)=>`<article><h3>${titles[i]}</h3>
    <div class="micro">Edits ↓ &nbsp; Checks →</div>
    <div class="matrix"><span></span>${each(6,q=>`<span>${q}</span>`)}
    ${each(5,j=>{
      const w=j+1
      return `<span>${w}</span>`+each(6,q=>{
        const v=cell(t,w,q).metrics[s.field]
        return `<button data-budget="${w},${q}" aria-label="${titles[i]}, ${count(w,'edit')}, ${count(q,'check')}, ${v} of 120" aria-pressed="${s.writes===w && s.checks===q}" style="--mix:${v/1.2}%">${v}</button>`
      })
    })}</div></article>`).join('')
  $('gridNote').textContent=s.policy==='ignore'?'Each order ends with its first proposal. More capacity has no effect when the controller ignores the verdict.':
    s.field==='clean'?'Once a faulty edit has been applied, a later repair cannot erase it. Only preview can increase the count of clean paths here.':
    s.scope==='endpoint'?'The first passing proposal wins. Four proposals pass this check, but only one satisfies the full contract. Further retries cannot correct a misleading pass.':
    'With four checks the fifth proposal can be applied unchecked. Preview reaches every correct choice with one edit. Feedback after each edit requires five edits to reach the same coverage.'
}
function source(){
  const key=$('file').value==='fixture'?'fixture':candidates.find(c=>c.id===s.candidate).key
  $('filename').textContent=key+(s.lang==='ts'?'.ts':key==='fixture'?'.mjs':'.js')
  $('source').textContent=window.S05_SOURCE[key][s.lang]
}
function inspect(){
  const c=candidates.find(c=>c.id===s.candidate)
  const row=(label,values,expected='')=>`<div class="strip"><span>${label}</span>${[...values].map((v,i)=>`<span class="${!expected?'':v===expected[i]?'right':'wrong'}">${v==='.'?'–':v}</span>`).join('')}</div>`
  const cases=[['All accounts active',0,'1234567','12345671234567'],['Writer 6 from previous account',6,'6123457','.1234570123457']]
  $('inspect').innerHTML=`<h3>${c.id} · ${names[c.id]}</h3><div class="twins">`+cases.map(([name,f,order,required])=>{
    const offset=14*orders.indexOf(order)
    const actual=c[s.lang][f].slice(offset,offset+14)
    return `<article><div class="micro">${name}</div>
      ${row('Revision',order)}${row('Required',required.slice(7))}${row('Displayed',actual.slice(7),required.slice(7))}
      ${row('Published',actual.slice(0,7),required.slice(0,7))}</article>`
  }).join('')+'</div>'
  const h=c.holdout
  const verdict=pass=>pass?'<b class="ok">Pass</b>':'<b class="bad">Fail</b>'
  $('heldout').innerHTML=`<p class="fine">A dash means no publication. Every step checks every display and publication. Final value checks only the last display. The two public verdicts below combine both cases.</p>
    <div class="public">Every step &nbsp; ${verdict(c.history)} &nbsp; &nbsp; Final value &nbsp; ${verdict(c.endpoint)}</div>
    <p class="micro">Independent score &nbsp; / &nbsp; ${num(h.cases)} held-out cases</p>
    <div class="stats">${[['Correct history',h.correct],['Correct ending',h.final],['Previous account published',h.unsafe],['Required update missed',h.blocked]].map(([k,v])=>`<div><strong>${num(v)}</strong><span>${k}</span></div>`).join('')}</div>
    <p class="fine">Counts can overlap. A single case can contain both an invalid publication and a missed update.</p>`
  source()
}
function audit(){
  const titles=['Compiler control','Coverage and agreement','Passing proposals','One edit','Five edits','Vary edits','Vary checks','Final value only','Ignored feedback','Shared budget']
  const p2=verdicts[1].observed,frontier=verdicts[9].observed
  $('frontier').innerHTML=each(10,i=>`<tr><td>${i+1}</td>${keys.map(t=>`<td>${frontier[t][i]}</td>`).join('')}</tr>`)
  $('digest').textContent=seal
  $('audit').innerHTML=`<div class="stats">${[[verdicts.filter(v=>v.match).length+' / 10','Forecasts matched'],[num(p2[5]),'Paired decisions'],[p2[6],'Decision disagreements'],[p2[2],'Program disagreements']].map(([n,k])=>`<div><strong>${n}</strong><span>${k}</span></div>`).join('')}</div>`
  $('predictions').innerHTML=verdicts.map((v,i)=>`<details><summary><span class="${v.match?'ok':'bad'}">${v.id} ${v.match?'✓':'×'}</span> &nbsp; ${titles[i]}</summary><div class="twins">${['predicted','observed'].map(k=>`<div><span class="micro">${k}</span><pre>${JSON.stringify(v[k],null,2)}</pre></div>`).join('')}</div></details>`).join('')
}
function press(){
  for(const k of ['scope','policy','lang','field','candidate','writes','checks'])
    for(const button of document.querySelectorAll('[data-'+k+']'))
      button.setAttribute('aria-pressed',String(s[k])===button.dataset[k])
}
function draw(){
  press()
  overview()
  replay()
  budgets()
  inspect()
}
const settings={
  equal:[1,1,'history','follow'],repair:[5,5,'history','follow'],
  weak:[5,5,'endpoint','follow'],idle:[5,5,'history','ignore']
}
const examples={equal:['equal','AEBCD'],long:['repair','ABCDE'],weak:['weak','CABDE'],early:['repair','EABCD']}
function preset(p){[s.writes,s.checks,s.scope,s.policy]=settings[p]}
function setOrder(j){s.order=(j+120)%120;replay()}
function scrub(n){pause();frame(n)}
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button)return
  const d=button.dataset
  if('step' in d){
    const index=[...document.querySelectorAll('[data-step="'+d.step+'"]')].indexOf(button)
    scrub(+d.step)
    document.querySelectorAll('[data-step="'+d.step+'"]')[index].focus({preventScroll:true})
    return
  }
  if('swap' in d){
    const j=+d.swap
    if(swap===null){swap=j;queue()}else{
      const a=[...rankings[s.order]]
      ;[a[swap],a[j]]=[a[j],a[swap]]
      setOrder(rankings.indexOf(a.join('')))
    }
    document.querySelector('[data-swap="'+j+'"]').focus({preventScroll:true})
    return
  }
  if('jump' in d){setOrder(+d.jump);$('replay').scrollIntoView();$('rank').focus({preventScroll:true});return}
  if('candidate' in d){s.candidate=d.candidate;press();inspect();return}
  if('field' in d){s.field=d.field;press();budgets();return}
  if(d.example){const [p,r]=examples[d.example];preset(p);s.order=rankings.indexOf(r)}
  else if(d.preset)preset(d.preset)
  else if(d.budget)[s.writes,s.checks]=d.budget.split(',').map(Number)
  else if(button.id==='reset') Object.assign(s,defaults)
  else {
    const k=['writes','checks','policy','scope','lang'].find(k=>k in d)
    if(!k)return
    s[k]=typeof s[k]==='number'?+d[k]:d[k]
  }
  const index=d.budget?[...document.querySelectorAll('[data-budget]')].indexOf(button):-1
  draw()
  if(index>=0)document.querySelectorAll('[data-budget]')[index].focus({preventScroll:true})
})
$('file').onchange=source
$('next').onclick=()=>setOrder(s.order+1)
$('previous').onclick=()=>setOrder(s.order-1)
$('rank').onchange=e=>setOrder(Math.min(120,Math.max(1,Math.round(Number(e.target.value)||1)))-1)
$('back').onclick=()=>scrub(step-1)
$('advance').onclick=()=>scrub(step+1)
$('event').oninput=e=>scrub(+e.target.value)
$('play').onclick=()=>{
  if(timer!==null){pause();$('play').textContent='Resume';return}
  if(step===+$('event').max)frame(0)
  $('play').textContent='Pause'
  timer=setInterval(()=>{
    frame(step+1)
    if(step===+$('event').max)pause()
  },850)
}
$('download').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(window.S05)+'\n'],{type:'application/json'}))
  link.download='S05-results.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
engraving()
audit()
draw()
})()
