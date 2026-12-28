(() => {
  'use strict'
  const {size,units,agents,probes,experiment} = CapeCrossover
  const {curves,trials,maximum,checks} = experiment()
  const el = id => document.getElementById(id)
  const all = selector => document.querySelectorAll(selector)
  const budget = el('budget'), demand = el('demand'), chart = el('curve')
  const names = {c:'Constant',q:'Quadratic'}
  const protocol = code => names[code].toLowerCase()
  const number = n => n.toLocaleString('en-US',{maximumFractionDigits:1})
  const percent = n => number(n/size*100)+'%'
  const letters = ['A','B']
  const colors = ['var(--red)','var(--green)']
  const zoom = 130
  let pair = 'cq', x, y, invert
  const series = (i,code=pair) => curves[agents[i]][protocol(code[i])]
  const difference = (b,code=pair) => series(0,code)[b]-series(1,code)[b]
  const crossover = curves.linear.constant.findIndex((_,b) => difference(b,'cq')>0)

  for (const button of all('[data-pair]')) {
    const code = button.dataset.pair
    button.innerHTML = agents.map((agent,i) => '<span>'+names[code[i]]+
      '<strong class="'+agent+'"></strong></span>').join('')
    button.addEventListener('click',() => { pair = code; drawChart() })
  }
  for (const agent of agents) {
    const row = document.createElement('div')
    row.className = 'bar'
    row.innerHTML = '<div class="'+agent+'"></div><div class="track" aria-hidden="true">'+
      '<div class="work"></div><div class="extra"></div></div>'+
      '<div class="calc"></div><div class="amount"></div>'
    el('bars').append(row)
  }

  function line(x1,y1,x2,y2,stroke,dash='') {
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+
      '" stroke="'+stroke+'" stroke-dasharray="'+dash+'"/>'
  }
  function label(cx,cy,content,anchor='middle') {
    return '<text x="'+cx+'" y="'+cy+'" text-anchor="'+anchor+'">'+content+'</text>'
  }
  function drawChart() {
    const limit = Number(budget.max)
    const width = chart.clientWidth, height = width<460 ? 252 : 290
    const left = 42, right = width-22, top = 15, bottom = height-45
    x = b => left+(right-left)*b/limit
    y = n => bottom-(bottom-top)*n/size
    invert = cx => Math.min(limit,Math.max(0,Math.round((cx-left)*limit/(right-left))))
    chart.setAttribute('height',height)
    const svg = ['<title id="chartTitle">Coverage by budget for both search strategies</title><desc id="chartDesc"></desc>']
    for (let n=0; n<=size; n+=30) {
      svg.push(line(left,y(n),right,y(n),'var(--line)'),label(left-8,y(n)+4,percent(n),'end'))
    }
    const step = limit===zoom ? (width<480?30:20) : (width<480?390:260)
    for (let t=0; t<=limit; t+=step) {
      svg.push(line(x(t),bottom,x(t),bottom+5,'var(--muted)'),label(x(t),bottom+20,number(t)))
    }
    svg.push(label((left+right)/2,height-3,'Budget per attempt'))
    // Use actual integer thresholds. A single neutral line marks a shared ceiling.
    const saturated = Math.max(series(0).indexOf(size),series(1).indexOf(size))
    for (const i of [0,1]) {
      const points = series(i)
      let path = 'M'+left+' '+bottom
      for (let b=1;b<=Math.min(limit,saturated);b++) {
        if (points[b]!==points[b-1]) path += 'H'+x(b)+'V'+y(points[b])
      }
      path += 'H'+x(Math.min(limit,saturated))
      svg.push('<path d="'+path+'" fill="none" stroke="'+colors[i]+'" stroke-width="2.2" stroke-linejoin="round"/>')
    }
    if (saturated<limit) svg.push(line(x(saturated),top,right,top,'var(--muted)'))
    svg.push('<g id="cursor"></g>')
    if (limit===zoom && pair==='cq') {
      const cx = x(crossover), cy = y(63)
      svg.push(line(cx,y(series(0)[crossover])-9,cx,cy+6,'var(--muted)','2 3'))
      svg.push('<rect x="'+(cx-48)+'" y="'+(cy-12)+'" width="96" height="16" fill="var(--paper)"/>')
      svg.push(label(cx,cy,'A leads at '+crossover))
    }
    chart.innerHTML = svg.join('')
    update()
  }

  function explain(b,aCount,bCount) {
    const gap = aCount-bCount
    const noun = Math.abs(gap)===1 ? ' objective' : ' objectives'
    el('lead').textContent = gap===0 ? 'Equal coverage' :
      (gap>0?'A':'B')+' leads by '+Math.abs(gap)+noun
    el('status').textContent = (gap>0?'Ranking reversed':'At this budget')+' · '+number(b)+(b===1?' unit':' units')
    if (aCount===size && bCount===size) return 'Both agents cover all 120 objectives. The score has reached its ceiling even though the agents still spend different amounts of work.'
    if (!aCount && !bCount) return 'Neither agent has enough budget to guarantee even one title with these interfaces.'
    if (pair==='cc' || pair==='qq') return 'Both agents copy the same settings for each packet. B saves six checks per title in the worst case. On either shared interface B always matches or beats A.'
    if (pair==='qc') {
      if (gap>0) return 'For small packets, A copies fewer than 100 settings. That saving outweighs its slower search here. B draws level at 13 units and takes the lead at 14.'
      if (gap===0) return 'Both can guarantee seven titles. One more budget unit puts B ahead with its fixed overhead.'
      return 'B has the faster search and pays a fixed cost. A must copy more settings as the packet grows. Swap their interfaces to isolate the effect.'
    }
    if (gap<0) return 'A must copy 100 settings before it can finish any packet. At small sizes, B copies fewer settings and needs fewer width checks. A first pulls ahead at 24 units.'
    if (gap===0) return 'Both agents guarantee '+aCount+' titles. A needs 24 units for 14 titles. B needs 25.2, so A will pull ahead at 24.'
    if (b===crossover) return 'A can guarantee 14 titles for 240 inspections. B needs 252 for the same packet. This is the first whole budget at which A wins with constant overhead.'
    if (aCount===size) return 'A has reached all 120 objectives. B reaches the same ceiling at 1,488 units. Beyond that point this set of objectives cannot distinguish their performance.'
    const shared = difference(b,'cc')<0 && difference(b,'qq')<0
    const opening = shared ? 'B wins on both shared interfaces. ' : 'B never loses on a shared interface. '
    return opening + (aCount===2*bCount ? 'Here A covers twice as many objectives because B spends more of its budget copying settings.' :
      'Here the extra settings B must copy outweigh its advantage of six checks per title.')
  }

  function costs() {
    const d = demand.valueAsNumber, cap = budget.valueAsNumber*units
    const values = agents.map((agent,i) => trials[agent][protocol(pair[i])][d-1])
    const max = Math.max(...values.map(v=>v.total))
    el('d').textContent = d
    el('costLimit').textContent = 'Available · '+number(cap)+' inspections'
    values.forEach(({work,extra,total},i) => {
      const row = el('bars').children[i]
      row.children[0].textContent = letters[i]+' · '+names[pair[i]]
      row.querySelector('.work').style.width = 100*work/max+'%'
      row.querySelector('.extra').style.width = 100*extra/max+'%'
      row.querySelector('.calc').textContent = number(work)+' + '+number(extra)+' = '+number(total)
      row.querySelector('.amount').textContent = total<=cap ? 'Fits budget' : number(total-cap)+' short'
    })
    const workGap = values[0].work-values[1].work
    const saved = values[1].extra-values[0].extra
    const delta = saved-workGap
    const overhead = saved===0 ? 'Both copy the same number of settings.' :
      'A copies '+number(Math.abs(saved))+(saved>0?' fewer':' more')+' settings than B.'
    el('reason').textContent = 'B saves '+number(workGap)+' width checks. '+overhead+' '+
      (delta===0 ? 'Their costs are equal.' : (delta>0?'A':'B')+' therefore needs '+number(Math.abs(delta))+
        (Math.abs(delta)===1?' fewer inspection':' fewer inspections')+' overall.')
  }

  function update() {
    const b = budget.valueAsNumber
    const aCount = series(0)[b], bCount = series(1)[b]
    el('b').textContent = number(b)
    el('limit').textContent = number(Number(budget.max))
    for (const button of all('[data-b]')) button.setAttribute('aria-pressed', Number(button.dataset.b)===b)
    for (const button of all('[data-range]')) button.setAttribute('aria-pressed',button.dataset.range===budget.max)
    for (const button of all('[data-pair]')) {
      const code = button.dataset.pair
      const labels = agents.map((agent,i) => {
        const count = series(i,code)[b]
        button.querySelector('.'+agent).textContent = count
        return 'Agent '+letters[i]+', '+names[code[i]]+', '+count+' objectives'
      })
      button.setAttribute('aria-label',labels.join('. '))
      button.setAttribute('aria-pressed',code===pair)
    }
    el('aScore').textContent = percent(aCount)
    el('bScore').textContent = percent(bCount)
    const cx = x(b), cy = y(bCount)
    el('cursor').innerHTML = line(cx,y(0),cx,y(size),'var(--muted)','4 4')+
      '<circle cx="'+cx+'" cy="'+y(aCount)+'" r="'+(Math.abs(aCount-bCount)<5?7:5)+'" fill="var(--red)"/>'+
      '<path transform="translate('+cx+' '+cy+')" d="M0 -6L6 0 0 6 -6 0Z" fill="var(--green)" stroke="var(--paper)"/>'
    el('chartDesc').textContent = 'At '+b+' units, A with '+protocol(pair[0])+' overhead covers '+aCount+
      ' of 120 objectives. B with '+protocol(pair[1])+' overhead covers '+bCount+'.'
    el('note').textContent = explain(b,aCount,bCount)
    costs()
  }

  function trace() {
    const first = el('first').valueAsNumber-1
    el('fit').textContent = first===10?'None':first+1
    el('first').setAttribute('aria-valuetext',el('fit').textContent)
    const paths = agents.map(agent=>probes(agent,first))
    el('trace').innerHTML = ['Width','A · Step','B · Step'].map((name,i) => {
      const cells = Array.from({length:10},(_,w) => {
        if (!i) return '<span class="'+(w>=first?'fit':'')+'">'+(w+1)+'</span>'
        const order = paths[i-1].indexOf(w)+1
        return order ? '<span class="used">'+order+'</span>' : '<span>·</span>'
      })
      return '<div class="traceRow">'+name+cells.join('')+'</div>'
    }).join('')
    el('pathNote').textContent = 'A checks '+paths[0].map(w=>w+1).join(' → ')+'. B checks '+
      paths[1].map(w=>w+1).join(' → ')+'. Three yes-or-no checks can distinguish at most eight answers. B needs at most four to distinguish all eleven.'
  }

  budget.addEventListener('input',update)
  demand.addEventListener('input',costs)
  el('first').addEventListener('input',trace)
  for (const button of all('[data-b]')) button.addEventListener('click',() => {
    budget.max = Number(button.dataset.b)>zoom ? maximum : zoom
    budget.value = button.dataset.b
    drawChart()
  })
  for (const button of all('[data-range]')) button.addEventListener('click',() => {
    budget.max = button.dataset.range
    drawChart()
  })
  function inspect(event) {
    budget.value = invert(event.clientX-chart.getBoundingClientRect().left)
    update()
  }
  chart.addEventListener('pointerdown',event=>{
    if (event.button!==0 || !event.isPrimary) return
    chart.setPointerCapture(event.pointerId)
    inspect(event)
  })
  chart.addEventListener('pointermove',event=>{
    if (chart.hasPointerCapture(event.pointerId)) inspect(event)
  })
  el('verified').textContent = 'This page executed 480 worst-case packets. All '+number(checks)+
    ' comparisons of those costs with integer budgets agree with the independently calculated coverage limits.'
  trace()
  drawChart()
  new ResizeObserver(drawChart).observe(chart.parentElement)
})()
