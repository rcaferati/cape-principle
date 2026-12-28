'use strict'
;(()=>{
const $=id=>document.getElementById(id)
const set=(id,s)=>$(id).textContent=s, use=(id,s)=>$(id).innerHTML=s
const D=window.E04, R=window.E04Read
const {modes,names,who,layouts,timeline,stats,slotText}=R
const rows=new Map(D.cases.map(r=>[r.slice(0,4).join(),r]))
const fmt=n=>n.toLocaleString('en-US')
const list=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
const opt=(v,s)=>'<option value="'+v+'">'+s+'</option>'
const options=o=>Object.entries(o).map(([v,s])=>opt(v,s)).join('')
const preset=[
  ['shared','1342','peer',2,18,3],['shared','1342','echo',0,18,2],
  ['shared','2341','race',3,9,5],['pairs','1324','peer',1,3,2]]
const twinMode={plain:'peer',peer:'plain',echo:'repeat',repeat:'echo',swap:'race',race:'swap'}
const label=v=>v==='9'?'Switch to B':'Close '+who(v)
const pub=p=>p==='*'?'Reset':p==='-'?'None':p==='0'?'Clear':who(p)
const values=c=>slotText(c).replaceAll('–','0')
const members=s=>Array.from({length:4},(_,j)=>s.mask&(1<<j)?who(4*s.account+j+1):null).filter(Boolean).join(' · ')||'None'
const lookup=(l,o,m,j)=>rows.get([l,o,m,j].join())
const units=['Account checks','Live checks','Stamp checks','Commands','Snapshot fields','Plan fields','Resident records · peak','Pending plans · peak','Replans','Accepted','Publications','Rule sites']
let row,step,k,other,correct,previousPeer=2
function art(){
  use('rosette',list(16,i=>'<ellipse cy="-9" rx="3" ry="10.7" transform="rotate('+i*22.5+')" stroke="currentColor" stroke-width=".85" fill="none"/>'))
  const paths=list(4,j=>list(7,i=>{
    const y=11+28*j+i*.95,top=52+i*1.12
    return '<path d="M4 '+y+' C66 '+y+' 55 '+top+' 94 '+top+' S130 '+(102-y)+' 165 '+(102-y)+'"/>'
  }))
  use('seal','<g fill="none" stroke="currentColor" stroke-width=".67">'+paths+
    '<circle cx="94" cy="55" r="14"/><circle cx="94" cy="55" r="21" stroke-dasharray="1 3"/></g>'+
    '<text x="193" y="60" fill="currentColor" font-family="Georgia" font-size="18" font-style="italic" text-anchor="middle">E04</text>')
}
function position(mode,j){
  const choices=mode==='plain'?[-1]:mode==='peer'?[1,2,3]:[0,1,2,3]
  $('pos').disabled=mode==='plain'
  use('pos',choices.map(x=>opt(x,x===-1?'None':x+1)).join(''))
  $('pos').value=choices.includes(+j)?j:choices[0]
}
function load(l,o,m,j,policy,at){
  row=lookup(l,o,m,j);k=+policy
  if(!row)throw Error('Missing schedule')
  if(m==='peer')previousPeer=+j
  $('order').value=o;$('mode').value=m;$('layout').value=l;$('policy').value=k
  position(m,+j)
  correct=timeline(row,2)
  other=timeline(row,k)
  step=at??other.find(x=>x.wrong)?.i??(row[5]>=0?row[5]+1:1)
  step=Math.min(step,row[4].length)
  const gap=row[5],tape=row[4]
  const interrupt=gap<0?'Every decision is made at commit.':
    'Early planners prepare '+who(tape[gap])+' before '+(tape[gap-1]==='9'?'the account switch':who(tape[gap-1])+' closes')+'.'
  set('scenario',interrupt+' '+(layouts[l]===4?'All four writers share one setting.':layouts[l]===2?'Writers 1–2 and 3–4 share in pairs.':'Each writer owns a separate setting.'))
  set('twin',gap<0?'Add an interruption →':'Remove interruption →')
  document.querySelectorAll('[data-case]').forEach((btn,i)=>{
    btn.setAttribute('aria-pressed',preset[i].slice(0,5).join()===[l,o,m,j,k].join())
  })
  use('steps',other.map((x,i)=>'<button data-i="'+i+'" class="'+(x.wrong?'wrong':'')+
    '" aria-label="'+(i?('Step '+i+' '+label(x.cmd)):'Start')+(x.wrong?', selected policy differs':'')+'">'+
    '<span>'+(i?'0'+i:'00')+'</span><strong>'+(i?(x.cmd==='9'?'A→B':who(x.cmd)):'Start')+'</strong></button>').join(''))
  for(const btn of $('steps').children)btn.onclick=()=>{step=+btn.dataset.i;paint()}
  history()
  paint()
}
function panel(line,id){
  const x=line[step], a=x.actual, target=x.wanted
  const [,,mode,,,g]=row, width=layouts[row[0]]
  const e=row[7][id][2], bills=row[7][id][1]
  const states=list(4,j=>{
    const bit=1<<j,live=a.mask&bit,wrong=(target.mask^a.mask)&bit
    const letter=who(j+1+4*a.account)
    return '<div class="owner '+(live?'alive':'gone')+(wrong?' fault':'')+'"><span>'+letter+'</span><small>'+(live?'Live':'Closed')+'</small></div>'
  })
  const screen=list(4/width,j=>'<div class="screen '+(a.cells[j]!==target.cells[j]?'fault':'')+'">'+
    '<span>Setting '+(j+1)+'</span><strong>'+(a.cells[j]==='0'?'Empty':who(a.cells[j]))+'</strong></div>')
  const status=x.wrong?'Mismatch':step===0?'Ready':'Matches'
  const actual=step===0?'Initial state':a.action+' · '+(a.pub==='-'?'no write':a.pub==='*'?'new account':a.pub==='0'?'cleared':'wrote '+who(a.pub))
  const early=[2,3,10,16,17,18].includes(id)
  let decision='At commit'
  if(early&&g>=0){
    if(step===g)decision='Plan pending'
    if(step===g+1)decision=bills[8]?'Replanned':'Used early plan'
  }
  return '<article><div class="head"><h3>'+names[id]+'</h3><span class="cap '+(x.wrong?'warn':'pass')+'">'+status+'</span></div>'+
    '<div class="owners width'+width+'">'+states+'</div><div class="screenrow">'+screen+'</div>'+
    '<div class="response"><span class="'+(a.code.slice(0,2)!==target.code.slice(0,2)?'warn':'')+'">'+actual+'</span><span>'+decision+'</span></div>'+
    '<div class="trail"><span>Full run</span><span>'+bills[8]+' replan'+(bills[8]===1?'':'s')+'</span><span class="'+(e[0]?'warn':'')+'">'+e[0]+' wrong step'+(e[0]===1?'':'s')+'</span></div></article>'
}
function explain(){
  const x=other[step],a=x.actual,target=x.wanted
  const [layout,order,mode,,tape,g]=row
  const [,,e]=row[7][k]
  const same=target.cells===a.cells
  if(!step)return 'All four claims begin live in account A. The highest numbered live writer in each setting controls the display.'
  if(layout==='shared'&&tape==='9123486'&&step===5&&(k===8||k===9)){
    return '<b>Both policies lose the required B4.</b> Omitting only writer 4’s account check leaves B3 visible. Omitting the shared check removes all four B claims and leaves the display empty. Both count as one wrong setting at this step.'
  }
  if(x.wrong){
    if(a.cells!==target.cells&&k===18&&mode==='peer'){
      return '<b>The display stayed the same while membership changed.</b> The early plan restores '+values(a.cells)+'. The live claims require '+values(target.cells)+'. Checking the visible value missed the departure.'
    }
    if(a.mask!==target.mask&&same){
      return '<b>The screen agrees, but the claims differ.</b> The required live set is '+members(target)+'. This run has '+members(a)+'. A later departure can expose the missing state.'
    }
    if(a.action!==target.action&&same)return '<b>A correct screen hides a wrong response.</b> This delivery should be '+target.action.toLowerCase()+' but was '+a.action.toLowerCase()+'. '+(a.pub==='-'?'No visible write was needed.':'The command also issued a publication.')
    return '<b>The required display is '+values(target.cells)+'.</b> The selected policy shows '+values(a.cells)+'. '+(mode==='swap'||mode==='race'?'A retirement from the previous account affected the current one.':'Check the plan against the claims that were still live at execution.')
  }
  if(step===tape.length&&e[0])return '<b>The state has recovered.</b> '+e[0]+' earlier step'+(e[0]===1?' was':'s were')+' wrong. The complete trace keeps that error visible even though the final state agrees.'
  if(g===step)return '<b>A decision is pending.</b> An early planner already evaluated '+who(tape[g])+' before this event. The next step tests whether that decision is still valid.'
  if(x.delayed){
    const n=row[7][k][1][8],scope=row[7][2][1][8]
    if(k===3&&n>scope)return '<b>The intervening writer owns a different setting.</b> A global change forces another decision. The slot version keeps the first plan. Both give exactly the same reply.'
    if([0,1,4,5,6,7,8,9,11,12,13,14,15].includes(k))return '<b>Same answer, different timing.</b> The slot version '+(scope?'recomputed its pending decision':'kept its original decision')+'. The other policy made its decision at commit.'
    if(scope&&!n)return '<b>The stale plan happens to agree here.</b> The slot changed, but the requested response and replacement owner did not. This observation applies to this step alone.'
    return scope?'The intervening event invalidated the stored decision. Both executors checked again before applying it.':'Both plans remain usable for this setting. No additional calculation is charged.'
  }
  if(x.cmd==='9')return 'B takes over with four fresh claims. Commands still in flight from account A must have no effect on this account.'
  if(target.action==='Refused')return 'The command is obsolete or duplicated. Refusing it leaves every live claim and visible setting intact.'
  if(target.pub==='-')return 'A hidden claim closes. The visible owner stays put, but a future update must use the new membership.'
  return 'The visible owner leaves. The correct replacement comes from the claims still live in the same setting.'
}
function paint(){
  const x=other[step], n=row[4].length
  for(const btn of $('steps').children)btn.setAttribute('aria-pressed',+btn.dataset.i===step)
  $('back').disabled=!step;$('next').disabled=step===n
  set('event',step?label(x.cmd):'Initial settings')
  set('required','Required display · '+values(x.wanted.cells))
  use('twins',panel(correct,2)+panel(other,k))
  use('lesson',explain())
  const first=other.find(y=>y.wrong)?.i
  const pick=first!=null&&step!==first?first:step===n?0:n
  set('jump',pick===0?'Back to the start ←':pick===n?'Inspect the ending →':'First disagreement →')
  $('jump').onclick=()=>{step=pick;paint()}
  if(row[0]==='shared'&&row[4]==='9123486'&&step===5&&(k===8||k===9)){
    set('jump',k===8?'Omit the shared account check →':'Omit only writer 4’s check →')
    $('jump').onclick=()=>load(...row.slice(0,4),k===8?9:8,5)
  }
  $('history').querySelectorAll('[data-step]').forEach(r=>r.classList.toggle('current',+r.dataset.step===step))
}
function history(){
  const describe=s=>'<div>'+s.action+' · write '+pub(s.pub)+'<br>Live '+members(s)+'<br>Screen '+values(s.cells)+'</div>'
  use('history','<div class="row lab"><b>Event</b><b>Required</b><b>Selected policy</b></div>'+
    other.slice(1).map(x=>'<div data-step="'+x.i+'" class="row '+(x.wrong?'warn':'')+'"><span>'+x.i+' · '+who(x.cmd)+'</span>'+describe(x.wanted)+describe(x.actual)+'</div>').join(''))
}
function controls(){
  use('policy',names.map((s,j)=>j===2?'':opt(j,s)).join(''))
  use('mode',options(modes))
  use('order',Array.from(new Set(D.cases.map(r=>r[1]))).map(o=>opt(o,o.split('').join(' '))).join(''))
  document.querySelectorAll('[data-case]').forEach((btn,i)=>btn.onclick=()=>load(...preset[i]))
  $('reset').onclick=()=>load(...preset[0])
  $('back').onclick=()=>{step--;paint()}
  $('next').onclick=()=>{step++;paint()}
  $('twin').onclick=()=>{
    const [l,o,m,j]=row,newMode=twinMode[m]
    load(l,o,newMode,newMode==='plain'?-1:newMode==='peer'?previousPeer:j,k,step)
  }
  for(const id of ['mode','policy','order','layout','pos'])$(id).onchange=()=>{
    if(id==='mode')position($('mode').value,+$('pos').value)
    load($('layout').value,$('order').value,$('mode').value,+$('pos').value,+$('policy').value)
  }
  use('subset',opt('all','All patterns')+options(modes))
  use('metric',units.map((s,j)=>opt(j,s)).join(''))
  $('metric').value=8;$('subset').value='peer'
  for(const f of ['scope','metric','subset'])$(f).onchange=work
  for(const f of ['fault','spread'])$(f).onchange=damage
  $('showOld').onclick=()=>{load(...preset[2]);$('replay').scrollIntoView()}
  $('showSum').onclick=()=>{load('shared','1234','swap',0,8,5);$('replay').scrollIntoView()}
}
const color=['var(--ink)','var(--blue)','var(--sea)','var(--rust)','var(--ochre)']
function work(){
  const subset=R.casesFor(D,$('scope').value,$('subset').value)
  const bills=Array.from({length:5},(_,id)=>[...stats(subset,id).meter,id?1:4])
  const j=+$('metric').value, max=Math.max(1,...bills.map(x=>x[j]))
  set('measure',units[j]);set('workN',fmt(subset.length)+' matched schedules per policy')
  use('bars',bills.map((a,h)=>'<div class="barrow"><span>'+names[h]+'</span><div class="track"><div style="background:'+color[h]+';width:'+100*a[j]/max+'%"></div></div><strong>'+fmt(a[j])+'</strong></div>').join(''))
  const delta=bills[3][8]-bills[2][8]
  const message=[
    'Local and Guard apply the same account and membership tests. Consolidating the policy changes how many places must be maintained.',
    'Every plan tests membership only after the account check succeeds. Replanning can add another membership test.',
    'The executor compares one stamp per command. A replacement decision commits immediately.',
    'All strategies receive the same deliveries, including repeated ones. The account switch is an external reset.',
    'A slot with more writers requires more membership flags per snapshot. Replanning sends the snapshot again.',
    'Each plan contains four fields. Replanning sends all four again.',
    'Slot versions keep a counter per setting. Global version keeps one. This is the peak per run.',
    'A pending plan can overlap the plan of an intervening writer. A switch needs no plan.',
    'Planning at commit avoids speculative retries. The experiment assigns no cost to waiting.',
    'A writer can retire only once per account. A hidden retirement counts even when no publication is needed.',
    'Writers sharing a slot may retire without a visible change. Every complete policy publishes the same values.',
    'All five designs use one authoritative state. Local has four independently replaceable policies. The other designs have one.'
  ]
  use('workNote','<b>'+(delta?fmt(delta)+' fewer replans with slot versions than with a global version.':'Both version rules replan equally often here.')+'</b> '+message[j])
  use('ledger','<table><thead><tr><th>Resource</th><th>Local</th><th>Guard</th><th>Slot</th><th>Global</th><th>Late</th></tr></thead><tbody>'+units.map((label,i)=>'<tr><th>'+label+'</th>'+bills.map(b=>'<td>'+fmt(b[i])+'</td>').join('')+'</tr>').join('')+'</tbody></table>')
}
function damage(){
  const f=$('fault').value, l=$('spread').value
  const tests=f==='account'?[5,6,7,8,9,10]:f==='live'?[11,12,13,14,15,16]:[17,18]
  const subset=R.casesFor(D,l,'all').filter(r=>f==='account'?['swap','race'].includes(r[2]):f==='live'?['repeat','echo'].includes(r[2]):r[5]>=0)
  const output=tests.map(j=>stats(subset,j))
  set('damage',f==='account'?'Old-account commands':f==='live'?'Duplicate commands':'Interrupted plans')
  set('damageN',fmt(subset.length)+' schedules per policy')
  use('faultTable','<div class="damage lab"><span>Change one rule</span><span>Failed</span><span>End looks right¹</span><span>Wrong slot-steps</span></div>'+
    output.map(({bad,hidden,err},i)=>'<button class="damage" data-variant="'+tests[i]+'" '+(bad?'':'disabled')+'><span>'+names[tests[i]]+(bad?' ↗':'')+'</span><span>'+fmt(bad)+'</span><span>'+fmt(hidden)+'</span><span>'+fmt(err[1])+'</span></button>').join('')+
    '<p class="small">¹ Failed histories whose final display matches the required display.</p>')
  for(const btn of $('faultTable').querySelectorAll('button'))btn.onclick=()=>{
    const id=+btn.dataset.variant
    const r=subset.find(x=>x[7][id][2][0]>0&&!x[7][id][2][8])||subset.find(x=>x[7][id][2][0]>0)
    load(...r.slice(0,4),id);$('replay').scrollIntoView()
  }
  let message
  if(f==='stamp')message='Checking the screen and account cuts failures from '+fmt(output[0].bad)+' to '+fmt(output[1].bad)+'. '+fmt(output[1].invisible)+' of the remaining failures have no wrong screen anywhere.'
  else if(f==='live')message='Removing the shared membership check falsely accepts '+fmt(output[4].bad)+' duplicates. No displayed value changes incorrectly. The receipt exposes every violation.'
  else{
    const total=output.slice(0,4).reduce((s,a)=>s+a.err[1],0)
    message='One shared omission damages '+fmt(output[4].bad)+' histories versus '+fmt(output[0].bad)+' for each individual local site. Summing wrong slot-steps across the four separate local omissions gives '+fmt(total)+'. The shared omission alone gives '+fmt(output[4].err[1])+'.'
  }
  set('impact',message)
}
function evidence(){
  const tests=['Controls matched','Complete policy failures','Local and Guard differences','Matched omission differences','Peer replans saved','Slot version replans','Unchecked peer failures','Screen-only peer failures','Screen-only peer recoveries','Local sum minus shared damage','Correct-looking account endings','Unchecked duplicate recoveries','Duplicate failures with clean screens']
  const ranges=['3','0','0','0','120','672','36–64','18–32','6–15','−220 to −20','145–235','288','576']
  set('hash',D.seal)
  use('scores','<div class="score lab"><span>Test</span><span>Measure</span><span>Predicted</span><span>Actual</span><span>Result</span></div>'+tests.map((t,i)=>{
    const key='P'+(i+1),ok=D.passed[key]
    return '<div class="score '+(ok?'':'miss')+'"><span>'+key+'</span><span>'+t+'</span><span>'+ranges[i]+'</span><b>'+D.observed[key]+'</b><span>'+(ok?'Held':'Miss')+'</span></div>'
  }).join(''))
  $('download').onclick=()=>{
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob([JSON.stringify(D)+'\n'],{type:'application/json'}))
    a.download='results.json';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
}
try{
  if(!D||rows.size!==1440)throw Error('Missing observations')
  art();controls();load(...preset[0]);work();damage();evidence()
}catch(err){
  $('problem').hidden=false;set('problem','Could not load this study. '+err.message)
  throw err
}
})()
