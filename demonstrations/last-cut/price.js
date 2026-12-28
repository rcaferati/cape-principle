const controls=['roll','second','menu','limit','disclose','pieces','parts','agent','storage','trans','premium','cap']
const selector=id=>$('#'+id)
const num=id=>+selector(id).value
const slider=$('#slider')
const idx=()=>+slider.value
let tab='A'
const tests={A:'Does equal silk mean equal choice?',B:'How late can the client decide?',C:'Can more planning repair a cut?',D:'How much is tomorrow’s choice worth?'}
const options=(id,values,title)=>selector(id).innerHTML=asOptions(values,title)
options('roll',range(9).map(i=>10+i),n=>n+' m')
options('second',[1,2,3,4],n=>n+' m')
options('limit',range(5),n=>n+(n===1?' cut':' cuts'))
options('pieces',range(5),i=>outlines(testStocks[i]))
options('agent',range(4),i=>agents[i])
for(const id of ['storage','trans','premium'])options(id,range(4),n=>n+(n===1?' unit':' units'))
function configure(label,max,value,suffix){
  slider.max=max
  slider.value=Math.min(max,Math.max(0,value))
  $('#sliderLabel').textContent=label
  $('#readout').textContent=idx()+' '+(idx()===1&&suffix!=='m'?suffix.slice(0,-1):suffix)
  $('#minus').disabled=idx()===0
  $('#plus').disabled=idx()===max
  measure('#slider')
}
function note(title,stats,message,info){
  $('#detail').innerHTML=`<div class="eyebrow">${title}</div><dl class="stats">${stats.map(([t,v])=>card(t,v)).join('')}</dl><p class="lede">${message}</p><p>${info}</p>`
}
function displayBars(rows,max){
  return rows.map(([label,v,tail,highlight])=>`<div class="barrow ${highlight?'accent':''}"><div class="between"><strong>${label}</strong><span>${tail}</span></div><div class="track"><i style="width:${100*(v??0)/max}%"></i></div></div>`).join('')
}
function commitment(){
  const L=num('roll'),b=num('second'),cap=num('limit'),N=L-2-b,within=cap>=3
  const group=record.cases.find(c=>c.L===L&&c.b===b)
  const permitted=L===12&&b===2
  $('#menu').options[1].disabled=!permitted
  if(!permitted)$('#menu').value='general'
  const menu=$('#menu').value==='two'?named:goals(N)
  const rows=group.first.map(row=>{
    const keep=row.ends.map(e=>({...e,options:e.menu.filter(j=>menu.includes(j))}))
    return {stock:row.stock,ends:keep,union:row.union.filter(j=>menu.includes(j)),joint:Math.max(...keep.map(e=>e.options.length))}
  })
  configure('First banner starts at',L-2,idx(),'m')
  const x=idx(),r=rows[x],M=menu.length
  const stage=$('#disclose').selectedIndex
  const best=within?[M,r.union.length,r.joint]:[0,0,0]
  const branch=`<div class="between micro"><span>First handoff · ${outlines(r.stock)}</span><span>${r.stock.length} cut${r.stock.length>1?'s':''}</span></div>${strip(r.stock,true)}`
  if(tab==='A') {
    const bars=rows.map((o,i)=>`<button data-pos="${i}" title="Start ${i} m · ${o.joint} of ${M} physically retained" aria-label="Start at ${i} m, ${within?o.joint:0} choices" aria-pressed="${i===x}"><i style="height:${100*o.joint/M}%" class="${within?'':'unfunded'}"></i><span>${i}</span></button>`).join('')
    $('#chart').innerHTML=branch+`<p class="micro">Best shared second delivery · ${M} possible orders</p><div class="histogram">${bars}</div><p class="hint">First banner start in metres. ${within?'Higher bars leave more pairs open.':'Faded bars show what a larger cut allowance would recover.'}</p>`
    const count=within?r.joint:0
    note('First delivery · '+(cap>=r.stock.length?'affordable':'over budget'),[['Silk left',(L-2)+' m'],['Final pairs',count+' / '+M]],within?('Every start supplies 2 m. From this one a single second delivery can preserve '+count+' of the '+M+' requested pairs.'):'Every complete commission uses three cuts. Raising the limit can restore an affordable route only if the pieces still fit.',
    'Each bar uses one common second delivery. Only the client’s final request can change the cuts made after that handoff.')
    $('#lesson').textContent='Across 468 first positions, 143 admitted a second delivery that kept every pair open in the full menu.'
  }else{
    const timings=['Before day one','After day one','After day two']
    $('#chart').innerHTML=branch+displayBars(timings.map((t,i)=>[t,best[i],best[i]+' / '+M,i===stage]),M)
    note('Decision · '+timings[stage], [['Possible',best[stage]+' / '+M],['Coverage',pct(best[stage],M)]],
      !within?'The deadline allows fewer than three cuts. No timing can make up the missing cut.':[
        'The artisan can choose both placements for each requested pair. The first placement above is free to change.',
        'The first placement is fixed. The artisan can take the second banner from a different place for each request.',
        'Both placements must be shared. A single second delivery must preserve every option the artisan promises.'][stage],
      'Day one uses 2 m, day two uses '+b+' m and the final pair uses '+N+' m. The table below lists every distinct stock after the second delivery.')
    $('#lesson').textContent='Being able to make each exhibition with advance notice does not guarantee that the client can still choose between them.'
  }
  const body=r.ends.map(e=>`<tr><th scope="row">${outlines(e.stock)}</th>${menu.map(j=>`<td class="${!e.options.includes(j)?'lost':within?'good':'over'}">${!e.options.includes(j)?'×':within?'✓':'+'}</td>`).join('')}</tr>`).join('')
  $('#caseTable').innerHTML=`<div class="between"><h3>What each handoff keeps</h3><small>✓ Available &nbsp; + Over budget &nbsp; × Impossible</small></div><div class="scroll"><table><thead><tr><th>Silk remaining</th>${menu.map(j=>`<th scope="col">${j} + ${N-j}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`
}
function planning(){
  const rows=record.search.filter(r=>code(r.stock)===code(testStocks[num('pieces')])&&(!num('parts')||r.order.length===num('parts')))
  const who=num('agent'),feasible=rows.filter(r=>r.visits[3][0]!==null).length
  configure('Search allowance',31,idx(),'visits')
  const curves=agents.map((name,i)=>range(32).map(n=>rows.filter(r=>r.visits[i][0]!==null&&r.visits[i][0]<=n).length))
  const speeds=curves.map(c=>c[idx()]),hits=speeds[who]
  // The complete traces distinguish late successes from exclusions, even at a zero allowance.
  const eventual=rows.filter(r=>r.visits[who][0]!==null).length
  const x=n=>32+16*n,y=v=>220-196*v/rows.length
  const order=[...range(4).filter(i=>i!==who),who]
  const lines=order.map(i=>`<path class="c${i} ${i===who?'bold':''}" d="M32 220${curves[i].map((v,n)=>' H'+x(n)+' V'+y(v)).join('')}"/>`).join('')
  $('#chart').innerHTML=`<div class="between micro"><span>Orders filled · ${rows.length} trials</span><span>Physical limit ${feasible}</span></div>
    <svg class="curves" viewBox="0 0 550 253" aria-label="Number of fulfilled orders by search visits. Selected planner solves ${hits} out of ${rows.length}." role="img">
     ${[0,1,2,3].map(n=>Math.round(n*rows.length/3)).map(v=>`<path class="gridline" d="M32 ${y(v)}H528"/><text x="24" y="${y(v)+5}" text-anchor="end">${v}</text>`).join('')}
     ${[0,5,10,15,20,25,31].map(n=>`<text x="${x(n)}" y="244" text-anchor="middle">${n}</text>`).join('')}
     ${lines}<path class="ceiling" d="M32 ${y(feasible)}H528"/><path class="gridline" d="M${x(idx())} 16V220"/>
     <circle cx="${x(idx())}" cy="${y(hits)}" r="5" class="c${who}"/>
    </svg><p class="hint">The dashed ceiling counts orders that fit. Curves may overlap. Each visit checks one plan, including the empty starting plan.</p><div id="legend">${agents.map((a,i)=>`<button class="c${i}" data-agent="${i}" aria-pressed="${i===who}">${a} · ${speeds[i]}</button>`).join('')}</div>`
  note(agents[who]+' · '+outlines(testStocks[num('pieces')]),[['Delivered',hits],['Needs time',eventual-hits],['Rule limit',feasible-eventual],['Impossible',rows.length-feasible]],
    ['Take the smallest fitting piece. A bad first assignment can make the rest impossible.','Take the largest fitting piece. This can consume the only space for a long banner.','Try the smaller piece first. Allow one departure from that preference per path.','Search every distinct assignment, smallest first. Even a complete search cannot join two scraps.'][who],
    'The full replay explains each miss. Needs time means a later visit succeeds. Rule limit means the order fits but this planner never finds a way to fill it. Impossible orders cannot fit the stock.')
  $('#lesson').textContent='With eight continuous metres every planner can deliver all 63 orders in at most five visits. Across the five starting stocks, even exhaustive search tops out at 258 of 315.'
  const witness=rows.find(r=>r.order.join()==='1,1,3,3'&&code(r.stock)==='3+5')||rows.find(r=>r.visits[3][0]!==null&&(r.visits[who][0]===null||r.visits[who][0]>idx()))||rows[0]
  const fits=witness.visits[3][0]!==null
  const status=visit=>!fits?'Impossible':visit===null?'Rule limit':visit<=idx()?'Delivered · '+visit:'Needs '+visit
  $('#caseTable').innerHTML=`<h3>Inspect one order · ${witness.order.join(' + ')} m</h3><p>${fits?'This order fits. Compare the first successful visit with your allowance of '+idx()+'.':'No allocation fits this stock, even with unlimited visits.'}</p><div class="readings">${agents.map((v,i)=>`<span>${v} <b>${status(witness.visits[i][0])}</b></span>`).join('')}</div>`
}
function fees(){
  const [s,t,p,c]=['storage','trans','premium','cap'].map(num)
  const {thresholds:costs}=record.prices.find(r=>r.s===s&&r.t===t&&r.p===p&&r.cap===c)
  configure('Total deadline',24,idx(),'units')
  const now=idx()
  $('#chart').innerHTML=`<div class="between micro"><span>Cost to guarantee both choices</span><span>Limit ${now}</span></div>`+
   displayBars(['Known at the start','Revealed after day one','Revealed after day two'].map((name,i)=>{
     const cost=costs[i]
     return [name,cost,cost===null?'Impossible':cost+' · '+(cost<=now?'fits':'over limit'),i===2]
   }),24)+`<p class="hint">Each cut costs one unit. Storage applies per piece longer than six metres per night. Transport applies to every carried piece each night. Preparing the final pair early incurs one advance fee.</p>`
  const delta=c?costs[2]-costs[1]:null
  note('Twelve metres · Two exhibitions', [['Known',costs[0]],['Open',costs[2]??'∞'],['Extra',delta??'∞']],
    !c?'With the cutter closed on day three, the last pair must already be separate. No budget can leave both choices open.':delta?'Preserving both options adds '+delta+(delta===1?' unit. The artisan':' units. The artisan')+' must carry a long piece across both nights.':'The cheapest shared route costs the same as preparing for a known choice.',
    'Under this deadline, '+(costs[0]>now?'even a known order is over budget.':costs[2]!==null&&costs[2]<=now?'the client can wait until day three.':'the artisan must learn the choice by day two.'))
  $('#caseTable').innerHTML=`<h3>Where the price changes</h3><p>When the cutter is available, the extra price is the greater of zero and twice the difference between storage and transport, less the advance fee. Vary storage below while the other charges stay fixed.</p><div class="choices">${range(4).map(v=>{
    const r=record.prices.find(z=>z.s===v&&z.t===t&&z.p===p&&z.cap===c)
    return `<button data-fee="${v}" aria-pressed="${v===s}">Storage ${v}<span>${c?'Extra '+(r.thresholds[2]-r.thresholds[1]):'Impossible'}</span></button>`
  }).join('')}</div>`
  $('#lesson').textContent='In 46 of 64 settings with the cutter available, letting the client decide later cost nothing extra. In the other 18 it carried a premium.'
}
function render(){
  $('#label').textContent='Experiment '+tab
  $('#question').textContent=tests[tab]
  all('[data-tab]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.tab===tab))
  all('[data-for]').forEach(el=>el.hidden=!el.dataset.for.includes(tab))
  if(tab==='C')planning()
  else if(tab==='D')fees()
  else commitment()
}
function switchTo(key,reset=false) {
  const keep=!reset&&'AB'.includes(tab)&&'AB'.includes(key)
  tab=key
  if(!keep){
    for(const [name,value] of Object.entries({roll:12,second:2,limit:3,menu:tab==='B'?'two':'general',pieces:3,parts:0,agent:3,storage:2,trans:1,premium:1,cap:1})){
      selector(name).value=value
    }
    $('#disclose').selectedIndex=2
    slider.max=31;slider.value=tab==='C'?5:tab==='D'?8:4
  }
  render()
}
const extra=document.createElement('section')
extra.id='caseTable'
$('.lab').appendChild(extra)
for(const id of controls)selector(id).onchange=render
all('[data-tab]').forEach(b=>b.onclick=()=>switchTo(b.dataset.tab))
$('#defaults').onclick=()=>switchTo(tab,true)
slider.oninput=render
$('#minus').onclick=()=>{slider.stepDown();render()}
$('#plus').onclick=()=>{slider.stepUp();render()}
$('.lab').addEventListener('click',e=>{
  const btn=e.target.closest('[data-pos],[data-agent],[data-fee]')
  if(!btn)return
  if(btn.dataset.pos!==undefined)slider.value=btn.dataset.pos
  if(btn.dataset.agent!==undefined)$('#agent').value=btn.dataset.agent
  if(btn.dataset.fee!==undefined)$('#storage').value=btn.dataset.fee
  render()
  const key=Object.keys(btn.dataset)[0]
  $('.lab [data-'+key+'="'+btn.dataset[key]+'"]').focus({preventScroll:true})
})
switchTo(tab,true)
