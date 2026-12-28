'use strict'
const { arms, families, budgets, cells, fees, free, totals, compare, margin, crossing, accuracy } = conditions
const $ = id => document.getElementById(id)
const all = selector => [...document.querySelectorAll(selector)]
const pct = x => (x*100).toFixed(2) + '%'
const pp = x => (x*100).toFixed(2)
const count = x => x.toLocaleString('en-US')
const near = (a,b) => Math.abs(a-b) < 1e-12
const press = (el,on) => el.setAttribute('aria-pressed', String(on))
function table(head, rows, label) {
  const body = rows.map(([name,...values]) => '<tr><th scope="row">'+name+'</th>'+
    values.map((v,i) => '<td data-label="'+head[i+1]+'">'+v+'</td>').join('')+'</tr>').join('')
  return '<table aria-label="'+label+'"><thead><tr>'+head.map(t=>'<th scope="col">'+t+'</th>').join('')+
    '</tr></thead><tbody>'+body+'</tbody></table>'
}

let mixAxis = false
let predicted = false
function rank(rows) {
  const columns = ['delivery','gap','all','score','ceiling','shortfall']
  const best = columns.map(k => (['gap','shortfall'].includes(k) ? Math.min : Math.max)(...rows.map(r=>r[k])))
  const matrix = rows.map(r => [arms[r.arm],...columns.map((k,i) => {
    const s = ['gap','shortfall'].includes(k) ? pp(r[k])+' pt' : pct(r[k])
    return near(r[k],best[i]) ? '<strong><span class="sr">Leading </span>'+s+'</strong>' : s
  })])
  $('ranks').innerHTML = table(['Interface','Delivery','Delivery gap','All four','Score','Attainable score','Score gap'],matrix,
    (predicted ? 'Predicted' : 'Observed')+' rankings')
}
function drawPlot(lines, at, axis) {
  const plot = $('plot')
  const width = Math.max(254,plot.clientWidth)
  const x = a => 39 + (width-58)*a
  const high = Math.ceil(100*Math.max(0,...lines.flat())+1)
  const low = Math.floor(100*Math.min(0,...lines.flat())-1)
  const y = v => 21 + 160*(high-100*v)/(high-low)
  const roots = lines.map(line => crossing(...line))
  const edges = [0,...roots.filter(Number.isFinite),1].sort((a,b)=>a-b)
  const values = u => lines.map(([a,b])=>a*(1-u)+b*u)
  const desc = r => r === 'all' ? 'tie throughout' : r === null ? 'no tie' : pct(r)
  const summary = 'Ties by '+axis.toLowerCase()+' · Observed '+desc(roots[0])+' · Forecast '+desc(roots[1])
  let ink = ''
  for (const [j, end] of edges.entries()) {
    if (!j) continue
    const start = edges[j-1]
    const [a,b] = values((start+end)/2)
    if (a*b < 0) ink+='<rect x="'+x(start)+'" width="'+(x(end)-x(start))+'" y="10" height="182" fill="url(#hatch)"/>'
  }
  const ticks = [high,0,low]
  for (const v of ticks) {
    const Y = y(v/100)
    ink+='<path d="M'+x(0)+' '+Y+'H'+x(1)+'" stroke="'+(v ? 'var(--line)' : 'currentColor')+'"/>'
    if (!v || Math.abs(Y-y(0))>15) ink+='<text x="31" y="'+(Y+4)+'" text-anchor="end">'+(v>0?'+':'')+v+'</text>'
  }
  for (const u of [0,.25,.5,.75,1]) {
    ink+='<text x="'+x(u)+'" y="211" text-anchor="middle">'+u*100+'%</text>'
  }
  ink+='<path stroke="currentColor" stroke-dasharray="2 3" d="M'+x(at)+' 7V194"/>'
  lines.forEach(([a,b],j) => {
    const color = j ? 'var(--red)' : 'var(--green)'
    ink+='<path fill="none" stroke="'+color+'" stroke-width="2.5" stroke-dasharray="'+(j?'6 4':'none')+'" d="M'+x(0)+' '+y(a)+'L'+x(1)+' '+y(b)+'"/>'
    ink+='<circle cx="'+x(at)+'" cy="'+y(values(at)[j])+'" r="4.8" fill="'+color+'" stroke="var(--paper)" stroke-width="1.5"/>'
  })
  plot.innerHTML='<svg width="100%" height="224" role="img" aria-label="Preview minus Recovery in percentage points. '+summary+'">'+
    '<defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M1 0V6" stroke="#c29336" stroke-width="1.6"/></pattern></defs>'+ink+'</svg>'
  $('crossings').textContent=summary+'.'
}
function choice() {
  const [w,r,t] = ['weight','reprints','retouch'].map(id=>{
    const el=$(id), v=Number(el.value)/Number(el.max)
    $(id+'Value').textContent=pct(v)
    el.setAttribute('aria-valuetext',pct(v))
    return v
  })
  $('retouch').disabled=r===1
  $('mix').textContent='Reprint '+pct(r)+' · Retouch '+pct((1-r)*t)+' · Recut '+pct((1-r)*(1-t))
  const diff = (u,forecast) => mixAxis ? margin(u,t,w,forecast) : margin(r,t,u,forecast)
  const lines = [false,true].map(f=>[diff(0,f),diff(1,f)])
  const axis=mixAxis?'Reprint share':'All-press weight'
  drawPlot(lines,mixAxis?r:w,axis)
  function leader(d) {
    if (near(d,0)) return 'Tie'
    const v = Math.abs(d)
    return (d>0?'Preview':'Recovery')+' by '+(v<.00005?'&lt;0.01':pp(v))+' points'
  }
  $('result').innerHTML='<b>Observed</b> '+leader(margin(r,t,w))+'<br><b>Forecast</b> '+leader(margin(r,t,w,true))
  rank(compare(r,t,w,predicted))
  press($('scoreAxis'),!mixAxis)
  press($('mixAxis'),mixAxis)
  press($('observed'),!predicted)
  press($('predicted'),predicted)
}
for (const id of ['weight','reprints','retouch']) $(id).oninput=choice
for (const id of ['scoreAxis','mixAxis','observed','predicted']) $(id).onclick=()=>{
  if(id.endsWith('Axis')) mixAxis=id==='mixAxis'
  else predicted=id==='predicted'
  choice()
}
for (const id of ['reset','disagree','only']) $(id).onclick=()=>{
  mixAxis=id==='only'
  predicted=false
  $('weight').value=id==='disagree'?100:0
  $('reprints').value=mixAxis?300:100
  $('retouch').value=50
  choice()
}
new ResizeObserver(()=>{if(!$('choice').hidden)choice()}).observe($('plot'))

