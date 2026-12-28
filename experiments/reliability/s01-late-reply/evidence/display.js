'use strict'
;(() => {
const $ = id => document.getElementById(id)
const {trials, verdicts, seal} = window.S01
const rules = {
  always:['Every reply','Publish every success and every error.'],
  mounted:['While open','Publish only while the screen is open.'],
  route:['Same genome','Check that the screen and genome still match.'],
  identity:['Same identity','Also require the original account to match.'],
  success:['Guard data','Guard successful replies. Let every error through.'],
  current:['Current ID','Check the request ID, even on repeated replies.'],
  distributed:['Two guards','Check freshness and settle once in each handler.'],
  guarded:['One guard','Check freshness and settle once at a shared commit.'],
  silent:['Never write','Suppress all replies, including the one we need.']
}
const hints = {
  route:'The user opened genome B. A belongs to the previous screen.',
  account:'A different account is viewing the same genome. Only B belongs to it.',
  refresh:'Two requests share a genome and account. B is the newer refresh.',
  unmount:'The screen closed before either reply. The retained store must stay empty.'
}
const initial = {scene:'route',order:'BA',a:'ok',b:'ok',repeat:false,lang:'js',left:'always',right:'guarded'}
const presets = {
  hidden:{order:'AB'},
  error:{left:'success',a:'error'},
  double:{left:'current',repeat:true,order:'AB'},
  user:{left:'route',scene:'account'}
}
let state = {...initial}, step = 2, timer
const last = () => 2 + Number(state.repeat)
const name = key => rules[key][0]
const written = step => step.wrote ? step.reply + (step.outcome === 'ok' ? ' data' : ' error') : 'Ignored'
const match = policy => trials.find(t => t.policy===policy && ['scene','order','a','b','repeat'].every(k=>t[k]===state[k]))
const color = x => x === 'A' ? '#aa3821' : x === 'B' ? '#086453' : '#827467'
const num = n => n.toFixed(2)
const dot = (a,r) => [num(r*Math.cos(a)),num(r*Math.sin(a))].join(',')
const tau = 2*Math.PI
// A different engraved motif identifies each request throughout the replay.
function plate(id) {
  const ink = color(id)
  let drawing = ''
  for(let i=0;i<72;i++){
    const angle=tau*i/72
    drawing+='<path d="M'+dot(angle,i%6?64:61)+'L'+dot(angle,67)+'" stroke-width="'+(i%6?.55:1.1)+'"/>'
  }
  if(id!=='empty'){
    const petals=id==='A'?7:11
    for(let j=0;j<41;j++){
      let path=''
      const t=j/40
      for(let i=0;i<=288;i++){
        const a=tau*i/288
        const r=13+36*t+(4+6*t)*Math.sin(a*petals+4.8*t)+3*Math.sin(a*(petals-2)-t*6)
        path+=(i?'L':'M')+dot(a,r)
      }
      drawing+='<path d="'+path+'Z" opacity="'+num(.58+t*.4)+'"/>'
    }
    drawing+='<circle r="7" fill="'+ink+'"/><circle r="4" stroke="#fffaf2"/>'
  } else drawing+='<circle r="47" stroke-dasharray="2 5"/><path d="M-8 0H8"/>'
  return '<svg viewBox="-70 -70 140 140" fill="none" stroke="'+ink+'" stroke-width=".6" aria-hidden="true"><circle r="62" opacity=".55"/>'+drawing+'</svg>'
}
const plates = Object.fromEntries(['A','B','empty'].map(x=>[x,plate(x)]))
function crossing() {
  let html = '<svg viewBox="0 0 320 140" aria-hidden="true"><g fill="#705f55" font-family="monospace" font-size="10" letter-spacing="1"><text x="4" y="14">ISSUED</text><text x="317" y="14" text-anchor="end">ARRIVED</text></g>'
  for(const [i,id] of [...'AB'].entries()){
    const x=32, y=49+60*i, y2=49+60*state.order.indexOf(id)
    html+='<g fill="none" stroke="'+color(id)+'"><path d="M'+x+' '+y+' C160 '+y+' 160 '+y2+' 284 '+y2+'" stroke-width="1.6"/>'
    for(const [cx,cy] of [[x,y],[284,y2]]){
      const fill=cx===x||step>state.order.indexOf(id)
      html+='<circle cx="'+cx+'" cy="'+cy+'" r="16" fill="'+(fill?color(id):'#fffaf2')+'"/><text x="'+cx+'" y="'+(cy+5)+'" fill="'+(fill?'white':color(id))+'" font-size="16" font-style="italic" text-anchor="middle" stroke="none">'+id+'</text>'
    }
    html+='</g>'
  }
  $('crossing').innerHTML=html+'</svg>'
  $('crossing').setAttribute('aria-label','A then B requested. Original replies arrive '+state.order.split('').join(' then ')+'.')
}
for(const [i,side] of ['left','right'].entries()){
  const el=$(side)
  el.innerHTML='<div class="policy"><span class="roman">'+(i?'II.':'I.')+'</span><select aria-label="'+(i?'Right':'Left')+' write policy">'+Object.keys(rules).map(key=>'<option value="'+key+'">'+name(key)+'</option>').join('')+'</select></div><p class="rule"></p><div class="screen"></div><div class="track"></div><div class="grade"></div>'
  el.querySelector('select').onchange=e=>set({[side]:e.target.value})
}
function describe(value){
  if(!value) return {id:'empty',title:state.scene==='unmount'?'Closed':'Waiting',tag:state.scene==='unmount'?'Store empty':'No reply yet',detail:state.scene==='unmount'?'No update permitted':'B is current'}
  const [id,result] = value.split(':')
  const prefix={route:'Genome',account:'Account',refresh:'Refresh',unmount:'Reply'}[state.scene]
  const tag=state.scene==='unmount'?'After close':id==='A'?'Stale reply':'Current reply'
  return {id,title:result==='error'?'Error '+id:prefix+' '+id,tag,detail:(result==='error'?'Error':'Data')+' from request '+id}
}
const verdict = (key, pass) => '<span class="'+(pass?'ok':'bad')+'">'+(pass?'✓ ':'✕ ')+key+' '+(pass?'passes':'fails')+'</span>'
function renderPanel(side,job) {
  const root=$(side)
  const trace=job[state.lang]
  const val=step ? trace[step-1].value : null
  const {id,title,tag,detail}=describe(val)
  root.querySelector('select').value=job.policy
  root.querySelector('.rule').textContent=rules[job.policy][1]
  const screen=root.querySelector('.screen')
  screen.className='screen tint-'+id
  if(screen.dataset.key!==state.scene+tag+title){
    screen.dataset.key=state.scene+tag+title
    screen.innerHTML=plates[id]+'<div><p class="micro">'+tag+'</p><h3>'+title+'</h3><p class="detail">'+detail+'</p></div>'
  }
  let writtenB=false
  root.querySelector('.track').innerHTML=trace.map((e,i)=>{
    const again=e.reply==='B'&&writtenB&&e.wrote
    if(e.reply==='B'&&e.wrote)writtenB=true
    const word=!e.wrote?'ignored':again?'rewritten':e.outcome==='error'?'error written':'written'
    return '<div class="tick tint-'+e.reply+(i>=step?' pending':i===step-1?' active':'')+'"><b>'+e.reply+'</b> '+(i>=step?'pending':word)+'</div>'
  }).join('')
  const changes=trace.slice(0,step).filter(e=>e.wrote)
  const broken=changes.length>1||changes.some(e=>e.reply==='A'||state.scene==='unmount')
  root.querySelector('.grade').innerHTML=step===last()?
    verdict('Final',job.metrics.final)+verdict('History',job.metrics.history):
    '<span class="neutral">Final pending</span>'+(broken?verdict('History',false):'<span class="neutral">History pending</span>')
}
function insight(a,b) {
  if(!step)return state.scene==='unmount'?'Both requests are in flight. The screen is already closed.':'B has replaced A as the active request. Neither reply has arrived.'
  const traceA=a[state.lang],traceB=b[state.lang]
  const x=traceA[step-1],y=traceB[step-1]
  if(step<last()){
    const event= x.reply+(x.outcome==='error'?' failed. ':' returned. ')
    return event+(x.wrote===y.wrote?(x.wrote?'Both policies wrote the reply.':'Both policies ignored the reply.'):
      name(x.wrote?a.policy:b.policy)+' wrote it. '+name(x.wrote?b.policy:a.policy)+' ignored it.')
  }
  if(state.left===state.right) return 'Both panels use the same policy. Change one of the two headings to compare their histories.'
  const failures=[a,b].filter(t=>!t.metrics.history)
  const rescued=failures.find(t=>t.metrics.final)
  if(rescued){
    const why=rescued.metrics.stale?'an obsolete reply reached the store':rescued.metrics.duplicate?'B was published twice':'a forbidden write occurred'
    return 'The final state passes for '+name(rescued.policy)+', but '+why+'. The write history catches it.'
  }
  if(failures.length===0) return state.scene==='unmount'?'Both policies left the closed store untouched.':'Both policies delivered B exactly once. Other schedules can still separate them.'
  if(failures.length===2)return 'Both policies failed the contract. Inspect the writes to see whether a reply was lost or published incorrectly.'
  const failed=failures[0]
  if(failed.metrics.missed)return 'Suppressing every reply avoids stale writes, but the screen never receives B.'
  if(failed.metrics.afterClose)return name(failed.policy)+' wrote to the retained store after the screen closed.'
  if(failed.metrics.stale)return 'A arrived last. The '+(failed===a?'left':'right')+' screen replaced B with '+(state.a==='error'?'an old error':'stale data')+'. The other screen kept B.'
  return 'Only one policy kept the exact write history the screen required.'
}
function renderLog(a,b){
  $('traceNote').textContent='Full '+(state.lang==='js'?'JavaScript':'TypeScript')+' trace. Each entry shows the delivery, the write decision and the resulting store.'
  $('log').innerHTML='<div class="logrow"><b>Event</b><b>'+name(a.policy)+'</b><b>'+name(b.policy)+'</b></div>'+a[state.lang].map((x,i)=>{
    const cell=e=>'<span>'+written(e)+' → '+(e.value||'empty')+'</span>'
    return '<div class="logrow"><span>'+(i+1)+'. '+x.reply+(i===2?' again':'')+' · '+x.outcome+'</span>'+cell(x)+cell(b[state.lang][i])+'</div>'
  }).join('')
}
function renderCode(){
  const src=window.S01_SOURCE[state.lang]
  const fragment=(title,code)=>{
    const box=document.createElement('div'),caption=document.createElement('span'),block=document.createElement('pre')
    caption.className='micro'
    caption.textContent=title
    block.textContent=code
    box.append(caption,block)
    return box
  }
  $('cases').replaceChildren(...[state.left,state.right].map(key=>{
    const from=src.indexOf("case '"+key+"':")
    const body=src.slice(from,src.indexOf('break',from)+5).replace(/^ {6}/gm,'')
    return fragment(name(key),body)
  }))
  const helpers=src.slice(src.indexOf('  function publish'),src.indexOf('  function deliver')).trimEnd().replace(/^  /gm,'')
  $('source').replaceChildren(fragment('Publication and the shared check',helpers))
}
function show(){
  const a=match(state.left),b=match(state.right)
  $('prompt').textContent=hints[state.scene]
  $('runLabel').textContent=(state.lang==='js'?'JS · Types erased':'TS · Strict checks passed')+'  /  '+(JSON.stringify(a.js)===JSON.stringify(a.ts)&&JSON.stringify(b.js)===JSON.stringify(b.ts)?'Traces match':'Traces differ')
  $('scene').value=state.scene
  $('failA').checked=state.a==='error'
  $('failB').checked=state.b==='error'
  $('repeat').checked=state.repeat
  for(const k of ['lang','order'])document.querySelectorAll('[data-'+k+']').forEach(el=>el.setAttribute('aria-pressed',el.dataset[k]===state[k]))
  renderPanel('left',a)
  renderPanel('right',b)
  crossing()
  const labels=['Start',...a[state.lang].map((e,i)=>e.reply+(i===2?' again':e.outcome==='error'?' fails':' replies'))]
  if($('stages').dataset.order!==labels.join('')){
    $('stages').innerHTML=labels.map((s,i)=>'<button data-step="'+i+'"><b>'+i+'</b>'+s+'</button>').join('<span></span>')
    $('stages').dataset.order=labels.join('')
  }
  $('stages').querySelectorAll('button').forEach((e,i)=>e.setAttribute('aria-pressed',i===step))
  $('play').textContent=timer?'Ⅱ  Pause':step===last()?'▶  Replay':'▶  Play'
  $('prev').disabled=!step
  $('next').disabled=step===last()
  $('insight').textContent=insight(a,b)
  renderLog(a,b)
  renderCode()
}
function drawChart(){
  const part=$('slice').value
  const filter={all:()=>true,scene:t=>t.scene===state.scene,single:t=>!t.repeat,double:t=>t.repeat,base:t=>t.scene==='route'&&!t.repeat&&t.a==='ok'&&t.b==='ok'}[part]
  const data=trials.filter(filter)
  const n=data.length/Object.keys(rules).length
  $('denominator').textContent=n+' cases'
  $('chart').innerHTML=Object.keys(rules).map(k=>{
    const rows=data.filter(t=>t.policy===k)
    const f=rows.filter(t=>t.metrics.final).length, h=rows.filter(t=>t.metrics.history).length
    return '<button class="grid" data-policy="'+k+'" aria-label="Compare '+name(k)+', '+f+' final and '+h+' history passes out of '+n+'"><span>'+name(k)+'</span><span class="bar">'+[h,f-h,n-f].map(v=>'<i style="width:'+100*v/n+'%"></i>').join('')+'</span><span>'+f+'/'+n+'</span><span>'+h+'/'+n+'</span></button>'
  }).join('')
  $('readout').textContent=({all:'Both language recordings agree in every case. Current ID finishes correctly in all 64, yet 24 histories include a repeated write.',scene:hints[state.scene]+' The 16 cases include both orders, every success and error pairing, and B with or without redelivery.',single:'Both full guards and Current ID tie when B is delivered once. Mounted checks also protect every closed screen.',double:'A second notification of B separates request freshness from the right to publish twice.',base:'Only the original route change, two successes and no redelivery. The two cases differ solely in arrival order.'})[part]
}
function stop(){clearInterval(timer);timer=null}
function set(patch){stop();state={...state,...patch};step=last();show();drawChart()}
function jump(i){stop();step=Math.min(last(),Math.max(i,0));show()}
$('play').onclick=()=>{
  if(timer){stop();show();return}
  if(step===last())step=0
  timer=setInterval(()=>{step++;if(step>=last())stop();show()},1300)
  show()
}
$('prev').onclick=()=>jump(step-1)
$('next').onclick=()=>jump(step+1)
$('stages').onclick=e=>{const el=e.target.closest('button');if(el)jump(+el.dataset.step)}
$('scene').onchange=e=>set({scene:e.target.value})
$('failA').onchange=e=>set({a:e.target.checked?'error':'ok'})
$('failB').onchange=e=>set({b:e.target.checked?'error':'ok'})
$('repeat').onchange=e=>set({repeat:e.target.checked})
$('reset').onclick=()=>{$('slice').value='all';set(initial)}
$('slice').onchange=drawChart
document.querySelectorAll('[data-order]').forEach(el=>el.onclick=()=>set({order:el.dataset.order}))
document.querySelectorAll('[data-lang]').forEach(el=>el.onclick=()=>{stop();state.lang=el.dataset.lang;show()})
document.querySelectorAll('[data-case]').forEach(el=>el.onclick=()=>{
  set({...initial,lang:state.lang,...presets[el.dataset.case]})
  $('replay').scrollIntoView({block:'start'})
})
$('chart').onclick=e=>{
  const el=e.target.closest('button')
  if(!el)return
  const scope=$('slice').value
  const update=scope==='base'?{...initial,lang:state.lang}:scope==='single'||scope==='double'?{repeat:scope==='double'}:{}
  set({...update,left:el.dataset.policy,right:el.dataset.policy==='guarded'?'current':'guarded'})
  $('replay').scrollIntoView({block:'start'})
}
const checks=[
  'Strict compilation passes. The malformed control triggers TS2322. Normalized programs match.',
  'All 576 paired language traces match.',
  'Two successful replies give Every reply one correct endpoint and zero correct histories. One guard passes both.',
  'Every reply and While open pass 0 and 16 histories respectively.',
  'Same genome passes 24 histories. Same identity passes 32.',
  'Guarding only data permits 24 stale writes and 20 writes after close.',
  'Current ID passes 64 final states and 40 histories.',
  'Two guards and One guard each pass all 64 histories with 48 writes.',
  'Never write misses all 48 required deliveries.',
  'All nine policies match the forecasts for hidden failures, both orders and open screens without repeats.'
]
$('auditTitle').textContent=Object.values(verdicts).filter(Boolean).length+' of 10 frozen checks held'
$('audit').innerHTML=checks.map((s,i)=>'<div class="auditrow"><b>P'+(i+1)+'</b><span>'+s+'</span>'+(verdicts['P'+(i+1)]?'<span class="ok">Held</span>':'<span class="bad">Miss</span>')+'</div>').join('')
$('original').textContent='2478fef4b4ea92b418d5d7744f8cfb5551edb8b87d20210f424c710569b64454'
$('seal').textContent=seal
$('download').onclick=()=>{
  const u=URL.createObjectURL(new Blob([JSON.stringify(window.S01)+'\n'],{type:'application/json'}))
  const a=document.createElement('a');a.download='s01-late-reply.json';a.href=u;a.click()
  setTimeout(()=>URL.revokeObjectURL(u),1000)
}
set(initial)
})()
