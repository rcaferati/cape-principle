(() => {
  'use strict'
  const {maximum,size,unit,compare,continuous,category,traces,keys,verify}=CapeInteraction
  const el=id=>document.getElementById(id)
  const all=selector=>document.querySelectorAll(selector)
  const budget=el('budget'), agent=el('agent'), automatic=el('automatic')
  const chart=el('chart'), demand=el('demand')
  const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})
  const signed=n=>(n<0?'−':'+')+fmt(Math.abs(n))
  const digits=n=>n===null?'—':fmt(n)
  const ids=['original','agentCount','toolCount','jointCount']
  const series=[['joint','var(--joint)'],['additive','var(--red)'],['multiplicative','var(--blue)']]
  const presets={equal:[50,60,60],default:[50,60,99],ceiling:[696,60,60]}
  const values=()=>[budget.valueAsNumber,agent.valueAsNumber,automatic.valueAsNumber]
  const headings={
    above:'Above both predictions',below:'Below both predictions',additive:'Exactly additive',
    multiplicative:'Exactly multiplicative',between:'Between the predictions',
    both:'Both predictions agree',undefined:'No baseline for a ratio'
  }
  let mode='discrete', x, y, invert, width
  const {packets,checks}=verify()
  el('verified').textContent='At 60% less search work and 99% preservation, this page ran '+packets+
    ' worst-case packets. All '+fmt(checks)+' checks against whole budgets matched the predicted limits. The cost bars run all four strategies again on the packet you choose.'
  for (const name of ['Original','Agent only','Interface only','Both']) {
    const bar=document.createElement('div')
    bar.className='bar'
    bar.innerHTML='<span>'+name+'</span><div class="track" aria-hidden="true">'+
      '<span class="work"></span><span class="extra"></span><span class="marker"></span></div>'+
      '<span class="calc"></span><span class="amount"></span>'
    el('bars').append(bar)
  }

  function costs(){
    const [b,a,p]=values(), cap=unit*b, n=demand.valueAsNumber
    const runs=traces(Array(n).fill(10),a,p)
    const max=runs.original.total
    el('d').textContent=n
    el('available').textContent=(cap<=max?'┊ ':'')+fmt(cap)+' inspections available'
    keys.forEach((key,i)=>{
      const {work,extra,total}=runs[key], row=el('bars').children[i]
      row.querySelector('.work').style.width=100*work/max+'%'
      row.querySelector('.extra').style.width=100*extra/max+'%'
      const marker=row.querySelector('.marker')
      marker.hidden=cap>max
      marker.style.left=Math.min(100,100*cap/max)+'%'
      row.querySelector('.calc').textContent=fmt(work)+' + '+fmt(extra)+' = '+fmt(total)
      row.querySelector('.amount').textContent=cap<total?fmt(total-cap)+' short':cap===total?'Exact fit':'Fits budget'
    })
    const saved=max-runs.joint.total
    el('reason').textContent='For this packet, the agent saves '+fmt(max-runs.agent.total)+
      ' width checks and the interface saves '+fmt(max-runs.tool.total)+' setting reads. Together they save '+
      fmt(saved)+(saved===1?' inspection':' inspections')+'. The savings add exactly.'+
      (runs.joint.total<=cap && Math.min(runs.agent.total,runs.tool.total)>cap?
        ' Only the combined system can guarantee this packet.':'')
  }

  function explain(r){
    const names={original:'Already covered',overlap:'Either upgrade',agent:'Agent alone suffices',
      tool:'Interface alone suffices',together:'Both required',out:'Out of reach'}
    const counts=Object.fromEntries(Object.keys(names).map(k=>[k,0]))
    let cells=''
    for(let n=1;n<=size;n++){
      const group=category(r,n)
      counts[group]++
      cells+='<span class="cell-'+group+'"></span>'
    }
    el('strip').innerHTML=cells
    const labels=Object.keys(names).filter(k=>counts[k])
    el('strip').setAttribute('aria-label',labels.map(k=>names[k]+' '+counts[k]).join(', '))
    el('legend').innerHTML=labels.map(k=>'<span><i class="cell-'+k+'"></i>'+names[k]+' · '+counts[k]+'</span>').join('')
    el('balance').textContent=r.together+' − '+r.overlap+' = '+(r.interaction?signed(r.interaction):'0')
    const only=r.together===0?'No new packet size requires both upgrades.':
      r.together===1?'Only size '+r.joint+' needs both upgrades.':
      'Sizes '+(Math.max(r.agent,r.tool)+1)+'–'+r.joint+' require both upgrades ('+r.together+').'
    const shared=r.overlap===0?'The separate gains have no overlap.':
      r.overlap===1?'Adding the separate gains counts size '+(r.original+1)+' twice.':
      'Adding the separate gains counts sizes '+(r.original+1)+'–'+Math.min(r.agent,r.tool)+' twice ('+r.overlap+').'
    el('explanation').textContent=only+' '+shared+' The difference is the gain above or below addition.'
  }

  function summary(r,b,a,p) {
    const ideal=mode==='continuous'
    const relation=ideal ? !b?'undefined':a&&p?'above':'both' : r.relation
    const gap=r.joint-r.additive
    el('status').textContent=ideal?'Continuous capacity':'Joint coverage · '+fmt(r.joint/size*100)+'%'
    el('verdict').textContent=headings[relation]
    if (relation==='undefined') return 'Original coverage is zero, so there is no relative gain to multiply. Adding the gains predicts '+fmt(r.additive)+'. Together the upgrades reach '+fmt(r.joint)+'.'
    if (ideal) return a&&p?
      'Without rounding or the 120-size limit, each upgrade increases the relative benefit of the other. Values here are theoretical packet sizes. The two sections below still use whole packets.':
      'One or both upgrades are off, so both predictions coincide. The two sections below still use whole packets.'
    if (r.multiplicative>size || r.additive>size)
      return 'Only 120 packet sizes exist. The '+(r.additive>size?'two predictions exceed':'multiplicative prediction exceeds')+
        ' that ceiling. The chart shows the raw predictions so the limit stays visible.'
    if (r.original===size) return 'All 120 objectives already fit. The upgrades can still save work on each packet.'
    const initial=r.agent-r.original, after=r.joint-r.tool
    return 'The agent upgrade adds '+initial+(initial===1?' objective':' objectives')+' on the original interface and '+after+
      ' on the improved one. '+(gap===0?'Its absolute gain stays the same.':
        'That puts the combined result '+Math.abs(gap)+(Math.abs(gap)===1?' objective ':' objectives ')+
        (gap>0?'above':'below')+' the additive prediction.')
  }

  function line(x1,y1,x2,y2,stroke,dash=''){
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+
      '" stroke="'+stroke+'" stroke-dasharray="'+dash+'"/>'
  }
  function label(cx,cy,text,anchor='middle'){
    return '<text x="'+cx+'" y="'+cy+'" text-anchor="'+anchor+'">'+text+'</text>'
  }
  function draw(){
    const [b,a]=values(), ideal=mode==='continuous'
    width=chart.clientWidth
    const height=width<460?245:292, top=14, bottom=height-45, left=width<460?42:50, right=width-23
    const data=Array.from({length:101},(_,p)=>(ideal?continuous:compare)(b,a,p))
    const end=data[100]
    const peak=Math.max(1,end.joint,end.additive,end.multiplicative||0)
    const step=[1,2,5,10,20,25,30,40,50,100,200,250,500,1000].find(v=>peak<=6*v)
    const ticks=Math.max(2,Math.ceil(peak/step))
    x=p=>left+(right-left)*p/100
    y=n=>bottom-(bottom-top)*n/(ticks*step)
    invert=cx=>Math.min(100,Math.max(0,Math.round(100*(cx-left)/(right-left))))
    chart.setAttribute('height',height)
    const svg=['<desc id="description"></desc>']
    for(let i=0;i<=ticks;i++){
      const ty=y(i*step)
      svg.push(line(left,ty,right,ty,'var(--line)'),label(left-7,ty+4,fmt(i*step),'end'))
    }
    for(let p=0;p<=100;p+=width<460?25:20){
      svg.push(line(x(p),bottom,x(p),bottom+5,'var(--muted)'),label(x(p),bottom+19,p+'%'))
    }
    svg.push(label((left+right)/2,height-3,'Automatic preservation'))
    if (!ideal && peak>size) svg.push(line(left,y(size),right,y(size),'var(--muted)','2 4'))
    // A step starts at its first affordable whole percentage. Do not round forecasts.
    for (const [index,[key,color]] of series.entries()) {
      if (data[0][key]===null) continue
      let path='M'+left+' '+y(data[0][key])
      for(let p=1;p<=100;p++){
        if (!ideal && data[p][key]===data[p-1][key]) continue
        path+=(ideal?'L':'H')+x(p).toFixed(2)+(ideal?' ':'V')+y(data[p][key]).toFixed(2)
      }
      path+='H'+right
      svg.push('<path d="'+path+'" fill="none" stroke="'+color+'" stroke-width="'+[3,2,2][index]+
        '" stroke-dasharray="'+['','7 4','2 3'][index]+'" stroke-linejoin="round"/>')
    }
    svg.push('<g id="cursor"></g>')
    chart.innerHTML=svg.join('')
    update()
  }

  function update(){
    const [b,a,p]=values(), actual=compare(b,a,p), ideal=mode==='continuous'
    const r=ideal?continuous(b,a,p):actual
    el('b').textContent=fmt(b)
    el('a').textContent=a+'%'
    el('p').textContent=p+'%'
    agent.setAttribute('aria-valuetext',a+' percent fewer width checks')
    automatic.setAttribute('aria-valuetext',p+' percent of settings preserved')
    el('inspections').textContent=fmt(unit*b)+' inspections'
    el('checks').textContent='Worst case · 10 → '+(10-a/10)+' checks per title'
    el('plotHeading').textContent=ideal?'Combined capacity':'Combined coverage'
    el('axis').textContent=ideal?'Uncapped packet size':'Objectives guaranteed'
    el('metric').textContent=ideal?'Capacity':'Covered'
    el('modeNote').textContent=ideal?
      'Idealized packet sizes, allowing fractions and removing the ceiling of 120. Numbers are rounded for display.':
      'Each packet size from 1 to 120 is one objective. A size counts if every possible input fits the budget.'
    keys.forEach((key,i)=>{
      el(ids[i]).textContent=fmt(r[key])
      if(i)el(key+'Gain').textContent=signed(r[key]-r.original)
    })
    el('actual').textContent=fmt(r.joint)
    el('additive').textContent=fmt(r.additive)
    el('multiplicative').textContent=digits(r.multiplicative)
    if (ideal) {
      el('sum').textContent='A + I − O ≈ '+fmt(r.additive)
      el('product').textContent=r.original?'A × I / O ≈ '+fmt(r.multiplicative):'Zero baseline'
    } else {
      el('sum').textContent=r.agent+' + '+r.tool+' − '+r.original+' = '+r.additive
      el('product').textContent=r.original?r.agent+' × '+r.tool+' / '+r.original+
        (Number.isInteger(r.multiplicative)?' = ':' ≈ ')+fmt(r.multiplicative):'Zero baseline'
    }
    el('note').textContent=summary(r,b,a,p)
    const symbols=['<circle r="6"/>','<rect x="-4" y="-4" width="8" height="8"/>','<path d="M0 -4L4 0 0 4 -4 0Z"/>']
    el('cursor').innerHTML=line(x(p),14,x(p),y(0),'var(--muted)','3 4')+
      series.map(([key,color],i)=>r[key]===null?'':'<g transform="translate('+x(p)+' '+y(r[key])+
        ')" fill="'+color+'" stroke="var(--paper)">'+symbols[i]+'</g>').join('')
    el('description').textContent='At '+p+'% preservation both upgrades reach '+fmt(r.joint)+
      '. Addition predicts '+fmt(r.additive)+'. Multiplication '+(r.original?'predicts '+fmt(r.multiplicative):'is undefined')+'.'
    for(const btn of all('[data-view]'))btn.setAttribute('aria-pressed',btn.dataset.view===mode)
    for(const btn of all('[data-example]'))btn.setAttribute('aria-pressed',!ideal && b===29 && a===60 && p===Number(btn.dataset.example))
    for(const btn of all('[data-preset]'))btn.setAttribute('aria-pressed',!ideal && presets[btn.dataset.preset].join()===values().join())
    explain(actual)
    costs()
  }
  function select([b,a,p]){
    mode='discrete'
    el('full').checked=b>120
    budget.max=b>120?maximum:120
    budget.value=b
    agent.value=a
    automatic.value=p
    demand.value=Math.max(1,compare(b,a,p).joint)
    draw()
  }
  for (const btn of all('[data-example]'))btn.addEventListener('click',()=>select([29,60,Number(btn.dataset.example)]))
  for (const btn of all('[data-preset]'))btn.addEventListener('click',()=>select(presets[btn.dataset.preset]))
  for (const btn of all('[data-view]'))btn.addEventListener('click',()=>{mode=btn.dataset.view;draw()})
  for(const input of [budget,agent])input.addEventListener('input',draw)
  automatic.addEventListener('input',update)
  demand.addEventListener('input',costs)
  el('full').addEventListener('change',()=>{
    budget.max=el('full').checked?maximum:120
    draw()
  })
  function inspect(event){
    const p=invert(event.clientX-chart.getBoundingClientRect().left)
    if (automatic.valueAsNumber===p) return
    automatic.value=p
    update()
  }
  chart.addEventListener('pointerdown',event=>{
    if(event.button!==0 || !event.isPrimary) return
    chart.setPointerCapture(event.pointerId)
    inspect(event)
  })
  chart.addEventListener('pointermove',event=>{
    if(chart.hasPointerCapture(event.pointerId))inspect(event)
  })
  draw()
  new ResizeObserver(()=>{if(width!==chart.clientWidth)draw()}).observe(chart)
})()