function price(mode) {
  const equal=mode==='equal'
  const rows=equal?free:totals.map((row,i)=>i===2?fees[mode]:row)
  const labels=['Free Preview preserves every original route. It delivers 323 more outcomes than Recovery.',
    'Even perfect route selection would leave Preview 305 deliveries behind Recovery.',
    'Preview’s gap falls to 1.36 points. Its delivery falls to 47.86%.']
  $('contract').textContent=equal?'Original now matches Preview. Recovery delivers the most, combining the same counts with archive repair.':labels[mode]
  $('lost').textContent=equal?'Changed control. The editor uses the same free counts in every design. Default keeps its badge.':mode===0?
    'Original terms. The deadline covers the revision, repairs and verification.':
    'Ineligible under the original rule. '+fees[mode].changed+' of 1,728 choices change. The fee removes '+count(fees[mode].lost)+' previously successful cases across 20,736 route and press combinations.'
  press($('equal'),equal)
  all('[data-fee]').forEach(el=>press(el,Number(el.dataset.fee)===mode))
  $('opportunity').innerHTML=rows.map(({actual,hi},i)=>'<div class="bar"><div class="line"><b>'+arms[i]+'</b><span>'+pct(actual/6912)+' delivered</span></div>'+
    '<div class="track"><div style="width:'+pct(hi/6912)+'"><div style="width:'+pct(actual/hi)+'"></div></div></div>'+
    '<div class="line small"><span>'+count(actual)+' of '+count(hi)+' attainable</span><span>'+pp((hi-actual)/6912)+' pt gap</span></div></div>').join('')
  $('fees').innerHTML=table(['Preview fee','Choices changed','Attainable','Delivered','Delivery gap','Old successes lost'],
    fees.map(({changed,hi,actual,lost},i)=>[['Free','1 tick','2 ticks'][i],count(changed),pct(hi/6912),pct(actual/6912),pp((hi-actual)/6912)+' pt',count(lost)]),'Preview with compulsory fees')
  if (!equal) $('fees').querySelectorAll('tbody tr')[mode].classList.add('selected')
}
all('[data-fee]').forEach(el=>el.onclick=()=>price(Number(el.dataset.fee)))
$('equal').onclick=()=>price($('equal').getAttribute('aria-pressed')==='true'?0:'equal')

