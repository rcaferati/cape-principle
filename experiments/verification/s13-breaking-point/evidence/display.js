'use strict'
const {tables,boundaries,fixed,forecasts,seal}=window.S13
const $=id=>document.getElementById(id)
const put=(id,value)=>{ $(id).textContent=value }
const fmt=n=>n.toLocaleString('en-US')
const range=n=>Array.from({length:n},(_,i)=>i)
const options=(id,items)=>$(id).replaceChildren(...items.map(([k,v])=>new Option(v,k)))
const bitName=i=>(i%2?'Guard ':'Route ')+(1+(i>>1))
const answer=(x,b)=>(x>>b)&1
const what=value=>value?'On':'Off'
const trit=(s,i)=>Math.floor(s/3**i)%3
const child=(s,i,v)=>s+(1+v)*3**i
const names={C:'Coupled',U:'Unrelated',P:'Private'}
const rules=['Original','Proposed']
const tableFor=(n,kind,v)=>tables.find(t=>t.n===n&&t.kind===(n<=1?'C':kind)&&t.version===v)
const target=tables.at(-1)
let table,budget,world,tick,game=[]
const context=()=>rules[table.version]+' rule · '+table.n+' module'+(table.n===1?'':'s')+' · '+names[table.kind].toLowerCase()
const line=()=>tables.indexOf(table)+1
const stateInfo=s=>({depth:parseInt(table.policy[s*2],16),choice:table.policy[s*2+1]})
const bits=()=>range(table.n*2)
const word=(n,unit)=>n+' '+unit+(n===1?'':'s')

function select(t,b,x=t.labels.length-1) {
  const changed=t!==table,resize=table?.n!==t.n
  table=t
  budget=b
  world=x
  game=[]
  if(resize) {
    options('kind',t.n<2?[['C',t.n?'Core only':'No writers']]:Object.entries(names))
    options('world',range(t.labels.length).map(i=>[i,'Case '+i]))
  }
  $('kind').disabled=t.n<2
  $('n').value=t.n
  $('kind').value=t.kind
  $('version').value=t.version
  if(changed) buildTree()
  refresh()
}

function refresh() {
  $('budget').value=$('gameBudget').value=budget
  put('limit',budget+' / 10')
  put('allow',budget+' / 10')
  const r=table.budgets[budget],total=table.labels.length
  const guaranteed=table.depth<=budget
  put('depth',table.depth)
  put('guarantee',guaranteed?'This budget covers every case.':word(table.depth-budget,'more question')+' needed for a guarantee.')
  $('depth').className=guaranteed?'good':'bad'
  for(const id of ['pass','fail','fit','open']) put(id,fmt(r[id]))
  const origin=!table.version?'The cache blocks old replies immediately.':table.kind==='C'?
    'The edit delays protection until fresh data arrives. All '+table.n+' writers can reach the key.':table.kind==='U'?
    'Only writer 1 can reach the protected key. The others handle a different event.':
    'Only writer 1 can reach the protected key. The others save to private keys.'
  put('intro',(!table.n?'There are no old replies.':table.version&&table.n===1?'One writer can reach the protected key.':origin)+
    ' Each question reveals one route or guard setting.')
  const gap=r.fit-r.pass-r.fail
  put('difference',fmt(gap)+(gap===1?' case':' cases')+' with a short proof still open')
  const found=fmt(r.pass+r.fail)
  put('reading',guaranteed?'Every configuration is settled within budget. The reviewer stops as soon as the remaining cases agree.':
    'The tree settles '+found+' of '+fmt(total)+' cases. '+(gap?fmt(gap)+(gap===1?' more has':' more have')+' a short enough proof, but the tree has not found it yet.':'Every unresolved case needs a longer proof.'))
  for(const [id,b] of [['five',5],['nine',9],['ten',10]]) $(id).setAttribute('aria-pressed',table===target&&budget===b)
  plot()
  showWorld(world)
  gameView()
  boundaryView()
}

