(() => {
'use strict'
const {rows,contrasts,traces,forecasts,seal}=window.S10
const $=id=>document.getElementById(id)
const put=(id,text)=>{ $(id).textContent=text }
const on=(id,handler)=>{ $(id).onclick=handler }
const sign=x=>x>0?'+'+x:x<0?'−'+(-x):'0'
const fmt=n=>n.toLocaleString('en-US')
const cap=s=>s[0].toUpperCase()+s.slice(1)
const scenarios=['Echo','Same value','New value']
const rules=['Always','Value','Revision','Origin','Fuse']
const arms=['Neither','A only','B only','Both']
const notes=[
  'Every accepted notification causes a write and another emission, even when the revision is already installed.',
  'A listener ignores equal values. This also suppresses a deliberate new save of the same filter value.',
  'A listener accepts only a newer revision. The screen already holds the user’s revision when storage responds.',
  'A storage refresh may update the screen but cannot turn into a new user edit. Only a user edit starts a save.',
  'Each emission costs one credit. After the tenth, listeners still process everything waiting but emit nothing.']
const horizons=rows[0].prefixes.map(p=>p.t)
const bank=new Map()
const key=r=>[r.input,r.c,r.f,r.policy,r.mask].join()

// Read the archived transitions. Between scored checkpoints only the prefix of
// the recording up to the slider position contributes to the evidence.
function decode(row,line) {
  let deliveries=0,saves=0,screenWrites=0,firstDuplicate=-1,settledAt=-1
  let cycleStart=-1,cycleEnd=-1,peak=1
  const seen=new Map()
  const initial=['-',0,row.input?2:1,1,row.policy===4?10:-1,0,row.input?'V':'S'].join(',')
  return [initial,...line.split(' ')].map((entry,t)=>{
    const [event,code,screen,store,credits,cooldown,word]=entry.split(',')
    const queue=word==='-'?'':word, pending=queue.length
    peak=Math.max(pending,peak)
    if (event!=='-') deliveries++
    if (code==='1') screenWrites++
    if (code==='2') saves++
    const missed=Number(row.input!==0&&saves===0)
    const duplicates=Math.max(0,saves-Number(row.input!==0))
    if (duplicates && firstDuplicate===-1) firstDuplicate=t
    if (!pending && settledAt===-1) settledAt=t
    const state=[screen,store,credits,cooldown,word].join(',')
    if (pending && cycleEnd===-1) {
      if (seen.has(state)) {
        cycleStart=seen.get(state)
        cycleEnd=t
      } else seen.set(state,t)
    }
    const growth=row.mask===3 && row.f===2 && row.policy===0 && deliveries>0
    const status=settledAt>=0?'settled':cycleEnd>=0?'recurrent':growth?'growing':'unresolved'
    const frame={t,event,write:+code,screen:+screen,store:+store,credits:+credits,cooldown:+cooldown,
      queue,pending,peak,deliveries,saves,screenWrites,firstDuplicate,missed,duplicates,settledAt,cycleStart,cycleEnd,status}
    const check=row.prefixes.find(p=>p.t===t)
    if (check && Object.keys(check).some(k=>check[k]!==frame[k])) throw Error('Recording mismatch at '+key(row)+' tick '+t)
    return frame
  })
}
rows.forEach((row,i)=>bank.set(key(row),{line:i+1,row,trace:traces[i],frames:decode(row,traces[i])}))
const frozen=new Map(contrasts.map(g=>[[g.input,g.c,g.f,g.policy,g.t].join(),g]))
let input=0,c=1,f=1,policy=0,mask=3,t=8,timer=null
let rate=1,moment=8
const pick=(m=mask,p=policy)=>bank.get([input,c,f,p,m].join())
const current=(m=mask,p=policy)=>pick(m,p).frames[t]
const value=rev=>input===2&&rev===2?8:7
const revision=rev=>'Value '+value(rev)+' · r'+rev
const enabled=bit=>Boolean(mask&bit)

function proof(s) {
  if (s.status==='recurrent') return `Ticks ${s.cycleStart} and ${s.cycleEnd} match on both revisions, credits, cooldown and the ordered queue. The same ${s.cycleEnd-s.cycleStart} ticks repeat indefinitely.`
  if (s.status==='growing') return `Each delivery consumes one notification and adds two. After ${s.deliveries} deliveries, ${s.pending} are waiting. Service continues, so the queue grows without bound.`
  if (s.status==='settled') return 'The queue emptied at tick '+s.settledAt+'. No further input can restart it.'+
    (s.missed?' The requested revision was never saved.':s.duplicates?' Duplicate saves have already occurred.':' The save contract is satisfied.')
  if (t===0) return 'One input is waiting. The scheduler has yet to deliver it.'
  if (policy===4) return 'The queue is still active. No complete state has repeated. The finite credit budget separately guarantees that the queue will drain.'
  return 'The queue is active. The observed prefix has yet to establish a repeated state, a growth proof or an empty queue.'
}

function message(s) {
  if (t===0) return ['Revision 1 has already been saved. One storage notification is waiting.',
    'The user submits value 7 again under revision 2. One save is required.',
    'The user changes the filter to 8 under revision 2. One save is required.'][input]
  if (s.event==='-') return s.pending?'Cooldown · No notification delivered.':'Idle · The queue is empty.'
  const a=s.event==='S'
  const name=a?'A · Refresh':'B · Save'
  if (!s.write) return name+(!enabled(a?1:2)?' disabled · Notification discarded.':
    policy===1?' skipped · Same value.':' skipped · Revision already installed.')
  const action=a?'Screen refreshed':(input&&s.saves===1?'Required save':'Duplicate save')
  const added=s.pending-pick().frames[t-1].pending+1
  return name+' · '+action+' · '+(added?added+' × '+(a?'V':'S')+' queued.':'No notification emitted.')
}
function update() {
  const s=current()
  put('line','Trace '+pick().line+' / '+rows.length)
  $('time').value=t
  put('position','Tick '+t+' / 64')
  put('play',timer?'Pause':t===64?'Replay':'Play')
  $('prev').disabled=!t
  $('next').disabled=$('last').disabled=t===64
  $('first').disabled=pick().frames[64].firstDuplicate===-1
  $('loop').className='loop'+(enabled(1)?'':' off-a')+(enabled(2)?'':' off-b')+
    (s.event==='S'&&enabled(1)?' run-a':s.event==='V'&&enabled(2)?' run-b':'')
  $('refresh').setAttribute('aria-pressed',enabled(1))
  $('save').setAttribute('aria-pressed',enabled(2))
  put('store',revision(s.store))
  put('screen',revision(s.screen))
  for (const k of ['duplicates','pending','deliveries','screenWrites','saves','missed','status']) put(k,s[k])
  $('status').dataset.state=s.status
  put('credits',s.credits===-1?'No limit':s.credits+' / 10')
  put('proofTick','Evidence through tick '+t)
  put('proof',proof(s))
  put('cooldown',s.pending?s.cooldown?'Cooldown · '+s.cooldown:'Ready next tick':'Drained')
  $('queue').innerHTML=s.pending?[...s.queue].map(x=>'<b class="'+x.toLowerCase()+'">'+x+'</b>').join(''):'Empty'
  put('event',message(s))
  put('note',notes[policy])
  if (!timer) put('announce','Tick '+t+'. '+message(s)+' '+s.pending+' waiting, '+s.duplicates+' duplicates. '+s.status)
  interaction()
  ruleTable()
}

function interaction() {
  const metric=$('metric').value
  const names=['duplicate saves','missing saves','deliveries','notifications waiting']
  const counts=arms.map((_,m)=>current(m)[metric])
  const delta=counts[3]-counts[1]-counts[2]+counts[0]
  const sealed=frozen.get([input,c,f,policy,t].join())
  if (sealed && sealed[metric].join()!==[...counts,delta].join()) throw Error('Contrast mismatch')
  put('caseName',scenarios[input]+' · '+rules[policy]+' · '+f+'× emission · '+(c===1?'every tick':'every 3 ticks')+' · t = '+t)
  const symbols=['','−','−','+']
  $('terms').innerHTML=[3,1,2,0].map((m,i)=>
    `<button data-arm="${m}" aria-pressed="${m===mask}" aria-label="Inspect ${arms[m]}, ${counts[m]} ${names[$('metric').selectedIndex]}"><i>${symbols[i]}</i><span class="small">${arms[m]}</span><strong>${counts[m]}</strong></button>`).join('')
  put('delta',sign(delta))
  const measure=names[$('metric').selectedIndex]
  let text=delta===0?'The four counts are additive for '+measure+'.':cap(measure)+' differ from the additive expectation by '+sign(delta)+'.'
  if (metric==='duplicates' && delta>0) text='Neither listener duplicates a save on its own. The pair has saved the same revision '+delta+' extra '+(delta===1?'time.':'times.')
  if (metric==='missed' && counts[3]) text+=' Both listeners together have yet to deliver the required save.'
  if (metric==='deliveries' || metric==='pending') text+=' This counts work. Check the save outcomes separately.'
  put('interpret',text)
  for (const btn of $('horizons').children) btn.setAttribute('aria-pressed',Number(btn.dataset.t)===t)
}

function ruleTable() {
  put('ruleScope',scenarios[input]+' · Both listeners · '+f+(f===1?' copy':' copies')+' per emission · Tick '+t+
    '. A new revision requires one save. An echo requires none. Select a row to replay it.')
  $('rules').innerHTML=rules.map((name,p)=>{
    const s=current(3,p)
    return `<button class="rule" data-policy="${p}" aria-pressed="${policy===p && mask===3}"><span>${name}</span><span>${s.saves}</span><span>${s.duplicates}</span><span>${s.missed}</span><span>${s.pending}</span></button>`
  }).join('')
}

// Same echo and double emission on both curves. Only the credit rule differs.
function pair() {
  return [0,4].map(p=>bank.get([0,rate,2,p,3].join()).frames)
}
function comparison() {
  const [always,fuse]=pair(), a=always[moment], b=fuse[moment]
  const split=fuse.findIndex((s,t)=>s.queue!==always[t].queue)
  const drain=fuse.at(-1).settledAt
  $('compareTime').value=moment
  put('compareLabel','Tick '+moment+' / 64')
  for (const el of document.querySelectorAll('[data-rate]')) el.setAttribute('aria-pressed',Number(el.dataset.rate)===rate)
  put('compareText',moment<split?
    'At tick '+moment+', the two runs have identical writes and queues. The fuse has '+b.credits+' credits left. The queues first differ at tick '+split+'.':
    moment<drain?'The fuse has stopped emitting. Its remaining notifications still trigger writes until tick '+drain+'. Always adds one net notification per delivery.':
    'The fuse drained at tick '+drain+'. Always continues to add one notification per delivery and has '+a.pending+' waiting now.')
  $('paired').innerHTML=[a,b].map((s,i)=>`<div><b class="${i?'fused':'always'}">${s.pending}</b><span>${i?'Fuse':'Always'} · waiting<small>${s.duplicates} duplicate saves · ${s.deliveries} delivered</small></span></div>`).join('')
  const svg=$('plot'), w=svg.clientWidth, h=svg.clientHeight
  if (!w) return
  const high=always.at(-1).pending, max=high>30?70:25
  const x=n=>32+n*(w-45)/64, y=n=>h-30-(h-53)*n/max
  const line=(a,b,c,d,stroke='var(--hair)')=>`<path d="M${a} ${b} L${c} ${d}" fill="none" stroke="${stroke}"/>`
  const text=(a,b,content,anchor='middle')=>`<text x="${a}" y="${b}" text-anchor="${anchor}">${content}</text>`
  const curve=(frames,color,dash)=>`<path fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-dasharray="${dash}" d="M${x(0)} ${y(1)}${frames.slice(1).map(s=>'H'+x(s.t)+'V'+y(s.pending)).join('')}"/>`
  const grid=(max===70?[0,10,20,30,40,50,60,70]:[0,5,10,15,20,25]).map(n=>
    line(x(0),y(n),x(64),y(n))+text(x(0)-10,y(n)+4,n,'end')).join('')
  const labels=(w<520?[0,16,32,48,64]:[0,8,16,24,32,40,48,56,64]).map(n=>text(x(n),h-8,n)).join('')
  const marker=(s,r,color)=>`<circle cx="${x(moment)}" cy="${y(s.pending)}" r="${r}" fill="${color}" stroke="var(--paper)" stroke-width="1.4"/>`
  svg.setAttribute('viewBox','0 0 '+w+' '+h)
  svg.setAttribute('aria-label','At tick '+moment+', Always has '+a.pending+' waiting. Fuse has '+b.pending+'. The queues diverge at tick '+split+' and Fuse drains at '+drain+'.')
  svg.innerHTML=grid+labels+curve(always,'var(--rust)','none')+curve(fuse,'var(--sea)','5 4')+
    line(x(moment),y(0),x(moment),14,'var(--ink)')+marker(a,7,'var(--rust)')+marker(b,4,'var(--sea)')
}

function stop() {
  clearInterval(timer)
  timer=null
}
function refresh() {
  stop()
  for (const [id,val] of Object.entries({input,c,f,policy,mask})) $(id).value=val
  update()
}
function example(scene,rule,copies,go=false) {
  input=scene
  policy=rule
  f=copies
  c=1
  mask=3
  t=8
  $('metric').value='duplicates'
  refresh()
  if (go) $('replay').scrollIntoView()
}
function seek(n) {
  t=Math.max(0,Math.min(64,n))
  stop()
  update()
}
for (const id of ['input','c','f','policy','mask']) $(id).onchange=()=>{
  ;[input,c,f,policy,mask]=['input','c','f','policy','mask'].map(id=>Number($(id).value))
  refresh()
}
on('play',()=>{
  if (timer) { seek(t); return }
  if (t===64) t=0
  timer=setInterval(()=>{
    t++
    if (t===64) stop()
    update()
  },390)
  update()
})
on('prev',()=>seek(t-1))
on('next',()=>seek(t+1))
on('last',()=>seek(64))
on('first',()=>seek(pick().frames[64].firstDuplicate))
$('time').oninput=e=>seek(Number(e.target.value))
on('refresh',()=>{mask^=1;refresh()})
on('save',()=>{mask^=2;refresh()})
on('original',()=>example(0,0,1,true))
on('growth',()=>example(0,0,2,true))
on('finite',()=>example(0,4,2,true))
on('resave',()=>example(1,1,2,true))
on('fresh',()=>example(1,1,2))
on('changed',()=>example(2,1,2))
on('terms',event=>{
  const button=event.target.closest('[data-arm]')
  if (!button) return
  mask=Number(button.dataset.arm)
  refresh()
  $('replay').scrollIntoView()
  $('mask').focus({preventScroll:true})
})
on('rules',event=>{
  const button=event.target.closest('[data-policy]')
  if (!button) return
  policy=Number(button.dataset.policy)
  mask=3
  refresh()
  $('replay').scrollIntoView()
  $('policy').focus({preventScroll:true})
})
$('metric').onchange=interaction
$('horizons').innerHTML=horizons.map(n=>`<button data-t="${n}">Tick ${n}</button>`).join('')
on('horizons',event=>{if (event.target.dataset.t) seek(Number(event.target.dataset.t))})
$('compareTime').oninput=e=>{moment=Number(e.target.value);comparison()}
for (const el of document.querySelectorAll('[data-rate]')) el.onclick=()=>{rate=Number(el.dataset.rate);comparison()}
on('diverge',()=>{
  const [a,b]=pair()
  moment=a.findIndex((s,i)=>s.queue!==b[i].queue)
  comparison()
})
on('empty',()=>{moment=pair()[1].at(-1).settledAt;comparison()})
on('export',()=>{
  const {row,trace,line}=pick()
  const payload={seal,line,row,trace,fields:['delivered','write','screen','store','credits','cooldown','queue']}
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'}))
  link.download='s10-history-'+line+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2000)
})
const count=(label,j=4)=>rows.filter(r=>r.prefixes[j].status===label).length
$('counts').innerHTML=[['settled','drained'],['recurrent','repeated a complete state'],['growing','had provably unbounded queues']].map(([id,label])=>
  `<div><strong>${count(id)}</strong>${label}</div>`).join('')
put('record',`By tick 64 every trial had a classification. At tick 8, ${count('unresolved',1)} cases were still unresolved under the prefix test. JavaScript, strict TypeScript and native Koka agreed across ${rows.length} histories and ${fmt(rows.length*64)} ticks per language.`)
put('tally',forecasts.filter(f=>f.expected===f.actual).length+' of '+forecasts.length+' frozen predictions matched')
$('forecasts').innerHTML=forecasts.map(f=>`<tr><td>${f.claim}</td><td>${f.expected}</td><td class="${f.actual===f.expected?'':'miss'}">${f.actual}</td></tr>`).join('')
put('seal',seal)
const params=new URLSearchParams(location.search)
const initial=rows[Number(params.get('line'))-1]
if (initial) {
  ;({input,c,f,policy,mask}=initial)
  if (params.has('t') && /^\d+$/.test(params.get('t'))) t=Math.min(64,Number(params.get('t')))
}
refresh()
comparison()
new ResizeObserver(comparison).observe($('plot'))
})()
