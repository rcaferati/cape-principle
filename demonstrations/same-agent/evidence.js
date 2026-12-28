// Study-specific evidence. The controlled trial has no dependency on this archive.
const renderEvidence = (() => {
  const fixed = x => Math.abs(x).toFixed(2)
  const signed = x => (x < 0 ? '−' : x > 0 ? '+' : '') + fixed(x)
  const range = ci => ci.map(signed).join(' to ')
  const percent = (n,d) => 100*n/d
  const count = n => n.toLocaleString('en-US')
  const note = (title,copy) => '<div><h3>'+title+'</h3><p>'+copy+'</p></div>'
  const pair = (...notes) => '<div class="arc-cols">'+notes.join('')+'</div>'

  function bar(label,value,explanation,limit=null) {
    return '<div class="arc-bar"><div><b>'+label+'</b><span>'+fixed(value)+'%</span></div>'+
      '<div class="arc-track" aria-hidden="true">'+(limit===null?'':'<div class="arc-cap" style="width:'+limit+'%"></div>')+
      '<i style="width:'+value+'%"></i></div><span class="arc-count">'+explanation+'</span></div>'
  }
  function legend(reach=true) {
    return '<p class="arc-legend"><span><i></i>Delivered</span>'+
      (reach?'<span><i class="arc-cap"></i>Attainable but missed</span>':'')+'<span>Full width · 100%</span></p>'
  }
  function interval(title,d,ci,domain,description) {
    const pos = n => 100*(n-domain[0])/(domain[1]-domain[0])
    return '<small>'+title+'</small><div class="arc-big">'+signed(d)+' <span>pp</span></div>'+
      '<div class="arc-axis" aria-hidden="true">'+
      [domain[0],0,domain[1]].map(n=>'<span style="left:'+pos(n)+'%">'+(n>0?'+':'')+n+'</span>').join('')+
      '<b style="left:'+pos(0)+'%"></b><i style="left:'+pos(ci[0])+'%;width:'+(pos(ci[1])-pos(ci[0]))+
      '%;--point:'+percent(d-ci[0],ci[1]-ci[0])+'%"></i></div>'+
      '<p>Paired 95% interval · '+range(ci)+' percentage points</p><p>'+description+'</p>'
  }
  function luna(record) {
    const names = {swap:'Swap',move:'Move',both:'Combined'}
    return {
      title:'Can Luna use a second operation?',
      question:'Rearrange eight letters in four actions or fewer. The combined menu adds a swap to a move. That changes which orders the worker can achieve.',
      chart:'<small>GPT-6 Luna · Weighted delivery</small>'+record.menus.map(m=>
        bar(names[m.mode],m.rate,m.passed+' / 400 sample replies · '+count(m.reachable)+' / 40,320 orders attainable',
            percent(m.reachable,40320))).join('')+legend(),
      effect:interval('Combined minus Move',record.delta,record.ci,[-5,20],
        'The predicted gain cleared five points and the interval lies above zero. The increase in reach was larger at '+
        fixed(percent(record.menus[2].reachable-record.menus[1].reachable,40320))+' points.'),
      notes:pair(note('What the bars measure','Luna tried each of 200 target orders twice per menu. The study weighted five target groups by their shares of all 40,320 orders. The raw counts describe the 1,200 sampled replies.'),
        note('Where the gain came from','Luna solved '+record.mixed[0]+' of '+record.mixed[1]+' attempts that required both operations. On targets already feasible with Move, estimated delivery fell by '+fixed(record.checks[2].value)+' points. Its exploratory 95% interval runs from '+range(record.oldCI)+' points.')),
      tests:'P1 was primary. P2 through P5 reused the same trials. P3 used a point threshold alone. Its result leaves uncertainty about losses on previously feasible orders.',
      method:'The interval uses one paired difference per target, averaging its two attempts under each menu. The study weighted the five strata by population and used a normal approximation to the stratified standard error. Each successful plan had to reach the exact order.'
    }
  }
  function order(record) {
    const model = state.model === 'smol' ? 'smol' : 'qwen'
    const name = model === 'qwen' ? 'Qwen2.5-Coder 7B' : 'SmolLM2 1.7B'
    const cap = [0,128,512].includes(Number(state.cap)) ? Number(state.cap) : 512
    $('archiveModel').value = model
    $('archiveCap').value = String(cap)
    const obs = record.observations.find(row=>row.agent===model&&row.cap===cap)
    const rates = [['mixed','Mixed'],['aligned','Aligned']].map(([key,label])=>
      bar(label,percent(obs[key],obs.pairs),obs[key]+' / '+obs.pairs+' correct choices')).join('')
    const text = cap!==512
      ? 'This setting is descriptive. The original test used 512 tokens.'
      : (model==='smol'
        ? 'Alignment cleared its threshold here. The model missed the separate test of performance above chance.'
        : 'Qwen cleared both the alignment threshold and the separate performance threshold above chance.')
    return {
      title:'Does the order of evidence matter?',
      question:'Choose the one test that catches every fault the first test missed. Aligned rows list faults in the same order. Mixed rows rearrange the labels and their values together.',
      chart:'<small>'+name+' · '+(cap?cap+' report tokens at most':'Direct choice')+'</small>'+rates+
        '<p class="arc-legend">Full width · 100% &nbsp; / &nbsp; Chance · 25%</p>',
      effect:interval('Aligned minus mixed',obs.delta,obs.ci,[-10,25],
        obs.wins+' gains, '+obs.losses+' losses and '+(obs.pairs-obs.wins-obs.losses)+' ties on the same '+obs.pairs+' menus. '+text),
      notes:pair(note('One menu, six decisions per model','Each of 384 menus appeared in two orders. Workers saw either no report or up to 128 or 512 tokens from a report for that order. Each worker then chose one letter. An early stop could leave a shorter report.'),
        note('What changed across models','At 512 tokens, both workers gained from alignment. Averaging both orders, the report changed accuracy over direct choice by '+signed(record.checks[0].value)+' points for Qwen and '+signed(record.checks[4].value)+' for SmolLM2. See the intervals below.')),
      tests:'All eight forecasts used a 512-token report allowance. Each needed at least +5 points and a positive lower endpoint. P1 was the replication test. P3 and P7 tested alignment. P2 and P6 compared average accuracy with 25%.',
      method:'Pointwise paired 95% bootstrap intervals use 10,000 draws of whole menus within eight groups defined by fault count and correct letter. Each draw preserves both orders and every allowance. The 4,608 decisions share 384 menus. Repeated inputs could reuse answers.'
    }
  }
  function shortcuts(record) {
    const {shared,new:fresh,neither} = record.cells
    const n = shared[0]+fresh[0]+neither[0]
    const raw = [1,2].map(i=>shared[i]+fresh[i]+neither[i])
    return {
      title:'Can the worker exploit two shortcuts?',
      question:'Rearrange four letters with at most three commands. Joined swaps adds two reliable sequences. One answer must survive normal execution, a lost reply and an interruption while preserving the shared preview.',
      chart:'<small>Qwen2.5-Coder 7B · Verified delivery</small>'+
        raw.map((hits,i)=>{
          const reach = shared[0]+i*fresh[0]
          return bar(i?'Joined swaps':'Single swaps',percent(hits,n),hits+' / '+n+' verified · '+reach+' / '+n+' attainable',percent(reach,n))
        }).join('')+legend(),
      effect:interval('Joined minus Single',record.delta,record.ci,[-5,6],
        'The interval includes zero. Even its upper endpoint falls below the predicted five-point gain. Both menus passed the protection checks.'),
      notes:pair(note('One gain on newly available work','Joined swaps delivered '+fresh[2]+' of '+fresh[0]+' newly attainable cases. On the '+shared[0]+' shared cases, it delivered '+shared[2]+' against '+shared[1]+' for Single. Neither menu could solve the other '+neither[0]+' cases.'),
        note('What the comparison includes','The same 40 jobs ran with 12 matched seed sets per menu. Adding operations also changed key assignments and prompt length. The worker had eight output tokens and no separate planning pass.')),
      tests:'The frozen test needed at least 24 net gains over 480 matched cases, a lower endpoint above zero and intact protections. Joined recorded '+record.wins+' gains and '+record.losses+' losses.',
      method:'The paired 95% bootstrap interval resamples 12 whole seed blocks, preserving all 40 jobs, for 10,000 draws. It describes variation across those seeds on a fixed panel. The three disturbance simulations share one reply. This view covers the primary pair of reliable menus.'
    }
  }
  function draw() {
    const id = state.study
    $('arcSelect').hidden=id!=='12D'
    document.querySelectorAll('#archiveTabs button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.study===id)))
    const record = archive[id]
    const report = ({'10D':luna,'12D':order,'13E.2':shortcuts})[id](record)
    $('arcIntro').innerHTML='<h2>'+report.title+'</h2><p>'+report.question+'</p>'
    $('arcChart').innerHTML=report.chart
    $('arcEffect').innerHTML=report.effect
    $('arcNotes').innerHTML=report.notes
    const held = record.checks.filter(c=>c.held).length
    document.querySelector('#archiveTests summary').textContent='Original forecasts · '+held+' held, '+(record.checks.length-held)+' missed'
    $('arcChecks').innerHTML='<p>'+report.tests+'</p>'+record.checks.map(c=>{
      const ci = c.ci || (c.id==='P1'?record.ci:null)
      return '<div class="arc-check"><b>'+c.id+'</b><p>'+c.claim+'</p><span class="arc-count">'+
        (c.unit==='%'?fixed(c.value):signed(c.value))+' '+c.unit+(ci?'<br>95% ['+ci.map(signed).join(', ')+']':'')+
        '</span><strong class="'+(c.held?'':'arc-miss')+'">'+(c.held?'Held':'Missed')+'</strong></div>'
    }).join('')
    const source = record.source
    $('arcRefs').innerHTML='<p>'+report.method+'</p><dl><dt>Local study folder</dt><dd>cape/'+source.directory+
      '/</dd><dt>Protocol · '+source.manifest+' · SHA-256</dt><dd>'+source.seal+'</dd><dt>results.json · SHA-256</dt><dd>'+source.results+'</dd></dl>'
  }
  document.querySelectorAll('#archiveTabs button').forEach(button=>button.onclick=()=>{
    state.study=button.dataset.study
    draw()
    sync()
  })
  $('archiveModel').onchange=()=>{state.model=$('archiveModel').value;draw();sync()}
  $('archiveCap').onchange=()=>{state.cap=Number($('archiveCap').value);draw();sync()}
  return draw
})()