// Discrete budgets. A point is the number of cases settled at that budget.
function plot() {
  if(!table) return
  const w=$('curve').clientWidth
  if(!w) return
  const h=234,top=19,base=h-30,N=table.labels.length
  const start=N>=1000?46:34
  const x=b=>start+(w-start-14)*b/10
  const y=count=>base-(base-top)*count/N
  const series=[table.budgets.map(b=>b.fit),table.budgets.map(b=>b.pass+b.fail)]
  const colors=['var(--rust)','var(--sea)']
  let body=''
  for(const v of (N===1?[0,1]:[0,N/4,N/2,3*N/4,N])) {
    body+='<line x1="'+start+'" x2="'+x(10)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="var(--hair)"/>'+
      '<text x="'+(start-9)+'" y="'+(y(v)+4)+'" text-anchor="end">'+fmt(v)+'</text>'
  }
  function points(values) {return values.map((v,b)=>x(b)+','+y(v))}
  body+='<polygon fill="var(--peach)" opacity=".67" points="'+[...points(series[0]),...points(series[1]).reverse()].join(' ')+'"/>'
  body+='<line x1="'+x(budget)+'" x2="'+x(budget)+'" y1="7" y2="'+(base+6)+'" stroke="var(--ink)" stroke-dasharray="2 3"/>'
  for(const [i,values] of series.entries()) {
    body+='<polyline stroke="'+colors[i]+'" stroke-width="2.4" '+(i?'':'stroke-dasharray="6 5" ')+
      'fill="none" points="'+points(values).join(' ')+'"/>'
    values.forEach((v,b)=>{
      const a=x(b),c=y(v),r=b===budget?6:3
      body+=i?'<circle cx="'+a+'" cy="'+c+'" r="'+r+'" fill="'+colors[i]+'"/>':
        '<rect x="'+(a-r)+'" y="'+(c-r)+'" width="'+2*r+'" height="'+2*r+'" fill="'+colors[i]+'"/>'
    })
  }
  for(let b=0;b<=10;b++) {
    if(b===budget) body+='<circle cx="'+x(b)+'" cy="'+(h-12)+'" r="10.5" fill="var(--ink)"/>'
    body+='<text x="'+x(b)+'" y="'+(h-8)+'" text-anchor="middle" fill="'+(b===budget?'var(--paper)':'var(--muted)')+'">'+b+'</text>'
  }
  $('curve').innerHTML='<svg width="100%" height="'+h+'" role="img" aria-label="At budgets zero to ten, proof fits in '+series[0].join(', ')+
    ' cases. Tree settles '+series[1].join(', ')+'.">'+body+'</svg>'
  $('curve').firstChild.onclick=e=>setBudget(Math.max(0,Math.min(10,Math.round((e.clientX-$('curve').getBoundingClientRect().left-start)*10/(w-start-14)))))
}

function setBudget(b) {
  budget=b
  game=game.slice(0,b)
  refresh()
}
function showWorld(x) {
  world=x
  $('world').value=x
  const path=table.paths[x]
  $('tick').max=path.length
  $('tick').disabled=!path.length
  put('total',path.length)
  const pair=table.budgets[budget].pair
  put('treeScope',context()+'. The reviewer sees one answer at a time. Follow a case, or choose a different branch at the next question.')
  put('pairNote',pair?(budget?'These cases agree on the first '+word(budget,'answer')+' but have opposite verdicts.':'With zero answers, either verdict is possible.'):'Every case is decided at this budget. No opposite pair remains.')
  for(const [i,id] of ['pairPass','pairFail'].entries()) {
    $(id).disabled=!pair
    $(id).setAttribute('aria-pressed',!!pair&&x===pair[i])
    put(id,(i?'Fail':'Pass')+(pair?' · '+pair[i]:' case'))
  }
  $('permalink').href='?line='+line()+'&b='+budget+'&x='+world+'#tree'
  // Each S12 configuration recorded all owner positions with both versions.
  const offset=tables.slice(0,line()-1).filter(t=>!t.version && (t.kind!==table.kind||t.n!==table.n))
    .reduce((sum,t)=>sum+2*(t.n+1)*t.labels.length,0)
  const sourceLine=offset+2*((table.n+1)*world+table.n)+1+table.version
  $('source').href='../../s12-local-change/evidence/index.html?line='+sourceLine+'#replay'
  seek(Math.min(budget,path.length))
}

