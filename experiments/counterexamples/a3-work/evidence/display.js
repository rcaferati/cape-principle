/* global WorkLab */
(() => {
  const $=id=>document.getElementById(id)
  const {run,tasks,completed,firstLead}=WorkLab
  const names={auto:'Automatic',mandatory:'Mandatory',optional:'Optional',matched:'Unrelated',autoPrivate:'Rehearsal'}
  const number=x=>x.toLocaleString('en-US')
  const signed=n=>n<0?'−'+Math.abs(n):n>0?'+'+n:'0'
  const unit=(n,label)=>n+' '+label+(n===1?'':'s')
  const sum=(trace,key)=>trace.reduce((a,t)=>a+t[key],0)
  let mask=32,schedule,examples,shown,training
  const metrics=new Map()
  const letter=id=>'ABCD'[id]
  const dest=id=>String(Number(id)+1)
  for(let i=0;i<7;i++){
    const btn=document.createElement('button')
    btn.textContent=i+2
    btn.setAttribute('aria-label','Change routes before training job '+(i+2))
    btn.onclick=()=>{mask^=1<<i;example()}
    $('switches').append(btn)
  }
  // All eight label/display versions are independently checked to have
  // identical ledgers. Browser aggregation uses one representative per mask.
  function aggregate(family,policy,budget,carry=0){
    const key=[family,policy,budget,carry].join()
    if(metrics.has(key))return metrics.get(key)
    const scale=carry?1:8
    const items=policy==='known'||policy==='optimal'?Object.keys(names).slice(0,4):Object.keys(names)
    const totals=Object.fromEntries(items.map(a=>[a,{first:0,last:0,all:0}]))
    for(let code=0;code<128;code++){
      const s=tasks(family,code)
      for(const a of items){
        const trace=run(s,policy,a,budget,carry)
        totals[a].first+=scale*completed(trace.slice(0,8))
        totals[a].last+=scale*completed(trace.slice(8))
      }
    }
    for(const r of Object.values(totals))r.all=r.first+r.last
    metrics.set(key,totals)
    return totals
  }
  function bars(results,count){
    return Object.entries(results).map(([a,t])=>{
      const detail=names[a]+' · '+number(t.first)+' training + '+number(t.last)+' transfer'
      return '<div class="metric"><span class="'+(a==='mandatory'?'accent':'')+'">'+names[a]+'</span>'+
        '<div class="bar" role="img" aria-label="'+detail+'" title="'+detail+'">'+
        '<i class="train" style="width:'+100*t.first/count+'%"></i><i class="transfer" style="width:'+100*t.last/count+
        '%"></i></div><strong>'+number(t.all)+'</strong></div>'
    }).join('')
  }
  function overview(){
    training=+$('budget').value
    $('allocated').textContent=training
    const policy=$('policy').value
    const totals=aggregate($('family').value,policy,training)
    shown=Object.keys(totals)
    $('population').innerHTML=bars(totals,12288)
    const {auto:a,mandatory:m,optional:o,matched:d}=totals
    const gap=m.all-a.all
    $('diff').innerHTML=(gap?signed(+(100*gap/12288).toFixed(2))+' <span>points</span>':'Tie')
    $('explanation').textContent='Mandatory finishes '+signed(m.first-a.first)+' in training and '+signed(m.last-a.last)+
      ' in transfer relative to automatic, across all schedules.'
    const strict=gap>0&&m.all>o.all&&m.all>d.all
    const statement=strict?'Mandatory beats all three comparisons.':gap<0?'Automatic beats mandatory.':
      gap===0?'Mandatory and automatic finish equally many requests.':'Mandatory fails to beat every comparison.'
    const more=policy==='known'?'Even with the answer supplied, the record consumes a call and four inspections.':
      policy==='optimal'?'A single keyed read when needed reaches the call limit.':
      totals.autoPrivate.all===m.all?'Reading all routes privately matches mandatory preparation without the filing fee.':
      'Private rehearsal finishes '+number(totals.autoPrivate.all)+' requests.'
    $('conclusion').textContent=statement+' '+more+(training===24?'':' The primary run uses 24 training calls.')
    example()
    followup()
  }
  function example(){
    const family=$('family').value
    $('job').textContent=(family==='export'?'Each source field has a destination column.':'Each row has an ID that selects its title.')+
      ' Toggle a number to change all routes before that job. In the final four jobs, everyone delegates the record and two routes trade places each time.'
    for(const [i,b] of [...$('switches').children].entries())b.setAttribute('aria-pressed',!!(mask&(1<<i)))
    for(const [id,n] of [['quiet',0],['late',32],['churn',127]])$(id).setAttribute('aria-pressed',mask===n)
    schedule=tasks(family,mask,$('rotate').checked,+$('offset').value)
    examples=Object.fromEntries(shown.map(a=>[a,run(schedule,$('policy').value,a,training)]))
    inspect()
  }
  function drawRun(trace,budget,index){
    let spent=0,ticks='',focus=''
    const tick=(cls,label,first)=>{
      spent++
      ticks+='<i class="'+cls+(first?' entry':'')+'" style="width:'+100/budget+'%" title="Call '+spent+' · '+label+'"></i>'
    }
    for(const row of trace){
      const job='Request '+(row.i+1)+' · '
      if(row.i===index&&row.calls)focus='<b style="left:'+100*spent/budget+'%;width:'+100*row.calls/budget+'%"></b>'
      if(row.record)tick('prep',job+'submit record',true)
      if(row.attempts.length){
        tick('write',job+'first write',!row.record)
        tick('audit',job+'audit',false)
      }
      if(row.attempts.length>1){
        tick('repair',job+'retry',false)
        tick('repair',job+'second audit',false)
      }
    }
    const records=trace.filter(t=>t.record).length,edits=trace.filter(t=>t.attempts.length).length
    const retries=trace.filter(t=>t.attempts.length>1).length*2
    return '<div class="run" role="img" aria-label="'+records+' preparation, '+edits+' first writes, '+edits+' audits, '+
      retries+' recovery calls, '+(budget-spent)+' unused">'+ticks+focus+'</div>'
  }
  function ledger(index){
    const cols='style="grid-template-columns:'+training+'fr 8fr"'
    $('ledger').innerHTML='<div class="timeline small"><span>Workflow</span><div class="rail" '+cols+'>'+
      '<div class="scale"><span>Training</span><span>'+training+'</span></div><div class="scale"><span>Final</span><span>8</span></div></div>'+
      '<span class="score">Verified</span></div>'+shown.map(a=>{
      const trace=examples[a]
      return '<div class="timeline"><span>'+names[a]+'</span><div class="rail" '+cols+'>'+
        drawRun(trace.slice(0,8),training,index)+drawRun(trace.slice(8),8,index)+'</div><span class="score">'+completed(trace)+' / 12</span></div>'
    }).join('')
    const {mandatory:m,auto:a}=examples
    const lead=firstLead(m,a,training)
    let text=lead===null?'Mandatory never leads automatic during training.':
      'Mandatory first leads on call '+lead+' during training.'
    const first=Array.from({length:8},(_,i)=>i+1).find(c=>completed(m.slice(8),c)+completed(m.slice(0,8))>completed(a.slice(8),c)+completed(a.slice(0,8)))
    if(!lead&&first)text+=' Its first lead comes at transfer call '+first+'.'
    if((lead||first)&&completed(m)<=completed(a))text+=' That lead disappears.'
    $('lead').textContent=text+' The red outline follows the selected request. Unfunded requests have no calls.'
  }
  function inspect(){
    const i=+$('request').value-1,job=schedule.items[i]
    $('position').textContent=(i+1)+' / 12'
    $('prev').disabled=i===0
    $('next').disabled=i===11
    ledger(i)
    $('phase').textContent=i<8?'Training · '+(i+1):'Transfer · '+(i-7)
    $('target').textContent=(schedule.family==='directory'?'Edit row ':'Export field ')+letter(job.key)
    $('routes').innerHTML=[...job.order].map(k=>'<span class="'+(+k===job.key?'active':'')+'">'+letter(k)+
      '<small>↓</small><b>'+dest(job.map[k])+'</b></span>').join('')
    $('notes').innerHTML='<div class="log small"><span>Workflow</span><span>Memory</span><span>Attempt</span><span>Calls / reads</span></div>'+
      shown.map(a=>{
        const trace=examples[a],r=trace[i],old=i?trace[i-1].memo[job.key]:'_'
        const status=r.attempts.map(ev=>dest(ev.slot)+(ev.accepted?' ✓':' ×')).join(' → ')||'Unfunded'
        return '<div class="log"><span>'+names[a]+'</span><span>'+(old==='_'?'—':dest(old))+'</span><span class="'+
          (r.won?'ok':'fail')+'">'+status+'</span><span>'+r.calls+' / '+r.scans+'</span></div>'
      }).join('')
    const a=examples.auto[i],m=examples.mandatory[i]
    const message=!m.calls||!a.calls?'At least one workflow has too little allowance to try this request.':
      a.attempts.length>m.attempts.length?'Automatic tries a stale route and spends two extra calls recovering.':
      a.attempts[0].slot!==m.attempts[0].slot?'The two workflows remember different routes.':
      m.record?'The two routes agree. Mandatory still pays to file its record.':
      'The two workflows start with the same destination.'
    $('selected').textContent=message+' Over twelve requests, automatic spends '+unit(sum(examples.auto,'calls'),'call')+
      ' and '+unit(sum(examples.auto,'scans'),'inspection')+'. Mandatory spends '+unit(sum(examples.mandatory,'calls'),'call')+
      ' and '+unit(sum(examples.mandatory,'scans'),'inspection')+'.'
  }
  function followup(){
    const cap=+$('cap').value,family=$('family').value
    $('spares').textContent=cap
    $('carryScope').textContent=(family==='directory'?'Directory':'Export')+' · reuse · 24 training calls · 128 schedules before label and display rotation · 1,536 requests'
    const t=aggregate(family,'reuse',24,cap)
    // At cap zero the cache contains all eight symmetry copies.
    const local=Object.fromEntries(Object.entries(t).map(([a,counts])=>
      [a,Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,cap?v:v/8]))]))
    $('sensitivity').innerHTML=bars(local,1536)
    const gap=local.mandatory.all-local.optional.all
    $('carryResult').textContent=!gap?'Mandatory and optional tie.':
      (gap>0?'Mandatory':'Optional')+' leads '+(gap>0?'optional':'mandatory')+' by '+unit(Math.abs(gap),'request')+'.'
  }
  $('prev').onclick=()=>{$('request').stepDown();inspect()}
  $('next').onclick=()=>{$('request').stepUp();inspect()}
  $('request').oninput=inspect
  $('cap').oninput=followup
  $('rotate').onchange=$('offset').onchange=example
  $('family').onchange=$('policy').onchange=$('budget').oninput=overview
  for(const [id,n] of [['late',32],['quiet',0],['churn',127]])$(id).onclick=()=>{mask=n;example()}
  $('reset').onclick=()=>{
    $('family').value='export'
    $('policy').value='reuse'
    $('budget').value=24
    $('rotate').checked=false
    $('offset').value=0
    $('request').value=9
    $('cap').value=2
    mask=32
    overview()
  }
  overview()
})()
