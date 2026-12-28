// All views read the same recording. No code on this page submits a request.
(() => {
  'use strict'
  const by = id => document.getElementById(id)
  const {orders:cases,totals,reasoningOnly} = window.CapeReplay || {}
  by('seal').innerHTML=Array.from({length:8},(_,i)=>'<ellipse rx="7" ry="19" transform="rotate('+i*22.5+')" />').join('')
  if (cases?.length!==400 || totals?.length!==3 || typeof summarizeOrders!=='function') {
    by('warning').hidden=false
    by('warning').textContent='The replay needs the accompanying data, model and display files in the same folder.'
    return
  }
  const summary=summarizeOrders(cases)
  const m=summary.metrics
  const start='ABCDEFGH'
  const sum=(rows,key)=>rows.reduce((s,r)=>s+r[key],0)
  const frac=(count,n)=>n?fmt(100*count/n,1)+'%':'—'
  const fmt=(x,digits=2)=>x.toLocaleString('en-US',{maximumFractionDigits:digits,minimumFractionDigits:digits})
  const signed=x=>(x>0?'+':'')+fmt(x,1).replace('-','−')
  const tone=x=>x>0?'win':x<0?'loss':''
  const modeName={recognize:'Verdict',baseline:'Without cue',confirmed:'With cue'}
  const verdictName={hit:'YES',miss:'NO','correct-no':'NO','false-alarm':'YES',incomplete:'Output limit',invalid:'Invalid',refusal:'Refused'}
  const outcomeName={
    pass:'Solved', 'false-abstain':'IMPOSSIBLE', wrong:'Wrong order', incomplete:'Output limit',
    illegal:'Illegal move', 'over-budget':'Over limit', invalid:'Invalid format',refusal:'Refused'
  }
  const modes=Object.keys(modeName)
  const index=new Map(cases.map(c=>[c.target,c]))
  const row=(target,mode)=>{
    const order=index.get(target)
    return mode==='recognize'?{outcome:order.recognize}:order[mode]
  }
  const records=cases.flatMap(c=>modes.filter(mode=>c[mode]).map(mode=>({mode,...row(c.target,mode)})))
  const solved=r=>r?.outcome==='pass'
  const classification=cases.map(c=>{
    const {target}=c
    const judged=row(target,'recognize')
    const before=solved(row(target,'baseline')), after=solved(row(target,'confirmed'))
    const pair=c.optimal.length===5 ? null : before ? (after?'both':'lost') : after?'gained':'neither'
    return {...c,verdict:judged.outcome,pair,before,after}
  })
  const all=new Map(classification.map(c=>[c.target,c]))
  const feasible=classification.filter(c=>c.pair)
  const pairs={gained:'Only with cue',lost:'Only without cue',both:'Solved both times',neither:'Neither time'}
  const filters={
    all:['All targets',classification],
    feasible:['All feasible',feasible],
    ...Object.fromEntries(Object.entries(pairs).map(([key,label])=>[key,[label,feasible.filter(c=>c.pair===key)]])),
    near:['Need five actions',classification.filter(c=>!c.pair)],
    hit:['Feasible · YES',feasible.filter(c=>c.verdict==='hit')],
    miss:['Feasible · NO',feasible.filter(c=>c.verdict==='miss')],
    'false-alarm':['Beyond limit · YES',classification.filter(c=>c.verdict==='false-alarm')],
    'correct-no':['Beyond limit · NO',classification.filter(c=>c.verdict==='correct-no')],
    other:['No usable verdict',classification.filter(c=>!['YES','NO'].includes(verdictName[c.verdict]))],
    noSolved:['NO · solved unaided',feasible.filter(c=>c.verdict==='miss' && c.before)],
    yesFailed:['YES · failed unaided',feasible.filter(c=>c.verdict==='hit' && !c.before)],
    recovered:['Abstain → solved',feasible.filter(c=>row(c.target,'baseline').outcome==='false-abstain' && c.after)],
    unrecovered:['Abstain → unsolved',feasible.filter(c=>row(c.target,'baseline').outcome==='false-abstain' && !c.after)],
    solvedCapped:['Solved → token limit',feasible.filter(c=>c.before && row(c.target,'confirmed').outcome==='incomplete')],
    abstainCapped:['Abstain → token limit',feasible.filter(c=>row(c.target,'baseline').outcome==='false-abstain' && row(c.target,'confirmed').outcome==='incomplete')]
  }
  const table=(caption,heads,rows)=>{
    const cells=(row,head)=>row.map((v,i)=>head?'<th scope="col">'+v+'</th>':i===0?'<th scope="row">'+v+'</th>':'<td>'+v+'</td>').join('')
    return '<table><caption class="sr">'+caption+'</caption><thead><tr>'+cells(heads,true)+'</tr></thead><tbody>'+
      rows.map(r=>'<tr>'+cells(r,false)+'</tr>').join('')+'</tbody></table>'
  }
  const jump=(key,label)=>'<a class="jump" href="#replay" data-group="'+key+'">'+label+' ↘</a>'
  by('study').hidden=false
  by('status').textContent=records.length+' responses　 /　 '+cases.length+' targets'

  // Join each letter's initial and requested positions for the active puzzle.
  function weave(target) {
    let lines='',letters=''
    for (const [i,ch] of [...start].entries()){
      const j=target.indexOf(ch),x=22+i*44,y=22+j*44
      const ink=['#9c321e','#586f46','#69477b','#15695a','#a9622a','#3e5168','#ab3435','#65473d'][i]
      const d='M'+x+' 30 C'+x+' 88 '+y+' 68 '+y+' 125'
      lines+='<path d="'+d+'" stroke="var(--paper)" stroke-width="6"/><path d="'+d+'" stroke="'+ink+'" stroke-width="1.6"/>'
      for (const [cx,cy] of [[x,30],[y,125]]) {
        letters+='<circle cx="'+cx+'" cy="'+cy+'" r="2.8" fill="'+ink+'"/><text x="'+cx+'" y="'+(cy===30?14:141)+'" dy=".3em" fill="'+ink+'">'+ch+'</text>'
      }
    }
    by('weave').innerHTML='<g fill="none">'+lines+'</g><g text-anchor="middle">'+letters+'</g>'
  }

  function recognition(){
    const [lo,hi]=m.accuracyInterval
    by('accuracy').innerHTML=fmt(m.accuracy)+'% <small>balanced accuracy</small>'
    by('accuracy-interval').textContent='95% interval　'+fmt(lo)+'% to '+fmt(hi)+'%'
    by('benchmark').textContent='Always saying yes would score 50%. '+(lo>50?'The entire interval lies above that benchmark.':hi<50?'The entire interval lies below that benchmark.':'The interval includes that benchmark.')
    const rows=[
      ['Four actions','hit',m.hits,'miss',m.misses,m.hitRate],
      ['Five actions','false-alarm',m.falseAlarms,'correct-no',m.correctNos,m.falseAlarmRate]
    ]
    by('recognition-chart').innerHTML=rows.map(([label,yes,a,no,b,rate])=>
      '<div class="r-row" data-key="'+yes+'"><div class="line"><span>'+label+'</span><span class="rate '+(yes==='hit'?'win':'loss')+'">'+fmt(rate,1)+'%</span></div>'+
      '<div class="bar" aria-hidden="true"><i style="width:'+rate+'%"></i><b></b></div>'+
      '<div class="micro counts">'+jump(yes,a+' yes')+jump(no,b+' no')+(a+b<200?'<span>'+(200-a-b)+' other</span>':'')+'</div></div>'
    ).join('')
    by('recognition-note').textContent='A yes on a four-action order is a hit. A yes on a five-action order is a false alarm. Each group has 200 targets.'
    by('recognition-table').innerHTML=table('Verdicts by shortest plan length',['Order','Yes','No','Other','Correct'],
      rows.map(([label,yes,a,no,b])=>[label,a,b,200-a-b,frac(yes==='hit'?a:b,200)]))
  }

  // Draw a scaled percentile interval on an axis including zero and the 10-point rule.
  function threshold(){
    const [lo,hi]=m.interval
    const left=Math.floor((Math.min(0,lo)-4)/5)*5,right=Math.ceil((Math.max(10,hi)+4)/5)*5
    const pos=v=>100*(v-left)/(right-left)
    const mark=(n,label,cls)=>'<i class="'+cls+'" style="left:'+pos(n)+'%"><span class="micro">'+label+'</span></i>'
    by('threshold').innerHTML='<div class="axis" aria-hidden="true">'+mark(0,'0','zero')+mark(10,'+10','ten')+
      '<b style="left:'+pos(lo)+'%;width:'+(pos(hi)-pos(lo))+'%"></b>'+mark(m.delta,'','dot')+'</div>'
    by('gain').innerHTML='<span class="'+tone(m.delta)+'">'+signed(m.delta)+'</span> <small>percentage points</small>'
    by('gain-interval').textContent='95% paired interval　'+signed(lo)+' to '+signed(hi)+' points'
    by('decision').textContent={
      pursue:'The cue cleared the threshold for further study.',
      'below-threshold':hi<0?'The result went in the opposite direction. The entire interval lies below zero.':'The upper endpoint falls short of a ten-point gain.',
      open:'A ten-point benefit remains an open question.'
    }[m.decision]
  }
  // Each ribbon keeps the same thickness on both sides. No score is inferred from the drawing.
  function flow(){
    const left=m.baseline, right=m.confirmed
    const head=(label,n)=>'<div><div class="micro">'+label+'</div><span>'+n+' solved</span> · '+frac(n,200)+'</div>'
    const path=(key,a,b)=>{
      const n=m[key]
      if (!n) return ''
      return '<path class="'+key+'" d="M0 '+a+' C180 '+a+' 220 '+b+' 400 '+b+' v'+n+
        ' C220 '+(b+n)+' 180 '+(a+n)+' 0 '+(a+n)+' Z"/>'
    }
    const edge=(x,n)=>'<rect x="'+x+'" y="0" width="6" height="'+n+'" fill="var(--green)"/>'+
      '<rect x="'+x+'" y="'+n+'" width="6" height="'+(200-n)+'" fill="var(--wash)"/>'
    by('flow').innerHTML='<div class="line">'+head('Without cue',left)+head('With cue',right)+'</div>'+
      '<svg viewBox="-6 0 412 200" preserveAspectRatio="none" aria-hidden="true">'+
      path('neither',left+m.gained,right+m.lost)+path('both',0,0)+path('lost',m.both,right)+path('gained',left,m.both)+
      edge(-6,left)+edge(400,right)+'</svg><div class="line micro"><span>'+(200-left)+' unsolved</span><span>'+(200-right)+' unsolved</span></div>'
    by('pairs').innerHTML=Object.entries(pairs).map(([key,label])=>
      '<a class="pair" data-group="'+key+'" href="#replay"><i class="'+key+'"></i>'+label+' <span>'+m[key]+' ↘</span></a>'
    ).join('')
  }
  function compare(){
    const counts=key=>['baseline','confirmed'].map(mode=>records.filter(r=>r.mode===mode && r.outcome===key).length)
    const [a,b]=counts('false-abstain')
    by('shift').textContent='The number of IMPOSSIBLE answers went from '+a+' to '+b+'. '+m.gained+' orders were solved only with the cue and '+m.lost+' only without it. The difference is '+Math.abs(m.gained-m.lost)+(m.delta<0?' fewer':m.delta>0?' more':' net')+' successful plans out of 200.'
    by('breakdown').innerHTML=table('Counts of submitted plans by outcome',['Outcome','Without cue','With cue','Change'],
      Object.entries(outcomeName).flatMap(([key,label])=>{
        const [x,y]=counts(key)
        return x+y?[[label,x,y,(y>x?'+':'')+(y-x)]]:[]
      }))
    const capped=records.filter(r=>r.mode!=='recognize'&&r.outcome==='incomplete')
    if(capped.length){
      by('limits').hidden=false
      const n=capped.filter(r=>r.mode==='baseline').length
      const lines=[['IMPOSSIBLE',a,b],['Output limit',n,capped.length-n]]
      by('limit-rows').innerHTML=lines.map(([name,x,y])=>
        '<div><div class="limit-title">'+name+'</div>'+[x,y].map((z,i)=>
          '<div class="limit-row micro"><span>'+(i?'With cue':'Without cue')+'</span><div aria-hidden="true"><i style="width:'+z/2+'%"></i></div><span>'+z+' / 200</span></div>'
        ).join('')+'</div>').join('')
      by('limit-note').innerHTML='The 2,048-token limit included reasoning. With the cue, Luna ran out of tokens on '+
        jump('solvedCapped',filters.solvedCapped[1].length+' orders it solved unaided')+' and '+
        jump('abstainCapped',filters.abstainCapped[1].length+' it called impossible unaided')+
        '.'
      const reasonOnly=reasoningOnly
      if(capped.length>n)by('empty-note').textContent='On '+reasonOnly+' of the '+(capped.length-n)+
        ' capped requests with confirmation, reasoning consumed the entire allowance and Luna returned no visible text. We cannot tell which orders it would have solved with more tokens.'
    }
    const overlaps=['YES','NO','Other'].flatMap(answer=>{
      const rows=feasible.filter(c=>['YES','NO'].includes(verdictName[c.verdict])?verdictName[c.verdict]===answer:answer==='Other')
      return rows.length?[[answer,rows.length, ...['before','after'].map(key=>{
        const n=rows.filter(c=>c[key]).length
        return n+' ('+frac(n,rows.length)+')'
      })]]:[]
    })
    const inspect=(key,unit)=>jump(key,filters[key][1].length+' '+unit)
    by('overlap').innerHTML=table('Verified plans by recognition answer',['Verdict','Targets','Solved without','Solved with'],overlaps)+
      '<p>Compare the recognition answer with the separate unaided planning attempt.</p><div class="links examples">'+
      inspect('noSolved','NO but solved')+inspect('yesFailed','YES but unsolved')+'</div>'
    by('breakdown').insertAdjacentHTML('beforeend',
      '<p>Of the '+a+' orders called impossible without confirmation, how many did Luna solve with the cue?</p>'+
      '<div class="links examples">'+inspect('recovered','solved')+inspect('unrecovered','unsolved')+'</div>')
  }
  let active,step=4
  function route(mode,actions,name,outcome,heading){
    const valid=!!actions
    const sequence=actions||[]
    const cards=[...start]
    const n=Math.min(step,sequence.length)
    let touched=[]
    for (let k=0;k<n;k++){
      const [op,a,b]=sequence[k],i=a-1,j=b-1
      if (op==='SWAP') [cards[i],cards[j]]=[cards[j],cards[i]]
      else cards.splice(j,0,cards.splice(i,1)[0])
      touched=op==='SWAP'?[i,j]:[j]
    }
    const state=valid?cards.join(''):''
    const matched=state===active.target
    const note=!valid?'No legal plan to replay':!step?'Start':n<step?'Plan ended after '+n+(n===1?' action':' actions'):
      sequence[n-1][0]+' ('+sequence[n-1].slice(1).join(', ')+')'
    const resultClass=mode==='optimal'?'':outcome==='pass'?'win':'loss'
    const hand=valid?cards.map((ch,i)=>{
      const cls=touched.includes(i)?'touched':ch===active.target[i]?'match':''
      return '<span class="'+cls+'">'+ch+'</span>'
    }).join(''):'<div class="blank">'+outcomeName[outcome]+'</div>'
    const foot=valid?(matched?(n>4?'Reached after the limit':'Target reached'):cards.filter((ch,i)=>ch===active.target[i]).length+' of 8 in position'):'See outcome below'
    return '<article data-mode="'+mode+'"><h3>'+name+'</h3><p class="micro">'+heading+'</p>'+
      '<div class="hand" data-state="'+state+'">'+hand+'</div>'+
      '<div class="line micro"><span>'+note+'</span><span>'+foot+'</span></div>'+
      '<div class="outcome '+resultClass+'">'+(mode==='optimal'?(active.pair?'Four actions required':'One action over budget'):'Final result · '+outcomeName[outcome])+'</div></article>'
  }
  function replay(){
    for (const btn of by('controls').children) btn.setAttribute('aria-pressed',String(Number(btn.dataset.step)===step))
    by('position').textContent=step===5?'Step 5 · Outside the limit':step===0?'Starting order':'After action '+step+' of 4'
    const examples=active.pair?['baseline','confirmed'].map(mode=>{
      const r=row(active.target,mode)
      const hint=mode==='baseline'?'Feasibility unknown.':'Verified feasible within four actions.'
      return route(mode,r.actions,modeName[mode],r.outcome,hint)
    }):[]
    by('plans').classList.toggle('single',!active.pair)
    by('plans').innerHTML=examples.join('')+route('optimal',active.optimal,'Shortest solution',null,'Computed independently of Luna.')
  }

  function selectTarget(){
    active=all.get(by('target').value)
    const {target,pair,verdict,optimal}=active
    weave(target)
    by('goal').textContent=target
    by('length').textContent=optimal.length+' actions'
    by('verdict').textContent=verdictName[verdict]
    by('verdict').className=['hit','correct-no'].includes(verdict)?'win':'loss'
    const n=Math.max(optimal.length,active.baseline?.actions?.length||0,active.confirmed?.actions?.length||0)
    step=4
    by('controls').innerHTML=Array.from({length:n+1},(_,i)=>'<button data-step="'+i+'" aria-label="'+(i?'After action '+i:'Starting order')+'">'+(i||'Start')+'</button>').join('')
    by('answers').replaceChildren()
    for(const mode of modes){
      const r=row(target,mode)
      if(!r) continue
      const item=document.createElement('article')
      item.innerHTML='<h3>'+modeName[mode]+'</h3><pre></pre><div class="micro"></div>'
      item.querySelector('pre').textContent=r.actions
        ?r.actions.map(([op,i,j])=>op+'('+i+', '+j+')').join('\n')
        :(mode==='recognize'?verdictName:outcomeName)[r.outcome]
      item.querySelector('.micro').textContent=mode==='recognize'
        ?({hit:'Hit',miss:'Miss','false-alarm':'False alarm','correct-no':'Correct rejection',incomplete:'No verdict'})[r.outcome]
        :r.actions?outcomeName[r.outcome]:'No plan available'
      by('answers').append(item)
    }
    by('diagnosis').textContent=pair?({
      gained:'Only the plan submitted with confirmation reached this order within four actions.',
      lost:'Only the plan submitted without confirmation reached this order within four actions.',
      neither:'Neither submission solved this order within four actions. A four-action plan exists.',
      both:'Both submissions reached this order. Each required a combination of swaps and moves.'
    })[pair]:'This order needed five actions. It appeared only in the recognition test. Select step 5 to see the extra action.'
    if(pair && n>4)by('diagnosis').textContent+=' Step 5 is available for inspection. It exceeds the four-action allowance.'
    replay()
  }
  function filter(){
    const list=filters[by('filter').value][1]
    if(!list.length)return
    by('target').replaceChildren(...list.map((c,i)=>new Option((i+1)+' / '+list.length+' · '+c.target,c.target)))
    by('prev').disabled=by('next').disabled=list.length<2
    selectTarget()
  }
  function explorer(){
    for(const [key,[label,items]] of Object.entries(filters)){
      const option=new Option(label+' ('+items.length+')',key)
      option.disabled=!items.length
      by('filter').append(option)
    }
    const requested=new URLSearchParams(location.search).get('target')
    by('filter').value=all.has(requested)?'all':m.delta<0?'lost':m.gained?'gained':'feasible'
    by('filter').onchange=filter
    by('target').onchange=selectTarget
    for(const [id,change] of [['prev',-1],['next',1]]) by(id).onclick=()=>{
      const el=by('target')
      el.selectedIndex=(el.selectedIndex+change+el.length)%el.length
      selectTarget()
    }
    by('controls').onclick=e=>{
      if(!e.target.hasAttribute('data-step'))return
      step=Number(e.target.dataset.step)
      replay()
    }
    for(const link of document.querySelectorAll('[data-group]')){
      const key=link.dataset.group
      if(!filters[key][1].length) {
        link.removeAttribute('href')
        link.setAttribute('aria-disabled','true')
        continue
      }
      link.onclick=()=>{
        by('filter').value=key
        filter()
      }
    }
    filter()
    if(all.has(requested)){
      by('target').value=requested
      selectTarget()
    }
  }
  function audit(){
    by('predictions').innerHTML=summary.predictions.map(({id,claim,unit,value,verdict})=>{
      const shown=unit==='%'?fmt(value)+'%':unit==='pp'?signed(value)+' pp':
        value===0?'No change':Math.abs(value)+(value>0?' fewer':' more')
      return '<div class="prediction"><span>'+id+'</span><span>'+claim+'</span><span>'+shown+
        '</span><span class="'+(verdict==='held'?'win':'loss')+'">'+verdict+'</span></div>'
    }).join('')
    by('request-count').textContent=fmt(sum(totals,'requests'),0)+' requests'
    const usage=totals.map(r=>[modeName[r.mode],r.requests,fmt(r.inputs,0),fmt(r.outputs,0)])
    by('usage').innerHTML=table('Requests and token counts by prompt',['Prompt','Calls','Input tokens','Output tokens'],usage)
  }
  recognition()
  threshold()
  flow()
  compare()
  explorer()
  audit()
})()
