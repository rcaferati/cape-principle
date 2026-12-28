(() => {
  'use strict'
  const {compare,trace,unit,maximum,prefix,size,verify} = CapeUpgrades
  const el = id => document.getElementById(id)
  const all = selector => document.querySelectorAll(selector)
  const budget = el('budget'), agent = el('agent'), automatic = el('automatic')
  const demand = el('demand'), map = el('map')
  const fmt = n => n.toLocaleString('en-US')
  const count = n => n+(n===1?' objective':' objectives')
  const percent = n => (100*n/size).toLocaleString('en-US',{maximumFractionDigits:1})+'%'
  const limits = [['match','match'],['leadAt','lead'],['beyond','beyond']]
  const names = ['Original','Agent only','Interface only','Free search']
  let x,y,readPosition,chartWidth
  const {packets,checks} = verify()
  el('verified').textContent = 'The default comparison ran '+packets+' worst-case packets. All '+
    fmt(checks)+' checks of their costs against whole budgets agreed with the independently calculated limits.'
  for (const [i,name] of names.entries()) {
    const bar = document.createElement('div')
    bar.className = 'bar'
    bar.innerHTML = '<span class="'+(['','red','green',''][i])+'">'+name+'</span>'+
      '<div class="track" aria-hidden="true"><div class="work"></div><div class="extra"></div>'+
      '<div class="marker"></div></div><div class="calc"></div><div class="amount"></div>'
    el('bars').append(bar)
  }

  function line(x1,y1,x2,y2,color,dash='') {
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+
      '" stroke="'+color+'" stroke-dasharray="'+dash+'"/>'
  }
  function label(cx,cy,text,align='middle') {
    return '<text x="'+cx+'" y="'+cy+'" text-anchor="'+align+'">'+text+'</text>'
  }
  function drawMap() {
    const end = Number(budget.max), width = map.clientWidth
    const height = width<470 ? 260 : 300
    const left = 44, right = width-21, top = 12, bottom = height-45
    const dx = (right-left)/(end+1), dy = (bottom-top)/101
    x = b => left+(b+.5)*dx
    y = p => bottom-(p+.5)*dy
    const clamp = (n,max) => Math.max(0,Math.min(max,n))
    readPosition = (cx,cy) => [clamp(Math.floor((cx-left)/dx),end),clamp(Math.floor((bottom-cy)/dy),100)]
    chartWidth = width
    map.setAttribute('height',height)
    const svg = ['<title id="mapTitle">Which upgrade guarantees more objectives?</title><desc id="mapDesc"></desc>']
    const bands = Array.from({length:end+1},(_,b)=>compare(b,agent.valueAsNumber,0))
    svg.push('<rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(bottom-top)+'" fill="var(--agent)"/>')
    // Each filled region starts on the first integer percentage for its outcome.
    // A threshold of 101 draws no area, even when the 120-objective cap is reached.
    for (const [field,color] of [['match','tie'],['lead','tool'],['beyond','beyond']]) {
      let path = 'M'+left+' '+top
      for (let b=0;b<=end;b++) {
        if (b && bands[b][field]===bands[b-1][field]) continue
        path += 'H'+(left+b*dx).toFixed(3)+'V'+(bottom-bands[b][field]*dy).toFixed(3)
      }
      path += 'H'+right+'V'+top+'Z'
      svg.push('<path fill="var(--'+color+')" d="'+path+'"/>')
    }
    for (let p=0;p<=100;p+=25) {
      svg.push(line(left,y(p),right,y(p),'rgba(255,250,242,.4)','2 5'),label(left-6,y(p)+4,p+'%','end'))
    }
    const divisions = width<480?4:6
    for (let i=0;i<=divisions;i++) {
      const b = i*end/divisions
      svg.push(line(x(b),bottom,x(b),bottom+5,'var(--muted)'),label(x(b),bottom+20,fmt(b)))
    }
    svg.push(label((left+right)/2,height-3,'Budget per attempt'),'<g id="cursor"></g>')
    map.innerHTML = svg.join('')
    update()
  }

  function costs() {
    const n = demand.valueAsNumber, cap = unit*budget.valueAsNumber
    const {base,better,tool,bound} = trace(n,agent.valueAsNumber,automatic.valueAsNumber)
    el('d').textContent = n
    el('available').textContent = (cap<=base.total?'┊ ':'')+fmt(cap)+' inspections available'
    for (const [i,{work,extra,total}] of [base,better,tool,bound].entries()) {
      const row = el('bars').children[i]
      row.querySelector('.work').style.width = 100*work/base.total+'%'
      row.querySelector('.extra').style.width = 100*extra/base.total+'%'
      const marker = row.querySelector('.marker')
      marker.hidden = cap>base.total
      marker.style.left = Math.min(100,100*cap/base.total)+'%'
      row.querySelector('.calc').textContent = fmt(work)+' + '+fmt(extra)+' = '+fmt(total)
      row.querySelector('.amount').textContent = cap<total ? fmt(total-cap)+' short' : cap===total?'Exact fit':'Fits budget'
    }
    const savedAgent = base.total-better.total, savedTool = base.total-tool.total
    const delta = Math.abs(savedAgent-savedTool)
    const more = savedAgent>savedTool?'The agent':'The interface'
    el('reason').textContent = 'Improving the agent saves '+fmt(savedAgent)+' width '+(savedAgent===1?'check':'checks')+
      '. Improving the interface saves '+fmt(savedTool)+' setting '+(savedTool===1?'read':'reads')+'. '+
      (delta===0?'Both upgrades cost the same to run on this packet.':
        more+' saves '+fmt(delta)+' more '+(delta===1?'inspection.':'inspections.')+
        ((better.total<=cap)===(tool.total<=cap)?' Both have the same outcome at this budget.':' That difference determines which upgrade can finish this packet.'))
  }

  function verdict(b,{base,better,tool,ceiling,region}) {
    const first = Math.max(better,tool)
    const gain = first-base
    const title = region==='tie'?'Equal coverage':(region==='agent'?'Agent':'Interface')+' adds '+count(gain)
    const cap = unit*b
    el('status').textContent = 'Budget '+fmt(b)+' · '+percent(first)+' covered'
    el('lead').textContent = title
    if (region==='beyond') {
      return 'Even free search stops at '+ceiling+'. The next packet requires '+fmt((ceiling+1)**2)+
        ' setting reads, above the '+fmt(cap)+' available. The original agent with the improved interface reaches '+tool+'.'
    }
    if (region==='tie') {
      if (base===size) return 'The original system already handles all 120 objectives. Cost savings cannot increase this score.'
      if (first===size) return 'Both upgrades cover the entire set. Compare the cost of one packet below to see whether one still saves more work.'
      if (!cap) return 'With no budget for width checks, neither upgrade can guarantee a single title.'
      return 'Each upgrade covers '+count(first)+', a gain of '+gain+' over the original. Savings change the score only when another whole packet size fits.'
    }
    if (region==='agent') return 'The better search covers '+count(better)+'. Automatic preservation covers '+tool+
      '. The search improvement puts '+(better-tool)+' more '+(better-tool===1?'objective':'objectives')+' within reach.'
    return 'The improved interface covers '+count(tool)+' against '+better+' for the improved agent. '+
      (tool===ceiling?'It matches the best possible score with free search on the original interface.':
        'With free search, the original interface would allow up to '+count(ceiling)+'.')
  }

  function update() {
    const b=budget.valueAsNumber, a=agent.valueAsNumber, p=automatic.valueAsNumber
    const result=compare(b,a,p)
    const rate=10-a/10
    el('b').textContent=fmt(b)
    el('a').textContent=a+'%'
    el('p').textContent=p+'%'
    agent.setAttribute('aria-valuetext',a+' percent fewer width checks')
    automatic.setAttribute('aria-valuetext',p+' percent of settings preserved')
    el('inspections').textContent=fmt(b*unit)+' inspections · 10 per unit'
    el('checks').textContent='Worst case · 10 → '+rate+' checks per title'
    el('strategy').textContent=a===60?'The selected agent uses binary search from the first check.':
      a===0?'The selected agent uses the original linear search.':
        'The selected agent first checks '+prefix[a/10]+' '+(prefix[a/10]===1?'width':'widths')+' in order. If none fits, it switches to binary search.'
    for (const key of ['base','better','tool','ceiling']) {
      el(key).textContent=result[key]
      if (key!=='base') el(key+'Gain').textContent='+'+(result[key]-result.base)
    }
    for (const [id,field] of limits) {
      const btn=el(id), value=result[field]
      btn.disabled=value>100
      btn.querySelector('strong').textContent=btn.disabled?'Out of reach':value+'%'
      btn.setAttribute('aria-pressed',value===p)
    }
    for (const btn of all('[data-range]')) btn.setAttribute('aria-pressed',budget.max===btn.dataset.range)
    const cx=x(b), cy=y(p)
    const ink=result.region==='beyond'?'var(--paper)':'var(--ink)'
    el('cursor').innerHTML=line(cx,y(0),cx,y(100),ink,'3 4')+line(x(0),cy,x(Number(budget.max)),cy,ink,'3 4')+
      '<circle cx="'+cx+'" cy="'+cy+'" r="7" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/>'+
      '<circle cx="'+cx+'" cy="'+cy+'" r="3.3" fill="var(--ink)"/>'
    el('mapDesc').textContent='At '+b+' units and '+p+'% preservation, the interface covers '+result.tool+
      ' objectives. A '+a+'% reduction in worst-case search work covers '+result.better+'.'
    el('note').textContent=verdict(b,result)
    costs()
  }
  agent.addEventListener('input',drawMap)
  for (const input of [budget,automatic]) input.addEventListener('input',update)
  demand.addEventListener('input',costs)
  for (const [id,field] of limits) el(id).addEventListener('click',()=>{
    automatic.value=compare(budget.valueAsNumber,agent.valueAsNumber,automatic.valueAsNumber)[field]
    update()
  })
  for (const button of all('[data-range]')) button.addEventListener('click',()=>{
    budget.max=button.dataset.range
    drawMap()
  })
  for (const button of all('[data-example]')) button.addEventListener('click',()=>{
    budget.max=120
    budget.value=button.dataset.example
    agent.value=automatic.value=60
    demand.value=budget.value==='50'?25:10
    drawMap()
    el('budget').scrollIntoView({block:'start'})
  })
  function inspect(event) {
    const rect=map.getBoundingClientRect()
    const [b,p]=readPosition(event.clientX-rect.left,event.clientY-rect.top)
    if (budget.valueAsNumber===b && automatic.valueAsNumber===p) return
    budget.value=b
    automatic.value=p
    update()
  }
  map.addEventListener('pointerdown',event=>{
    if (event.button!==0 || !event.isPrimary) return
    map.setPointerCapture(event.pointerId)
    inspect(event)
  })
  map.addEventListener('pointermove',event=>{
    if (map.hasPointerCapture(event.pointerId)) inspect(event)
  })
  drawMap()
  new ResizeObserver(()=>{if (chartWidth!==map.clientWidth) drawMap()}).observe(map)
})()