// Only answered bits constrain the compatible set. The case ID drives
// the demonstration, never the tree's choice of the next question.
function candidates(s) {
  let mask=0,ones=0
  for(const i of bits()) {
    const d=trit(s,i)
    if(d) mask|=1<<i
    if(d===2) ones|=1<<i
  }
  const p=[],f=[]
  for(let x=0;x<table.labels.length;x++) {
    if((x&mask)===ones) (table.labels[x]==='P'?p:f).push(x)
  }
  return {p,f}
}
function seek(t) {
  tick=t
  const path=table.paths[world]
  let s=0
  for(const bit of path.slice(0,t)) s=child(s,Number(bit),answer(world,bit))
  const {p,f}=candidates(s)
  const {choice,depth}=stateInfo(s)
  put('known',t)
  put('yes',fmt(p.length))
  put('no',fmt(f.length))
  $('tick').value=t
  $('back').disabled=t===0
  $('step').disabled=$('end').disabled=t===path.length
  $('atBudget').disabled=t===Math.min(budget,path.length)
  put('budgetNote',t>budget?word(t-budget,'question')+' past budget':t===budget?'Budget reached':word(budget-t,'question')+' left')
  $('facts').innerHTML=range(table.n).map(i=>{
    const parts=[2*i,2*i+1].map(b=>{
      const digit=trit(s,b),j=path.indexOf(String(b))
      const val=digit?what(digit-1):'?'
      const current=digit&&j===t-1
      return '<span class="'+(current?'active':digit?'answered':'')+'">'+bitName(b).split(' ')[0]+'<b>'+val+
        '</b><small>'+(digit?'Q'+(j+1):'—')+'</small></span>'
    })
    const type=i===0||table.kind==='C'?'Shared':table.kind==='U'?'Unrelated':'Private'
    return '<div><p class="small">'+(i+1)+' · '+type+'</p>'+parts.join('')+'</div>'
  }).join('')||'<p class="micro">No hidden settings.</p>'
  if(depth) {
    const b=Number(choice)
    const choices=[0,1].map(value=>{
      const next=child(s,b,value)
      const {p,f}=candidates(next)
      const r=stateInfo(next)
      const label=r.depth?word(r.depth,'more question')+' at most':r.choice==='P'?'Pass':'Fail'
      const selected=answer(world,b)===value
      return '<button data-branch="'+(selected?world:world^(1<<b))+'"><span>'+what(value)+' → '+label+
        '</span><small>'+fmt(p.length)+' pass · '+fmt(f.length)+' fail</small></button>'
    })
    $('fork').innerHTML='<div><p class="eyebrow">Next · Q'+(t+1)+'</p><h3>Is '+bitName(b).toLowerCase()+' on?</h3></div>'+choices.join('')
  } else {
    $('fork').innerHTML='<div><p class="eyebrow">Decision</p><h3 class="'+(p.length?'good':'bad')+'">'+(p.length?'Pass':'Fail')+
      '</h3></div><p>All remaining configurations agree. The reviewer can stop here.</p>'
  }
  put('caseNote','Case '+world+' · Shortest proof '+word(table.sizes[world],'fact')+' · Tree uses '+word(path.length,'question')+' in total.')
}

function buildTree() {
  // Render every node reachable from the empty transcript exactly once.
  let nodes=0,leaves=0
  function branch(s,prefix,example) {
    const {choice,depth}=stateInfo(s)
    nodes++
    if(!depth) {
      leaves++
      return '<li>'+prefix+'<button class="leaf '+(choice==='P'?'good':'bad')+'" data-leaf="'+example+'">'+
        (choice==='P'?'Pass':'Fail')+' · case '+example+' ↗</button></li>'
    }
    const bit=Number(choice)
    return '<li>'+prefix+bitName(bit)+'? <small>≤ '+depth+' left</small><ul>'+
      branch(child(s,bit,0),'Off → ',example)+branch(child(s,bit,1),'On → ',example|(1<<bit))+'</ul></li>'
  }
  $('nodes').innerHTML='<ul>'+branch(0,'',0)+'</ul>'
  put('treeTitle','Full decision tree · '+word(nodes,'node')+' · '+leaves+(leaves===1?' leaf':' leaves'))
}

