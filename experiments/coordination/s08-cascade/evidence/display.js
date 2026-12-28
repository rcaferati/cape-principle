(() => {
'use strict'
const {rows, contrasts, forecasts, traces, seal} = window.S08
const $ = id => document.getElementById(id)
const put = (id,text) => { $(id).textContent = text }
const fmt = n => n.toLocaleString('en-US')
const on = (id,action) => { $(id).onclick = action }
const entries = new Map()
rows.forEach((row,i) => {
  const {b,d,reply,policy,cut,second} = row
  entries.set([b,d,reply,policy,cut,second].join(), {row,trace:traces[i],line:i+1})
})
const shape = ['Screen','Cache','Storage','View','Detail']
const labels = ['Relay all','Screen check','Storage check','First child','Deny both']
const notes = [
  'Every listener copies the revision it receives, even if the user has moved on.',
  'The screen compares the reply to the active genome before any listener can receive it.',
  'Only the listeners that persist the selection check freshness. Earlier writes stand.',
  'The first child of every parent checks freshness. Its siblings accept either reply.',
  'The screen refuses both replies. Any required update will be lost.'
]
const css = name => 'var(--'+name+')'
const muted = '#b3a292'
let b=3, d=4, reply=1, policy=0, cut=0, second=0, kind='series'
let sample, history, size, tick=0, timer
const pick = (r=reply,p=policy,x=cut,y=second) => entries.get([b,d,r,p,x,y].join())
const pairOK = () => b>=2 && d>=2
function active(selector,attr,value) {
  document.querySelectorAll(selector).forEach(el => el.setAttribute('aria-pressed',el.dataset[attr]===String(value)))
}
const parent = id => Math.floor((id-1)/b)
function links() {
  const menu = $('cut')
  const options = [new Option('All connected','0,0'),new Option('Disconnect all','-1,0')]
  for (let i=1; i<size; i++) options.push(new Option('Cut '+parent(i)+' → '+i,i+',0'))
  if (pairOK()) options.push(new Option('Cut serial pair','1,'+(b+1)),new Option('Cut parallel pair','1,2'))
  menu.replaceChildren(...options)
}

function select(changeShape=false) {
  stop()
  if (changeShape) {
    size = pick(2,0,0,0).row.writes
    links()
  }
  sample = pick()
  history = sample.trace.split(' ').map(record => record.split(',').map(Number))
  tick = history.length
  $('tick').max = tick
  for (const [id,v] of Object.entries({b,d,policy,cut:[cut,second].join()})) $(id).value = v
  active('[data-reply]','reply',reply)
  document.body.classList.toggle('valid',reply===2)
  put('treeMeta',size+(size===1?' record':' records')+' · '+(reply===1?'A1 → active B':'B1 → active B'))
  put('headline',reply===1?'Forbidden writes':'Required updates made')
  put('reading',policy===2 && d<2?'There are no storage listeners at this depth. The check never runs.':notes[policy])
  update()
  compareCut()
  compareRules()
  interaction()
}

// The only state transitions shown here come from recorded traces.
// Coordinates reflect the installed tree even when its links are disabled.
function draw() {
  const tree=$('tree'), width=tree.clientWidth, height=tree.clientHeight
  if (!width) return
  const compact=width<460, left=compact?56:86, right=compact?25:45
  const top=compact?30:31, bottom=compact?25:26
  const spread=width-left-right, dy=(height-top-bottom)/Math.max(1,d)
  const seen = new Map(history.slice(0,tick).map(e => [e[0],e[3]]))
  const cursor=history[tick-1]?.[0]
  const ancestors=new Set()
  for (let i=cursor; i>=0; i=parent(i)) ancestors.add(i)
  const timeline=new Map(history.map(([id],i)=>[id,i+1]))
  const points=[], guides=[], edges=[], marks=[]
  for (let level=0; level<=d; level++) {
    const slots=b**level, pitch=spread/slots
    const y=d===0 ? height/2 : top + level*dy
    const amount=Array.from({length:slots},(_,j)=>seen.get(points.length+j)).filter(Boolean).length
    if (compact) {
      guides.push(`<text x="0" y="${y+4}">${shape[level]}</text><text text-anchor="end" x="${width-1}" y="${y+4}">${amount}</text>`)
    } else {
      guides.push(`<path stroke="${css('pale')}" d="M0 ${y+11}h65M${width-33} ${y+11}h33"/><text y="${y+3}" x="0">${shape[level]}</text><text class="n" y="${y+4}" x="${width-1}" text-anchor="end">${amount}</text>`)
    }
    for (let j=0; j<slots; j++) {
      const id=points.length, x=left+(j+.5)*pitch
      const value=seen.get(id), filled=!!value, reached=value!==undefined
      const color=value===1?css('rust'):value===2?css('sea'):value===0?css('ink'):muted
      const radius=Math.min(9-level*1.24,pitch*.36)
      const r=+radius.toFixed(2)
      if (level) {
        const a=points[parent(id)], mid=(a.y+y)/2
        const snipped=cut===-1 || id===cut || id===second
        const ink=snipped?css('hair'):reached?color:'#d9ccbd'
        const highlight=tick<history.length && ancestors.has(id)
        edges.push(`<path d="M${a.x} ${a.y} C${a.x} ${mid},${x} ${mid},${x} ${y}" stroke="${highlight?css('ink'):ink}" stroke-width="${highlight?2.4:reached?Math.max(.95,2.45-.34*level):.85}" stroke-opacity="${reached?.85:.75}" ${snipped?'stroke-dasharray="3 4"':''}/>`)
        if (snipped && (cut!==-1 || level===1)) {
          const m=(x+a.x)/2
          marks.push(`<g transform="translate(${m} ${mid})"><circle r="7" fill="${css('paper')}"/><path d="M-4 -4L4 4M4 -4L-4 4" stroke="${css('ink')}" stroke-width="1.7"/></g>`)
        }
      }
      const fill=filled?color:css('paper')
      const symbol=value===0 || value===2 ?
        `<rect x="${-r*.82}" y="${-r*.82}" width="${r*1.64}" height="${r*1.64}" transform="rotate(${value===0?45:0})"/>`:
        `<circle r="${r}"/>`
      const ring=cursor===id && (tick<history.length||history.length===1) ?
        `<circle r="${r+4}" fill="none" stroke="${css('ink')}" stroke-width="1.4"/>`:''
      const title=shape[level]+' #'+id+(id?' from #'+parent(id):'')+' · '+(reached?['Refused','A1 written','B1 written'][value]:'Untouched')
      const hit=timeline.has(id)?`<circle r="${Math.min(pitch/2,14)}" fill="transparent" stroke="none" data-jump="${timeline.get(id)}"/>`:''
      marks.push(`<g data-id="${id}" transform="translate(${x} ${y})" fill="${fill}" stroke="${color}" stroke-width="${Math.min(1.4,r*.45)}"><title>${title}</title>${symbol}${ring}${hit}</g>`)
      points.push({x,y})
    }
  }
  tree.setAttribute('viewBox',`0 0 ${width} ${height}`)
  tree.setAttribute('aria-label',`${tick} deliveries to ${size} installed records. ${[...seen.values()].filter(Boolean).length} writes. Each level shows the number written.`)
  tree.innerHTML=guides.join('')+'<g fill="none">'+edges.join('')+'</g>'+marks.join('')
}

function update() {
  const recorded=sample.row, end=tick===history.length
  const visible=history.slice(0,tick), written=visible.filter(e=>e[3])
  const last=visible.at(-1), bad=recorded.firstTick>0 && recorded.firstTick<=tick
  const depth=Math.max(-1,...written.map(e=>e[2]))
  $('tick').value=tick
  $('before').disabled=tick===0
  $('after').disabled=$('end').disabled=end
  $('first').disabled=recorded.firstId===-1
  put('position',tick+' / '+history.length)
  put('count',written.length)
  put('balance',reply===1 ? (bad?'1 direct + '+(written.length-1)+' downstream':'No stale writes') :
    end ? recorded.missed+' missed out of '+size : (size-written.length)+' still required')
  const stats=[
    ['Deliveries',tick],['Refused',tick-written.length],
    [reply===1?'Stale saved copies':'Copies saved',written.filter(e=>e[2]===2).length],
    ['Deepest write',depth<0?'None':depth],
    reply===1?['Work after violation',bad?tick-recorded.firstTick:'—']:['Required at end',size]
  ]
  $('measurements').innerHTML=stats.map(([label,val])=>'<div><dt>'+label+'</dt><dd>'+val+'</dd></div>').join('')
  let text='Before delivery · Every record holds B0.'
  if (last) {
    const [id,from,level,value]=last
    const path=[]
    for (let i=from;i>=0;i=parent(i)) path.unshift('#'+i)
    const source=path.length?path.join(' → '):'Reply'
    const action=value===0?'refused, kept B0':value===1?'wrote stale A1':'wrote valid B1'
    text=`Tick ${tick} · ${source} → ${shape[level]} #${id} · ${action}`
    if (recorded.firstTick===tick) text+=' · First violation'
    else if (end) text+=' · Queue empty'
  }
  put('event',text)
  $('cutHere').disabled=!last || last[0]===0
  if (!timer) {
    put('play',end?'Replay':'Play')
    put('announce',text+'. '+written.length+' writes.')
  }
  draw()
}

function compareCut() {
  const [x,y]=cut?[cut,second]:[1,0]
  const off=d===0
  const a=off?null:pick(1,policy,x,y).row, v=off?null:pick(2,policy,x,y).row
  $('branch').disabled=off || (cut===1 && second===0)
  $('restore').disabled=cut===0
  const what=x===-1?'All links removed':y?'Both selected links cut':'Cut '+parent(x)+' → '+x
  put('cutStory',off?'The screen is the only record. Increase depth to connect listeners.':
    (cut?'Selected':'Preview')+' · '+what+'. Compared with the intact tree, the stale run has '+a.removed+
    (a.removed===1?' fewer delivery.':' fewer deliveries.')+' The valid run misses '+v.addedMisses+
    (v.addedMisses===1?' additional update.':' additional updates.'))
  put('saved',off?'—':a.prevented)
  put('lost',off?'—':v.addedMisses)
}

function compareRules() {
  put('scope',size+' installed · all links intact')
  const bar=n=>`<span class="bar"><span class="track"><b style="width:${100*n/size}%"></b></span>${n}</span>`
  $('policyRows').innerHTML=labels.map((name,p)=>{
    const stale=pick(1,p,0,0).row, valid=pick(2,p,0,0).row
    return `<button data-rule="${p}" class="columns" aria-pressed="${p===policy}" aria-label="${name}, ${stale.forbidden} stale writes, ${valid.writes} required updates made"><span>${name}</span>${bar(stale.forbidden)}${bar(valid.writes)}</button>`
  }).join('')
  const a=pick(1,policy,0,0).row, v=pick(2,policy,0,0).row
  put('policyNote',labels[policy]+' · '+a.forbidden+' stale writes, '+v.missed+' missed updates with all links intact.')
  let never=0, blocked=0
  for (let id=1; id<size; id++) {
    const x=pick(1,policy,id,0).row
    if (x.prevented===0 && pick(2,policy,id,0).row.addedMisses>0) {
      if (x.removed===0) never++
      else blocked++
    }
  }
  const total=never+blocked
  put('routes',d===0?'With no listeners, the screen is the entire system.':
    total===0?(policy===4?'Both replies stop at the screen. No cut can restore the missing updates.':
      'Every single cut prevents at least one stale write and loses at least one valid update.'):
    `Each of ${total} cuts among the ${size-1} tested cost valid updates without preventing a stale write. `+
    (blocked===0?'The late reply never reached those links in the intact tree.':
      never===0?'In every such case the listener already refused the late reply.':
      `In the intact tree, the late reply never reached ${never} of those links. At the other ${blocked}, a listener already refused it.`))
}

function interaction() {
  active('[data-kind]','kind',kind)
  const data=contrasts.find(r=>r.b===b && r.d===d && r.reply===reply && r.policy===policy && r.kind===kind)
  put('pairScope',labels[policy]+' · '+(reply===1?'Stale A1':'Valid B1')+' · '+b+' × depth '+d)
  for(const attr of ['links','arms']) $(attr).replaceChildren()
  if (!data) {
    put('relation','The paired comparisons require at least two children and two levels. Try either example below.')
    put('delta','—')
    put('calculation','No recorded pair')
    put('meaning','')
    return
  }
  const series=kind==='series', dest=series?b+1:2
  const pts=series?[[39,50],[141,50],[247,50]]:[[68,50],[220,21],[220,79]]
  const line=(a,z,t,x,y)=>`<path stroke="var(--rust)" stroke-width="1.6" d="M${a.join(' ')} L${z.join(' ')}"/><text x="${x}" y="${y}">${t}</text>`
  $('links').innerHTML='<g text-anchor="middle">'+
    line(pts[0],pts[1],'A',series?90:144,series?37:24)+
    line(pts[series?1:0],pts[2],'B',series?194:144,series?37:84)+
    pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="16" fill="var(--paper)" stroke="var(--ink)"/><text x="${x}" y="${y+5}">${[0,1,dest][i]}</text>`).join('')+'</g>'
  put('relation',series?'A carries the reply from 0 to 1. B can reach '+dest+' only after A fires.':'A and B leave the screen on separate branches. Neither link needs the other.')
  const [neither,first,other,both,delta]=reply===1?data.forbidden:data.missed
  const conditions=[['Neither',1,dest,neither],['A only',dest,0,first],['B only',1,0,other],['Both',0,0,both]]
  $('arms').innerHTML=conditions.map(([name,x,y,value])=>
    `<button data-cuts="${x},${y}" aria-pressed="${cut===x&&second===y}"><span>${name} ↗</span><b>${value} ${reply===1?'stale':'missed'}</b></button>`).join('')
  put('delta',delta>0?'+'+delta:String(delta).replace('-','−'))
  put('calculation',`${both} − ${first} − ${other} + ${neither}`)
  put('meaning',delta===0?'The first link changes this measure by the same amount with or without the second.':
    delta>0?delta+' stale writes require both links. This is a dependency along one route.':
    -delta+' valid updates need both links. Restoring either one alone leaves those records waiting.')
}

function stop() {
  clearInterval(timer)
  timer=null
  put('play',tick===history?.length?'Replay':'Play')
}
function seek(n) {
  stop()
  tick=Math.min(history.length,Math.max(0,n))
  update()
}
on('play',()=>{
  if (timer) {stop(); update(); return}
  if (tick===history.length) tick=0
  put('play','Pause')
  timer=setInterval(()=>{
    tick++
    if (tick>=history.length) stop()
    update()
  },Math.max(70,Math.min(550,8300/history.length)))
  update()
})
on('before',()=>seek(tick-1))
on('tree',event=>{
  const jump=event.target.dataset.jump
  if (jump) seek(Number(jump))
})
on('cutHere',()=>chooseCuts(history[tick-1][0]+',0'))
on('after',()=>seek(tick+1))
on('first',()=>seek(sample.row.firstTick))
on('end',()=>seek(history.length))
$('tick').oninput=e=>seek(Number(e.target.value))
$('b').onchange=$('d').onchange=()=>{
  b=Number($('b').value)
  d=Number($('d').value)
  cut=second=0
  select(true)
}
$('policy').onchange=e=>{policy=Number(e.target.value);select()}
function chooseCuts(key) {
  const parts=key.split(',').map(Number)
  cut=parts[0]
  second=parts[1]
  if (second) kind=second===2?'parallel':'series'
  select()
}
$('cut').onchange=e=>chooseCuts(e.target.value)
on('branch',()=>chooseCuts('1,0'))
on('restore',()=>chooseCuts('0,0'))
for (const el of document.querySelectorAll('[data-reply]')) el.onclick=()=>{reply=Number(el.dataset.reply);select()}
for (const el of document.querySelectorAll('[data-kind]')) el.onclick=()=>{kind=el.dataset.kind;interaction()}
on('arms',e=>{
  const button=e.target.closest('button')
  if (!button) return
  chooseCuts(button.dataset.cuts)
  $('replay').scrollIntoView()
  $('cut').focus({preventScroll:true})
})
on('policyRows',e=>{
  const button=e.target.closest('button')
  if (!button) return
  policy=Number(button.dataset.rule)
  cut=second=0
  select()
  $('policyRows').children[policy].focus({preventScroll:true})
})
function example(r) {
  reply=r
  b=3
  d=4
  policy=cut=second=0
  kind='series'
  select(true)
}
on('seriesExample',()=>example(1))
on('costExample',()=>example(2))
on('export',()=>{
  const payload={seal,...sample,fields:['id','parent','depth','after'],states:['B0','A1','B1']}
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'}))
  link.download='s08-line-'+sample.line+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),2000)
})
const total=rows.reduce((n,r)=>n+r.deliveries,0)
put('evidenceText',`JavaScript, strict TypeScript and native Koka agreed on all ${fmt(total)} deliveries across ${fmt(rows.length)} histories per language. The comparison includes ${fmt(rows.filter(r=>r.cut>0 && !r.second).length)} single cuts and ${contrasts.length} four-way comparisons.`)
put('tally',forecasts.filter(f=>f.actual===f.expected).length+' of '+forecasts.length+' frozen predictions matched')
$('forecasts').innerHTML=forecasts.map(f=>`<tr><td>${f.claim}</td><td>${f.expected}</td><td class="${f.actual===f.expected?'':'miss'}">${f.actual}</td></tr>`).join('')
put('seal',seal)
select(true)
new ResizeObserver(draw).observe($('tree'))
})()
