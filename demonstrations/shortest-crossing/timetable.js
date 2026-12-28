const icons={verified:'✓',unproved:'?',wrong:'×',unfinished:'·'}
const colors=['#b34c29','#83652e','#203b53','#076c69']
const queues=()=>rules.map(mode=>record.queues.find(q=>q.b===b&&q.order===order&&q.rule===mode))
const passenger=()=>id+'-'+brief
const selectedPosition=()=>arranged(record.jobs,order).findIndex(j=>j.id===passenger())
function focusJob(key,mode){
 const changed=key!==passenger()
 const pair=key.split('-')
 id=pair[0];brief=pair[1]
 rule=mode
 if(changed)step=currentJob().first
}
function chooseDifference(){
 const rows=queues().map(q=>ledger(record.jobs,q,budget).rows)
 const changed=rows[3].findIndex((v,i)=>v.verdict!==rows[2][i].verdict)
 const index=changed>=0?changed:Math.max(0,rows[3].findLastIndex(v=>v.verdict==='verified'))
 focusJob(rows[3][index].id,rows[3][index].verdict==='unfinished'?'all':'enough')
}
function paymentOverview(){
 const node=$('curve'),width=Math.max(278,Math.round(node.clientWidth))
 const x=i=>30+(width-48)*i/192,y=s=>193-s*11
 const hlines=[0,4,8,12,16].map(i=>'<line x1="30" x2="'+x(192)+'" y1="'+y(i)+'" y2="'+y(i)+'"/><text x="17" y="'+(y(i)+4)+'">'+i+'</text>').join('')
 const ticks=[0,32,64,96,128,160,192].map(i=>'<text x="'+x(i)+'" y="213">'+i+'</text>').join('')
 const lines=queues().map((q,i)=>{
   const l=ledger(record.jobs,q,budget)
   let v=0,d='M30 193'
   l.rows.forEach((r,j)=>{
     if(r.run.verdict==='verified')d+='H'+x(q.finish[j])+'V'+y(++v)
   })
   return '<path d="'+d+'H'+x(192)+'" fill="none" stroke-width="2.4" stroke="'+colors[i]+'" stroke-dasharray="'+['4 3','1 3','10 3','none'][i]+'"/><circle cx="'+x(budget)+'" cy="'+y(l.count.verified)+'" r="'+(6-i)+'" fill="'+colors[i]+'"/>'
 }).join('')
 node.innerHTML='<svg viewBox="0 0 '+width+' 222" role="img" aria-label="Verified answers by work budget for the four rules. Exact values at the selected budget are given in the shift totals.">'+hlines+ticks+'<path d="M'+x(budget)+' 6V196" stroke="#b53f21" opacity=".65"/>'+lines+'</svg><div class="label">Work units</div>'
 node.onclick=e=>{
  const pos=e.clientX-node.getBoundingClientRect().left
  budget=Math.max(0,Math.min(192,Math.round(192*(pos-30)/(width-48))))
  draw()
 }
 $('curveKey').innerHTML=rules.map((r,i)=>'<span style="--tone:'+colors[i]+'">'+ruleNames[r]+' <b>'+ledger(record.jobs,queues()[i],budget).count.verified+'</b></span>').join('')
}
function draw(){
 showControls()
 $('budget').value=budget;$('work').textContent=units(budget);$('order').value=order
 const shifts=queues().map(q=>ledger(record.jobs,q,budget))
 const ix=selectedPosition(),active=rules.indexOf(rule),chosen=shifts[active].rows[ix]
 const best=Math.max(...shifts.map(s=>s.count.verified))
 const leaders=rules.filter((_,i)=>shifts[i].count.verified===best)
 $('leader').textContent=leaders.length===1?ruleNames[leaders[0]]+' leads with '+best+' verified':leaders.length===4?'All four tie at '+best+' verified':leaders.map(r=>ruleNames[r]).join(' and ')+' tie at '+best+' verified'
 $('context').textContent=order==='forward'&&b===1&&budget===60?'Frozen primary comparison':'Sensitivity · same 16 requests'
 $('grid').innerHTML=shifts.map((s,i)=>{
   const cells=s.rows.map((v,j)=>{
     const [map,t]=v.id.split('-'),name=pad(mapIds.indexOf(map)+1)+' '+t
     const title=ruleNames[rules[i]]+' · '+titleOf(map)+' · '+briefs[t]+' · '+statusNames[v.verdict]+(v.verdict==='unfinished'&&v.spent?' · partial':'')
     return '<button class="cell '+v.verdict+(v.verdict==='unfinished'&&v.spent?' partial':'')+'" data-rule="'+i+'" data-job="'+v.id+'" aria-pressed="'+(ix===j&&i===active)+'" aria-label="'+title+'" title="'+title+'"><small>'+name+'</small><b>'+icons[v.verdict]+'</b></button>'
   }).join('')
   const c=s.count
   return '<section class="strip"><div class="striplabel"><h3>'+ruleNames[rules[i]]+'</h3><p>'+s.spent+' spent · '+s.left+' left</p></div><div class="cells">'+cells+'</div><div class="summary"><strong>'+c.verified+'<small> / 16</small></strong><span>'+c.unproved+' unproved · '+c.wrong+' wrong<br>'+c.unfinished+' unfinished</span></div></section>'
 }).join('')
 all('[data-job]').forEach(t=>t.onclick=()=>{
   const j=t.dataset.rule,key=t.dataset.job
   focusJob(key,rules[+j]);draw()
   document.querySelector('[data-rule="'+j+'"][data-job="'+key+'"]').focus({preventScroll:true})
   if($('story').getBoundingClientRect().bottom>innerHeight)document.querySelector('.ticketdetail').scrollIntoView({block:'center'})
 })
 $('tag').textContent='Queue '+pad(ix+1)+' · Map '+pad(mapIds.indexOf(id)+1)+' '+brief+' · '+ruleNames[rule]
 $('case').textContent=titleOf(id)+' · '+briefs[brief]
 $('prev').disabled=!ix;$('next').disabled=ix===15
 const full=chosen.run.costs[3][b]
 const summary=chosen.verdict==='unfinished'?(chosen.spent?'The budget ran out after '+units(chosen.spent)+' of this '+full+'-unit job. No answer was submitted.':'The allowance ran out before this request began. The full job would cost '+units(full)+'.'):statusNames[chosen.verdict]+'. '+diagnosis(currentMap(),currentMap().steps[chosen.run.stop-1],chosen.run)
 $('story').textContent=summary
 const a=shifts[2],e=shifts[3],finish=queues().map(q=>q.finish.at(-1))
 $('takeaway').textContent='To verify all 16, exhaustive search needs '+finish[2]+' work units and sufficient evidence needs '+finish[3]+'. At this cutoff, they have verified '+a.count.verified+' and '+e.count.verified+' respectively.'
 $('difference').disabled=!a.rows.some((r,i)=>r.verdict!==e.rows[i].verdict)
 $('difference').onclick=()=>{chooseDifference();draw();document.querySelector('.ticketdetail').scrollIntoView({block:'center'})}
 $('jobs').innerHTML=shifts.map((s,i)=>{
   const item=s.rows[ix],cost=item.run.costs[3][b]
   return '<button class="jobrow" data-compare="'+i+'" aria-pressed="'+(i===active)+'"><span>'+ruleNames[rules[i]]+'</span><span>'+item.spent+' / '+cost+'</span><span>'+statusNames[item.verdict]+'</span></button>'
 }).join('')
 all('[data-compare]').forEach(t=>t.onclick=()=>{
   const i=+t.dataset.compare
   focusJob(passenger(),rules[i]);draw()
   all('[data-compare]')[i].focus({preventScroll:true})
 })
 $('totals').innerHTML=shifts.map((v,i)=>'<tr><th>'+ruleNames[rules[i]]+'</th>'+[...Object.values(v.count),v.left].map(z=>'<td>'+z+'</td>').join('')+'</tr>').join('')
 paymentOverview()
 sync()
}
function preset(mode,fee,cap){order=mode;b=fee;budget=cap;chooseDifference();draw()}
function shiftTicket(dir){
 const j=arranged(record.jobs,order)[selectedPosition()+dir]
 if(j){focusJob(j.id,rule);draw()}
}
initControls(draw)
$('legend').innerHTML=Object.keys(icons).map(key=>'<span><i class="'+key+'">'+icons[key]+'</i>'+statusNames[key]+'</span>').join('')
$('budget').oninput=e=>{budget=+e.target.value;draw()}
$('order').onchange=e=>{order=e.target.value;draw()}
$('original').onclick=()=>preset('forward',1,60)
$('reverse').onclick=()=>preset('reverse',1,60)
$('expensive').onclick=()=>preset('forward',3,128)
$('prev').onclick=()=>shiftTicket(-1)
$('next').onclick=()=>shiftTicket(1)
if(!params.has('map'))chooseDifference()
window.addEventListener('resize',paymentOverview)
draw()