function gameView() {
  const s=game.reduce((state,b)=>{
    const second=trit(state,b^1)!==0
    const linked=table.kind==='C'||b<2
    // First answer keeps exposure possible. The second makes the pair safe.
    const on=linked && (second===Boolean(b%2))
    return child(state,b,Number(on))
  },0)
  const {p,f}=candidates(s)
  const done=!p.length||!f.length
  const stop=done||game.length>=budget
  put('asked',game.length)
  put('possiblePass',fmt(p.length))
  put('possibleFail',fmt(f.length))
  put('gameScope',context()+'. Pick questions in any order. Each answer is binding. For a connected writer the first answer keeps a stale write possible, and the second rules it out.')
  const labels='<div class="qrow small"><span>Module</span><span>Route on?</span><span>Guard on?</span></div>'
  $('queries').innerHTML=table.n?labels+range(table.n).map(i=>{
    const actions=[2*i,2*i+1].map(b=>{
      const digit=trit(s,b)
      const value=digit?what(digit-1):'Ask'
      return '<button data-bit="'+b+'" aria-label="'+bitName(b)+' · '+value+'" '+(digit?'class="known" ':'')+
        (digit||stop?'disabled':'')+'>'+value+'<small>'+(digit?'Q'+(game.indexOf(b)+1):'?')+'</small></button>'
    })
    return '<div class="qrow"><span>'+(i+1)+' · '+(i===0||table.kind==='C'?'Shared':table.kind==='P'?'Private':'Other')+'</span>'+actions.join('')+'</div>'
  }).join(''):'<p>No writers means no questions.</p>'
  put('gameTitle',done?'Verdict established.':stop?'Budget exhausted.':'Both verdicts survive.')
  put('gameNote',done?'All compatible cases pass. No further answers are needed.':
    stop?'No answer so far distinguishes the two outcomes. Raise the budget to keep going.':
    'The next question is yours. Try a guard before a route, or alternate between writers.')
  put('gamePair',done?'':('Same answers · case '+p[0]+' passes · case '+f[0]+' fails'))
  $('reset').disabled=!game.length
}

