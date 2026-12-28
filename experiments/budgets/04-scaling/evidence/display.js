(() => {
  'use strict'
  const {models, ticks, objectives, experiment} = CapeScaling
  const {curves, traces, maximum, comparisons} = experiment()
  const el = id => document.getElementById(id)
  const budget = el('budget'), demand = el('demand'), chart = el('curve')
  const format = x => x.toLocaleString('en-US', {maximumFractionDigits: 1})
  const percent = n => format(100 * n / objectives) + '%'
  const symbols = ['●', '◆', '■', '▲']
  const narrow = 240
  let animation = 0, X, Y, invert, pointer

  for (const [i,m] of models.entries()) {
    const score = document.createElement('div')
    score.className = 'result'
    score.style.setProperty('--series', 'var(--' + m.id + ')')
    score.innerHTML =
      '<div class="pair"><span class="name"><span aria-hidden="true" class="symbol">' + symbols[i] + '</span>' +
      m.name + '</span><span class="percent"></span></div>' +
      '<div class="pair sub"><span class="formula">H = ' + m.formula + '</span><span class="count"></span></div>'
    el('scores').append(score)
    const bar = document.createElement('div')
    bar.className = 'barrow'
    bar.innerHTML = '<span>' + m.name + '</span><div class="track" aria-hidden="true">' +
      '<div class="work"></div><div class="extra"></div><div class="budget-line"></div></div>' +
      '<span class="total"></span><span class="status"></span>'
    el('bars').append(bar)
  }

  function line(x1,y1,x2,y2,color,dash='') {
    return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+
      '" stroke="'+color+'" stroke-dasharray="'+dash+'"/>'
  }
  function text(x,y,value,align='middle') {
    return '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'">'+value+'</text>'
  }
  const markers = [
    '<circle r="5"/>','<path d="M0 -7L7 0 0 7 -7 0Z"/>',
    '<rect x="-5" y="-5" width="10" height="10"/>','<path d="M0 -7L7 5H-7Z"/>'
  ]

  function axes() {
    const width = chart.clientWidth, height = width < 470 ? 263 : 326
    const left = 43, right = width - 21, bottom = height - 48, top = 21
    const limit = Number(budget.max)
    X = b => left + (right - left) * b / limit
    Y = n => bottom - (bottom - top) * n / objectives
    invert = x => Math.max(0, Math.min(limit, Math.round((x - left) * limit / (right - left))))
    chart.setAttribute('height',height)
    const svg = ['<title id="chartTitle">Objective coverage for four overhead models</title>',
      '<desc id="chartDesc"></desc>']
    for (let n=0; n<=objectives; n+=30) {
      svg.push(line(left,Y(n),right,Y(n),'var(--line)'))
      svg.push(text(left-8,Y(n)+4,percent(n),'end'))
    }
    const divisions = width < 510 ? 4 : (limit === narrow ? 8 : 6)
    for (let i=0; i<=divisions; i++) {
      const b = i * limit / divisions, x = X(b)
      svg.push(line(x,bottom,x,bottom+5,'var(--muted)'))
      svg.push(text(x,bottom+21,format(b)))
    }
    svg.push(text((left+right)/2,height-3,'Budget per attempt'))
    // Draw exact steps at the first integer budget where each new objective fits.
    // When curves meet the ceiling, one neutral line represents the shared plateau.
    for (const m of models) {
      const curve = curves[m.id]
      const end = Math.min(curve.indexOf(objectives),limit)
      let path = 'M'+left+' '+bottom
      for (let b=1; b<=end; b++) {
        if (curve[b] !== curve[b-1]) path += 'H'+X(b)+'V'+Y(curve[b])
      }
      path += 'H'+X(end)
      svg.push('<path fill="none" d="'+path+'" stroke="var(--'+m.id+')" stroke-width="2.25" stroke-linejoin="round"/>')
    }
    const first = curves.constant.indexOf(objectives), second = curves.affine.indexOf(objectives)
    svg.push('<path d="M'+X(first)+' '+top+'H'+X(second)+'" stroke="var(--constant)" stroke-width="2"/>')
    svg.push('<path d="M'+X(second)+' '+top+'H'+right+'" stroke="var(--muted)" stroke-width="2"/>')
    if (limit === narrow && width > 445) {
      svg.push(line(X(20),Y(10)-6,X(20),Y(48),'var(--muted)','2 3'))
      svg.push(text(X(20),Y(48)-7,'Tie · 20'))
    }
    svg.push('<g id="focus"></g>')
    chart.innerHTML = svg.join('')
    draw()
  }

  function message(b) {
    if (b === 0) return 'With no inspections available, even the smallest objective is out of reach.'
    if (b === 1) return 'The cheapest objective costs 1.1 units. The first result appears at a budget of 2.'
    if (b === 20) return 'A four-way tie. The tenth objective costs 10 units of work and 10 of overhead in every interface. Raise the budget to see where they diverge.'
    if (b < 20) return 'Below 10 records, the quadratic protocol requires the fewest settings. The ranking can reverse as objectives get larger.'
    if (b === 120) return 'At 20 units, all four interfaces covered 10 objectives. Giving the same agent 100 more units unlocks 100 more objectives with constant overhead, 66 with affine, 50 with proportional and 20 with quadratic.'
    if (b === maximum) return 'All four cover the full set. Constant overhead reached this point at 130 units. Quadratic overhead needed 1,560, exactly 12 times as much.'
    if (b >= narrow) return 'Only the quadratic interface still has objectives out of reach. It needs ' +
      format(maximum - b) + ' more budget units to cover all 120.'
    if (b >= 185) return 'The constant and affine interfaces cover all 120 objectives. The proportional interface reaches that point at 240 units.'
    if (b >= 130) return 'The constant interface now covers the full set. Its plateau reflects the size of this experiment. The next interface to reach full coverage is affine, at 185 units.'
    const gap = curves.constant[b] - curves.quadratic[b]
    return 'At this budget the agent covers ' + gap + ' more ' + (gap === 1 ? 'objective' : 'objectives') +
      ' with constant overhead than with quadratic overhead. Its review procedure is identical in both.'
  }

  function showCost(b) {
    const d = demand.valueAsNumber
    el('d').textContent = d
    const costs = models.map(m => traces[m.id][d-1].total / ticks)
    const span = Math.max(...costs,b)
    el('budgetKey').textContent = '┊ Budget ' + format(b) + ' units'
    for (const [i,total] of costs.entries()) {
      const bar = el('bars').children[i]
      const extra = traces[models[i].id][d-1].overhead / ticks
      bar.querySelector('.work').style.width = 100*d/span + '%'
      bar.querySelector('.extra').style.width = 100*extra/span + '%'
      bar.querySelector('.budget-line').style.left = 100*b/span + '%'
      bar.querySelector('.total').textContent = format(total)
      const status = bar.querySelector('.status')
      status.classList.toggle('fits',total<=b)
      status.textContent = total <= b ? 'Fits' : format(total-b) + ' short'
      bar.setAttribute('aria-label', models[i].name + ', ' + d + ' objective units and ' +
        format(extra) + ' overhead, ' + format(total) + ' total. ' + status.textContent)
    }
    const fitCount = costs.filter(c => c <= b).length
    const lead = d === 10 ? 'All four protocols cost 20 units here.' :
      'The ' + (d < 10 ? 'quadratic' : 'constant') + ' protocol costs the least here.'
    el('sentence').textContent = lead + ' ' + fitCount + ' of 4 fit the current budget. ' +
      'To cover this objective in every interface, the minimum whole-unit budget is ' + format(Math.ceil(Math.max(...costs))) + '.'
  }
  function draw() {
    const b = budget.valueAsNumber
    el('b').textContent = format(b)
    budget.setAttribute('aria-valuetext',format(b)+' budget units')
    el('limit').textContent = format(Number(budget.max))
    el('at').textContent = 'B = ' + format(b)
    const focus = [line(X(b),Y(0),X(b),Y(objectives),'var(--ink)','3 3')]
    const labels = [], groups = new Map()
    for (const [i,m] of models.entries()) {
      const n = curves[m.id][b]
      const score = el('scores').children[i]
      score.querySelector('.percent').textContent = percent(n)
      score.querySelector('.count').textContent = n + ' of ' + objectives
      labels.push(m.name + ' ' + n)
      if (!groups.has(n)) groups.set(n, [])
      groups.get(n).push(i)
    }
    for (const [n,series] of groups) {
      const one = series.length === 1
      const fill = one ? 'var(--'+models[series[0]].id+')' : 'var(--ink)'
      focus.push('<g transform="translate('+X(b)+' '+Y(n)+')" fill="'+fill+'" stroke="var(--paper)" stroke-width="1.4">'+
        (one ? markers[series[0]] : '<circle r="6"/>')+'</g>')
    }
    el('focus').innerHTML = focus.join('')
    el('chartDesc').textContent = 'Budget '+b+'. Objectives guaranteed out of 120. '+labels.join(', ')+'.'
    if (!animation) el('accessible').textContent = el('chartDesc').textContent
    el('note').textContent = message(b)
    for (const btn of document.querySelectorAll('[data-b]')) btn.setAttribute('aria-current',String(Number(btn.dataset.b)===b))
    showCost(b)
  }
  function stop() {
    cancelAnimationFrame(animation)
    animation = 0
    el('play').textContent = '▶ Play'
    el('play').setAttribute('aria-pressed','false')
  }
  function range(limit) {
    stop()
    budget.max = limit
    for (const btn of document.querySelectorAll('[data-range]')) btn.setAttribute('aria-pressed',String(Number(btn.dataset.range)===limit))
    axes()
  }
  budget.oninput = () => { stop(); draw() }
  demand.oninput = () => showCost(budget.valueAsNumber)
  for (const button of document.querySelectorAll('[data-range]')) button.onclick = () => range(Number(button.dataset.range))
  for (const button of document.querySelectorAll('[data-b]')) button.onclick = () => {
    const amount = Number(button.dataset.b)
    range(amount > narrow ? maximum : narrow)
    budget.value = amount
    draw()
  }
  el('play').onclick = () => {
    if (animation) { stop(); draw(); return }
    const end = Number(budget.max), start = performance.now()
    const from = budget.valueAsNumber >= end || budget.valueAsNumber === 120 ? 0 : budget.valueAsNumber
    el('play').textContent = 'Ⅱ Pause'
    el('play').setAttribute('aria-pressed','true')
    let last = -1
    function frame(now) {
      const t = Math.max(0, Math.min(1,(now-start)/10000))
      const b = Math.round(from + (end-from)*t)
      if (t === 1) stop()
      else animation = requestAnimationFrame(frame)
      if (b !== last || !animation) { budget.value = b; draw(); last = b }
    }
    animation = requestAnimationFrame(frame)
  }
  function move(event) {
    budget.value = invert(event.clientX - chart.getBoundingClientRect().left)
    draw()
  }
  chart.onpointerdown = event => {
    stop()
    pointer = event.pointerId
    chart.setPointerCapture(pointer)
    move(event)
  }
  chart.onpointermove = event => { if (event.pointerId === pointer) move(event) }
  chart.onlostpointercapture = () => { pointer = undefined }
  el('verified').textContent = 'The simulation counted the inspections for all 480 objective and interface pairs. It then compared those counts with the formula at 1,561 integer budgets. All ' + format(comparisons) + ' checks matched.'
  let width = 0
  new ResizeObserver(() => {
    if (chart.clientWidth !== width) { width = chart.clientWidth; axes() }
  }).observe(chart)
  axes()
})()