const methods={forecast:'Fitted',carry:'Carry-forward',clipped:'Constrained',actual:'Observed'}
let method='clipped'
let cell=0
function inspect() {
  const c=cells[cell]
  all('[data-cell]').forEach(btn=>press(btn,Number(btn.dataset.cell)===cell))
  $('cellTitle').textContent=families[Math.floor(cell/12)]+' · '+budgets[Math.floor(cell/4)%3]+' ticks · '+arms[cell%4]
  const track=(k,label)=>'<div class="interval"><span>'+label+'</span><i><b style="left:'+pct(c.lo/768)+';width:'+pct((c.hi-c.lo)/768)+'"></b><u style="left:'+pct(c[k]/768)+'"></u></i><span>'+c[k]+'</span></div>'
  $('interval').innerHTML=track('actual','Observed')+track(method,methods[method])
  $('detail').innerHTML='<p>Shaded range of feasible deliveries<br><strong>'+c.lo+' to '+c.hi+' of 768</strong></p><p>'+methods[method]+' error <b>'+pp(Math.abs(c[method]-c.actual)/768)+' points</b></p>'+
    '<p class="small">'+(c.clipped===c.carry?'The calibration estimate of '+c.carry+' falls inside the range.':'Clipping moves the calibration estimate from '+c.carry+' to '+c.clipped+'.')+'</p>'
}
function prediction() {
  all('[data-method]').forEach(el=>press(el,el.dataset.method===method))
  const keys=Object.keys(methods)
  const estimates=keys.map(k=>{
    const a=accuracy(k)
    return [methods[k],'+'+pp(a.gain),'+'+pp(a.margin),k==='actual'?'—':pp(a.mae)]
  })
  $('estimates').innerHTML=table(['Estimate','Gain over Original','Lead over Recovery','Mean absolute error'],estimates,'Preview forecasts in percentage points')
  $('estimates').querySelectorAll('tbody tr')[keys.indexOf(method)].classList.add('selected')
  $('method').textContent={
    forecast:'The fitted model predicts which route the editor will choose. The masks and prices give that route’s delivery rate.',
    carry:'Carry-forward takes the delivery rate from the matching calibration jobs, even when the new workload puts that rate out of reach.',
    clipped:'The constrained estimate moves a calibration rate outside the feasible range to its nearest endpoint. Known masks and prices set those limits.'
  }[method]
  let html='<thead><tr><th scope="col">Job</th>'+arms.map(a=>'<th scope="col">'+a+'</th>').join('')+'</tr></thead><tbody>'
  for (let j=0;j<9;j++) {
    const title=families[Math.floor(j/3)]+' · '+budgets[j%3]
    html+='<tr><th scope="row">'+title+'</th>'
    for(let k=0;k<4;k++) {
      const idx=j*4+k,c=cells[idx],error=Math.abs(c[method]-c.actual)/768
      const clip=c.clipped!==c.carry
      const aria=title+' ticks, '+arms[k]+', '+pp(error)+' points'+(clip?', clipping changes the estimate':'')
      html+='<td><button data-cell="'+idx+'" aria-label="'+aria+'" style="--tone:'+Math.min(.66,Math.sqrt(error)*1.13)+'">'+pp(error)+(clip?'<sup>◆</sup>':'')+'</button></td>'
    }
    html+='</tr>'
  }
  html+='<tr><th scope="row">Mean</th>'+accuracy(method).perArm.map(x=>'<td>'+pp(x)+'</td>').join('')+'</tr></tbody>'
  $('matrix').innerHTML='<table aria-label="Error by family, deadline in ticks and interface">'+html+'</table>'
  all('[data-cell]').forEach(el=>el.onclick=()=>{cell=Number(el.dataset.cell);inspect()})
  inspect()
}
all('[data-method]').forEach(el=>el.onclick=()=>{method=el.dataset.method;prediction()})

function navigate() {
  const target=location.hash.slice(1)
  const view=['choice','price','prediction'].includes(target)?target:'choice'
  all('main section').forEach(el=>el.hidden=el.id!==view)
  all('nav a').forEach(el=>{
    if(el.hash==='#'+view) el.setAttribute('aria-current','page')
    else el.removeAttribute('aria-current')
  })
  if(view==='choice')choice()
  window.scrollTo(0,0)
}
all('nav a').forEach(el=>el.onclick=e=>{
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  if (location.hash!==el.hash) history.pushState(null,'',el.hash)
  navigate()
})
window.addEventListener('hashchange',navigate)
price(1)
prediction()
navigate()