function boundaryView() {
  const v=table.version
  const b=boundaries[v][budget]
  const spans=b.intervals.map(([l,h])=>l===h?String(l):l+'–'+h).join(', ')
  const note=b.first===null?'No crossing in the tested range.':
    'The first crossing is at '+word(b.first,'writer')+'. Over budget at '+spans+' coupled writers. '+
    (b.persistent?'Every tested size from that point exceeds the budget.':'The crossing is temporary.')
  put('bounds',rules[v]+' rule with '+word(budget,'question')+'. '+note)
  const series=range(6).map(n=>tableFor(n,'C',v))
  const head='<div class="matrixRow small"><span>Writers</span>'+range(11).map(i=>'<span>'+i+'</span>').join('')+'</div>'
  $('map').innerHTML='<div class="small"><span>Questions allowed →</span><span>Budget ↓ &nbsp; / &nbsp; Writers →</span></div>'+head+series.map(t=>
    '<div class="matrixRow"><span>'+t.n+'</span>'+range(11).map(i=>{
      const yes=t.depth<=i
      return '<button data-n="'+t.n+'" data-b="'+i+'" aria-label="'+t.n+' coupled writers, budget '+i+', '+(yes?'guaranteed':'unresolved')+
        '" aria-pressed="'+(t===table&&i===budget)+'" class="'+(yes?'ok':'over')+'">'+(yes?'✓':'–')+'</button>'
    }).join('')+'</div>').join('')
}
function followup() {
  const {fixed,adaptive}=window.COVERAGE
  const b=Number($('buy').value)
  put('buyLabel',b+' / 10')
  $('bars').innerHTML=[['Fixed',fixed[b]],['Adaptive',adaptive[b]]].map(([label,v])=>
    '<div><span>'+label+'</span><span><b style="width:'+100*v/1024+'%"></b></span><strong>'+fmt(v)+'</strong></div>').join('')
  const gain=adaptive[b]-fixed[b]
  put('buyNote',gain?'Choosing the next question from earlier answers settles '+gain+' additional cases. '+(1024-adaptive[b])+' remain open, compared with '+(1024-fixed[b])+' for the best fixed set.':
    'Both approaches settle '+fmt(fixed[b])+' of the 1,024 cases at this budget.')
}
function evidence() {
  const hits=forecasts.filter(f=>f.actual===f.expected).length
  const states=tables.reduce((v,t)=>v+t.policy.length/2,0)
  const paths=tables.reduce((v,t)=>v+t.labels.length,0)
  put('record',tables.length+' public tables · '+fmt(states)+' partial answer states per language · '+fmt(paths)+' completed reviews. JavaScript and compiled TypeScript share one source. Native Koka implements the search separately. All decisions and depths agreed.')
  put('tally',hits+' of '+forecasts.length+' frozen predictions matched')
  $('forecasts').innerHTML=forecasts.map(f=>'<tr><td>'+f.claim+'</td><td>'+f.expected+'</td><td class="'+(f.expected===f.actual?'':'miss')+'">'+f.actual+'</td></tr>').join('')
  put('seal',seal)
}
for(const id of ['n','kind','version']) $(id).onchange=()=>{
  select(tableFor(Number($('n').value),$('kind').value,Number($('version').value)),budget)
}
for(const id of ['budget','gameBudget']) $(id).oninput=()=>setBudget(Number($(id).value))
$('world').onchange=()=>showWorld(Number($('world').value))
$('tick').oninput=()=>seek(Number($('tick').value))
$('step').onclick=()=>seek(tick+1)
$('back').onclick=()=>seek(tick-1)
$('end').onclick=()=>seek(table.paths[world].length)
$('atBudget').onclick=()=>seek(Math.min(budget,table.paths[world].length))
$('pairPass').onclick=()=>showWorld(table.budgets[budget].pair[0])
$('pairFail').onclick=()=>showWorld(table.budgets[budget].pair[1])
$('fork').onclick=e=>{
  const button=e.target.closest('button')
  if(!button) return
  const next=tick+1
  showWorld(Number(button.dataset.branch))
  seek(next)
  $('tick').focus({preventScroll:true})
}
$('nodes').onclick=e=>{
  const button=e.target.closest('button')
  if(!button) return
  showWorld(Number(button.dataset.leaf))
  seek(table.paths[world].length)
  $('tree').scrollIntoView()
}
$('queries').onclick=e=>{
  const button=e.target.closest('button')
  if(!button||button.disabled) return
  const focus=button.matches(':focus-visible')
  game.push(Number(button.dataset.bit))
  gameView()
  if(focus) ($('queries').querySelector('button:enabled')||$('reset')).focus({preventScroll:true})
}
$('reset').onclick=()=>{game=[];gameView()}
$('map').onclick=e=>{
  const button=e.target.closest('button')
  if(!button) return
  select(tableFor(Number(button.dataset.n),'C',table.version),Number(button.dataset.b))
  $('overview').scrollIntoView()
}
for(const [id,b] of [['five',5],['nine',9],['ten',10]]) $(id).onclick=()=>{
  select(target,b)
  $('overview').scrollIntoView()
}
$('lastTwo').onclick=()=>{
  select(target,9,511)
  $('tree').scrollIntoView()
}
$('buy').oninput=followup
$('export').onclick=()=>{
  const blob=new Blob([JSON.stringify({line:line(),seal,table})+'\n'],{type:'application/json'})
  const link=document.createElement('a')
  link.download='S13-table-'+line()+'.json'
  link.href=URL.createObjectURL(blob)
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}

options('n',range(6).map(i=>[i,i]))
const params=new URLSearchParams(location.search)
function fromUrl(key,lo,hi,fallback) {
  const n=Number(params.get(key))
  return params.has(key)&&Number.isInteger(n)&&n>=lo&&n<=hi?n:fallback
}
const chosen=tables[fromUrl('line',1,tables.length,tables.length)-1]
select(chosen,fromUrl('b',0,10,5),fromUrl('x',0,chosen.labels.length-1,chosen.labels.length-1))
followup()
evidence()
new ResizeObserver(plot).observe($('curve'))
