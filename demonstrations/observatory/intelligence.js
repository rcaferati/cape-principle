const slider=$('#budget')
const tabKeys=['A','B','C','D']
const names=['What is a report worth?','How much must you know?','When should you stop analyzing?','Who uses the opportunity?']
const defaultBudgets={A:1,B:2,C:4,D:4}
let tab='A'
const countOf=f=>f==='paired'?6:24
const floorOf=m=>m.hist.findIndex(n=>n>0)
const col=(label,value,detail,accent=false)=>({label,value,detail,accent})
const chartRows=rows=>rows.map(o=>`<div class="chartrow ${o.accent?'hit':''}"><div class="between"><span>${o.label}</span><small>${o.detail}</small><strong>${o.value==null?'—':show(o.value)}</strong></div><div class="track"><i style="width:${(o.value||0)*25}%"></i></div></div>`).join('')
const metric=(name,n)=>effort(name,show(n))
function research(k) {
  const family=tab==='C'?'mixed':tab==='A'?'paired':$('#distribution').value
  const N=countOf(family)
  const m=record.grid[family]
  const config=$('#evidence').value
  const arm=$('#arch').value,policy=$('#policy').value
  const view=resources(arm,config,k).view
  const via=(r,agent='optimal',n=k)=>m[r][n].agents[agent]
  const mean=s=>s.sum/N
  const score=(r,agent,n)=>mean(via(r,agent,n))
  const choice=+$('#cap').value
  let rows,tag,focus,metrics,explanation,account='',curve,coda
  if(tab==='A'){
    const paid=via('ids','optimal',4-k),blind=via('none','optimal',4)
    const prefer=mean(paid)>mean(blind)||(mean(paid)===mean(blind)&&floorOf(paid)>floorOf(blind))
    const take=prefer?paid:blind
    const item=(name,m,em)=>col(name,mean(m),'worst night · '+floorOf(m),em)
    tag='Paired sky · 8 ticks · Optimal'
    rows=[item('At dawn',blind),item('Early, locked',via('none','optimal',4-k)),item('Early, open',paid,true),item('Optional report',take)]
    focus='Early report · Open schedule'
    metrics=metric('Mean',mean(paid))+metric('Worst',floorOf(paid))+metric('Fee',k)
    explanation=k===0?'Free identities let the scheduler finish every object. A blind schedule averages three and can finish as few as two.':k<3?'The blind and adaptive plans both average three. Paying still protects a third completion on the worst night. Which guarantee matters to you?':'The fee leaves too little time to finish either faint object. A planner allowed to decline the report can still average three.'
    account=`<b>Optional decision</b><p>${prefer?'Buy the report':'Decline the report'}. Choose before seeing the sky. Break equal means by the higher minimum.</p>`
    coda='An early report has a price. <em>Keeping the choice to decline it</em> protects the old route.'
    curve=n=>score('ids','optimal',4-n)
  } else if(tab==='B'){
    tag=(family==='paired'?'Paired':'Mixed')+' sky · Adaptive · Optimal'
    rows=reports.map(r=>col(reportNames[r],score(r),m[r][k].groups+' signal'+(m[r][k].groups>1?'s':''),r==='ids'))
    focus='Beyond identities'
    metrics=metric('IDs',score('ids'))+metric('Exact',score('exact'))+metric('Gain',score('exact')-score('ids'))
    explanation=family==='paired'?'Here unfinished always means two more exposures. Identifying the completed fields already tells you everything the exact report would say.':score('exact')>score('ids')?'Only one field is already complete. The others need 2, 4 and 6 more exposures. Knowing which is which changes the best allocation at this deadline.':'The identities leave the remaining needs ambiguous. At this deadline a more detailed report cannot raise the best mean.'
    account='<b>What counts as a signal?</b><p>One distinct report the scheduler can receive. Every sky has the same initial completion count. A full history here adds no distinctions to exact needs.</p>'
    coda='A useful report distinguishes cases that call for <em>different decisions</em>. All five reports are free here.'
    curve=n=>score('ids','optimal',n)
  } else if(tab==='C'){
    tag='Mixed sky · Adaptive · Identities'
    const sample=record.diagnosis[k],best=sample.optional[choice],fixed=sample.forced
    const scans=best[1]/N
    rows=fixed.map((pair,i)=>col(['No analysis','Force one scan','Force two scans'][i],pair?pair[0]/N:null,pair?(k-i)+' follow-ups':'infeasible'))
    rows.push(col('Stop or scan',best[0]/N,'cap · '+choice,true))
    focus='Optional analysis'
    metrics=metric('Resolved',best[0]/N)+metric('Scans',scans)+metric('Exposures',4+k-scans)
    if(k===12){
      const tradeoff=[
        'With no scans allowed, the scheduler has 12 exposures but cannot tell which field needs which share.',
        'One scan identifies one need before commitment. It leaves 11 exposures, one short of the 12 required.',
        'Two scans reveal all three needs before commitment. That leaves 10 exposures, two short of the 12 required.'
      ]
      explanation=tradeoff[choice]+' Giving each unfinished field four exposures without scanning guarantees the best mean of three. Our forecast missed this limit.'
    }else if(!choice)explanation='No analysis is allowed. The forced rows show what a different allowance would permit.'
    else if(scans===0)explanation='Stopping now is optimal. No allowed scan improves the mean enough to offset its cost.'
    else if(!Number.isInteger(scans))explanation='If the first scan finds the field needing just two more exposures, stop analyzing and capture it. Otherwise scan again. The mean analysis cost is lower than forcing both scans.'
    else if(scans===2)explanation='Two scans identify all three remaining needs by elimination. Enough time remains to put that distinction to work.'
    else explanation='One scan improves the expected score. The scheduler chooses the final allocation after seeing its answer.'
    account='<b>One scan costs one tick</b><p>Analyze one unfinished field to learn its remaining need. The allowance limits scans. The deadline also limits exposures. Ties favor fewer scans.</p>'
    coda='The best analysis depth can <em>rise and fall</em> as the same agent gets more time. Try 2, 3, 4, 6 and 8 ticks.'
    curve=n=>record.diagnosis[n].optional[choice][0]/N
  } else {
    tag=(family==='paired'?'Paired':'Mixed')+' · '+describe(arm,config)
    const ceiling=score(view),current=via(view,policy)
    rows=workers.map(w=>col(ruleNames[w],score(view,w),'gap · '+show(ceiling-score(view,w)),w===policy))
    focus=ruleNames[policy]+' · '+armNames[arm]
    metrics=metric('Delivered',mean(current))+metric('Best',ceiling)+metric('Gap',ceiling-mean(current))
    const reasons={cycle:'Visit fields in order and skip any known to be complete.',finish:'Stay on the first candidate until it is certainly complete.',greedy:'Buy the single-field block with the highest expected gain per tick.',lookahead:'Plan up to two exposures ahead. Commit the first and recompute.',optimal:'Compare all allocations across the skies compatible with the evidence.'}
    const groups=m[view][k].groups
    const evidence=config==='none'?'No survey report is available.':view!==config?'This report arrives after commitment.':groups===1?'Every sky has the same completion count.':''
    explanation=reasons[policy]+' '+(groups===1?evidence+' The planner must use one allocation for every possible sky.':'The planner can distinguish '+groups+' groups of skies at commitment.')
    account=`<b>Exposure budget · ${4+k}</b><p>${show(current.waste/N)} redundant on average. All remaining exposures build signal, including partial work. No separate analysis fee.</p>`
    coda='The allocation gap compares this worker with the best allocation <em>under the same evidence</em>. A zero gap can coexist with poor delivery.'
    curve=n=>score(view,policy,n)
  }
  extraPanel(tab,family,config,policy,arm,k,choice)
  $('#labtag').textContent=tag
  $('#axisnote').textContent=N+' skies · Out of 4'
  $('#chart').innerHTML=chartRows(rows)
  $('#focus').textContent=focus
  $('#reading').innerHTML=metrics
  $('#finding').textContent=explanation
  $('#account').innerHTML=account
  $('#coda').innerHTML=coda
  $('#budgetLabel').textContent=tab==='A'?'Report fee':'Ticks after survey'
  $('#units').textContent=k+(k===1?' tick':' ticks')
  $('#less').disabled=k===0
  $('#more').disabled=k===+slider.max
  gauge('#budget')
  const profile=Array.from({length:+slider.max+1},(_,n)=>curve(n))
  $('#curve').innerHTML='<div class="linechart">'+profile.map((v,n)=>`<button data-k="${n}" aria-pressed="${k===n}" title="${n} ticks · ${show(v)} resolved" aria-label="${n} ticks, ${show(v)} resolved"><i style="height:${v*25}%"></i><span>${n}</span></button>`).join('')+'</div><p>Gold row across '+(tab==='A'?'report fees':'budgets')+' · Choose any bar</p>'
}
function setK(n,restore=false){
  slider.value=n
  research(+slider.value)
  if(restore)$('#curve button[aria-pressed=true]').focus({preventScroll:true})
}
function setTab(key) {
  tab=key
  all('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tab===key))
  $('#labname').textContent=names[tabKeys.indexOf(tab)]
  for(const e of all('.fields select'))e.parentElement.hidden=!(key==='D'&&e.id!=='cap'||key==='B'&&e.id==='distribution'||key==='C'&&e.id==='cap')
  $('#distribution').value=key==='B'?'mixed':'paired'
  slider.max=key==='A'?4:12
  setK(defaultBudgets[key])
}
$('#evidence').innerHTML=options(reports,reportNames,'ids')
$('#arch').innerHTML=options(arms,armNames,'D')
$('#policy').innerHTML=options(workers,ruleNames,'cycle')
all('[data-tab]').forEach(e=>e.onclick=()=>setTab(e.dataset.tab))
for(const sel of all('.fields select'))sel.onchange=()=>research(+slider.value)
$('#curve').onclick=e=>{const b=e.target.closest('button');if(b)setK(+b.dataset.k,e.detail===0)}
$('#less').onclick=()=>setK(+slider.value-1)
$('#more').onclick=()=>setK(+slider.value+1)
slider.oninput=()=>research(+slider.value)
$('#see').onclick=()=>{$('#cap').value=2;setTab('C');setK(12);$('.tabs').scrollIntoView()}
setTab('A')

function extraPanel(key,family,r,worker,arm,k,cap) {
  $('#extra').hidden=!['C','D'].includes(key)
  if($('#extra').hidden)return
  const matrix=key==='D'
  $('#lens').hidden=!matrix
  $('#compareTag').textContent=matrix?reportNames[r]+' · '+countOf(family)+' skies':'Analysis time · Mean scans per night'
  $('#compareTitle').textContent=matrix?'The same workers in every observatory':'How much analysis did the scheduler choose?'
  if(matrix) {
    const lens=$('#measure').value,N=countOf(family)
    const line=w=>arms.map(a=>{
      const group=record.grid[family][resources(a,r,k).view][k].agents
      const obs=group[w]
      const v={mean:obs.sum/N,gap:(group.optimal.sum-obs.sum)/N,waste:obs.waste/N,floor:floorOf(obs)}[lens]
      const weight=v/(lens==='waste'?Math.max(1,k):4)
      return `<td><button data-worker="${w}" data-arch="${a}" aria-label="${ruleNames[w]} in ${armNames[a]}, ${show(v)}" aria-pressed="${w===worker&&arm===a}" style="--shade:${.03+.26*weight}">${show(v)}</button></td>`
    }).join('')
    $('#cross').innerHTML=`<table><thead><tr><th>Worker</th>${arms.map(a=>`<th scope="col">${a}<span> · ${armNames[a]}</span></th>`).join('')}</tr></thead><tbody>${workers.map(w=>`<tr><th scope="row">${ruleNames[w]}</th>${line(w)}</tr>`).join('')}</tbody></table>`
    const comparison=r==='none'?'No observatory receives a survey report. All four use the same evidence.':r==='count'?'Every sky has the same completion count. Even an early count leaves all four observatories with the same choices.':'A and B lock before the survey. C and D choose after it. Only D receives the report in time to guide the schedule.'
    $('#compareText').textContent='Select a cell to inspect it above. '+comparison
  } else {
    $('#cross').innerHTML='<div class="scanplot">'+record.diagnosis.map((d,i)=>{
      const n=d.optional[cap][1]/24
      return `<button aria-pressed="${k===i}" data-time="${i}" aria-label="${i} ticks, ${show(n)} scans"><i style="height:${n*45}%"></i><b>${show(n)}</b><span>${i}</span></button>`
    }).join('')+'</div>'
    $('#compareText').textContent='Ticks after survey run from 0 to 12. Select a budget to inspect it above. '+(cap===2?'At four ticks, stopping early on eight of 24 nights saves eight scans while matching the score of always using two.':'The allowance currently limits the scheduler to '+cap+' scan'+(cap===1?'':'s')+'.')
  }
}
$('#measure').onchange=()=>research(+slider.value)
$('#cross').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.worker){
    $('#policy').value=b.dataset.worker
    $('#arch').value=b.dataset.arch
    research(+slider.value)
  }else setK(+b.dataset.time)
  if(!e.detail)$('#cross [aria-pressed=true]').focus({preventScroll:true})
}
