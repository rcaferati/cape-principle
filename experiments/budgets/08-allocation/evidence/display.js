(() => {
  'use strict'
  const {optimize,prices,trace,size,unit} = CapeAllocation
  const el = id=>document.getElementById(id)
  const put = (id,text)=>{el(id).textContent=text}
  const format = n=>n.toLocaleString('en-US')
  const count = (n,word)=>format(n)+' '+word+(n===1?'':'s')
  const percent = k=>(100*k/size).toFixed(1)+'%'
  const split = el('split'), chart = el('chart')
  let data, oneMore = true, scale
  const bestX = ()=>data.cheapest.plans[0].agent
  const divided = (a,t,max)=>'<span class="stack" aria-hidden="true">'+
    '<span class="agent" style="width:'+100*a/max+'%"></span>'+
    '<span class="tool" style="width:'+100*t/max+'%"></span></span>'

  function ranges(xs) {
    const groups = []
    for (const x of xs) {
      const last = groups.at(-1)
      if (last && last[1]===x-1) last[1]=x
      else groups.push([x,x])
    }
    return groups
  }
  const describe = xs=>ranges(xs).map(([a,b])=>a===b?a:a+'–'+b).join(', ')

  function draw() {
    const {U,rows,winners,peak} = data
    const picked = rows[split.valueAsNumber]
    const w = chart.clientWidth, h = chart.clientHeight
    if (!w || !h) return
    const left=35, right=w-18, top=14, bottom=h-47
    const low = Math.min(...rows.map(row=>row.k))
    const step = [1,2,5,10,20,25,30].find(v=>v>=Math.max(1,(peak-low)/5))
    let min=Math.max(0,Math.floor(low/step)*step),max=Math.min(size,Math.ceil(peak/step)*step)
    if (max-min<4) {
      min=Math.min(size-4,Math.max(0,min-1))
      max=Math.max(min+4,max)
    }
    const X = x=>U?left+(right-left)*x/U:(left+right)/2
    const Y = y=>bottom-(y-min)*(bottom-top)/(max-min)
    scale = {left,right}
    const text=(x,y,t,align='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'">'+t+'</text>'
    let svg='<desc id="desc">Agent credits from 0 to '+U+'. Maximum '+peak+' sizes at '+describe(winners)+
      ' agent credits. Selected '+picked.x+' credits for '+picked.k+' sizes.</desc>'
    for (let v=min;v<=max;v+=step) {
      svg+='<path class="grid" d="M'+left+' '+Y(v)+'H'+right+'"/>'+text(left-9,Y(v)+4,v,'end')
    }
    const ticks=Math.min(U,w<410?4:w<560?5:10)
    for (let i=0;i<=ticks;i++) {
      const value = ticks?Math.round(i*U/ticks):0
      svg+=text(X(value),bottom+18,value)
    }
    svg+=text((left+right)/2,h-5,'Credits to agent')
    let curve='M'+X(0)+' '+Y(rows[0].k)
    for (let x=1;x<=U;x++) if (rows[x].k!==rows[x-1].k) {
      curve+='H'+X(x-.5)+'V'+Y(rows[x].k)
    }
    curve+='H'+X(U)
    svg+='<path d="'+curve+'V'+bottom+'H'+X(0)+'Z" fill="var(--tie)" opacity=".53"/>'+
      '<path class="curve" d="'+curve+'"/>'
    for (const [a,b] of ranges(winners)) {
      svg+='<rect class="win" x="'+(X(a)-3.5)+'" y="'+(Y(peak)-3.5)+'" width="'+(X(b)-X(a)+7)+'" height="7" rx="1"/>'
    }
    const x=X(picked.x), y=Y(picked.k)
    svg+='<path class="guide" d="M'+x+' '+top+'V'+bottom+'"/>'+
      '<circle class="picked" cx="'+x+'" cy="'+y+'" r="6"/>'
    if (picked.k===peak) svg+='<circle class="win" cx="'+x+'" cy="'+y+'" r="3"/>'
    chart.setAttribute('viewBox','0 0 '+w+' '+h)
    chart.innerHTML=svg
  }

  function inspect() {
    const {U,rows,original,peak,winners,cheapest} = data
    const picked=rows[split.valueAsNumber]
    const {x,y,j,p,k,unused}=picked
    const gap=peak-k, even=rows[Math.floor(U/2)]
    const recommended=rows[bestX()]
    el('best').disabled=!U
    const alternate=x===even.x?(x===0?'Try all agent':'Try all interface'):(U%2?'Try near even':'Try even split')
    put('best',U && x===recommended.x?alternate:'Use optimal split')
    put('x',x)
    put('y',y)
    split.style.setProperty('--share',(U?100*x/U:0)+'%')
    split.setAttribute('aria-valuetext',x+' agent credits, '+y+' interface credits')
    put('rate',(10-j)+' checks per title')
    put('auto',p+'% preserved')
    put('peakLabel','■ Maximum · '+peak+' of '+size)
    put('cursorLabel','○ Your split · '+k+' of '+size)
    const table=[
      ['No upgrades',{x:0,y:0,k:original}],
      ['All interface',rows[0]],
      [U%2?'Near even':'Even split',even],
      ['All agent',rows[U]],
      ['Your split',picked,'red'],
      [winners.length===1?'Optimal':'One optimum',recommended,'green']
    ]
    el('comparisons').innerHTML=table.map(([name,row,color])=>
      '<tr class="'+(color||'')+'"><th scope="row">'+name+'</th><td>'+row.x+' / '+row.y+'</td><td>'+row.k+'</td></tr>').join('')
    put('gap','Your coverage · '+percent(k))
    put('verdict',gap?count(gap,'size')+' below the best':U?'Your split is optimal':'No credits to allocate')
    const cost=U-unused
    let note='Your upgrades cost '+count(cost,'credit')+'. '
    if (unused) note+=count(unused,'credit')+(unused===1?' remains':' remain')+' unspent. '
    if (gap) {
      const change=recommended.x-x
      note+='Move '+count(Math.abs(change),'credit')+' from '+(change>0?'the interface to the agent':'the agent to the interface')+
        ' to raise coverage from '+k+' to '+peak+' sizes.'
    } else if (cost>cheapest.cost) {
      note+='The same coverage is possible for '+count(cheapest.cost,'credit')+'.'
    } else if (peak) {
      const t=trace(peak,data.b,j,p)
      note+='At '+count(peak,'title')+', '+count(t.work,'check')+' and '+count(t.extra,'read')+' use '+format(t.total)+' of '+format(data.b*unit)+' inspections.'
    } else note+='No affordable split can guarantee even one title at this operating limit.'
    put('note',note)
    draw()
  }

  function prove() {
    const {U,b,m,d,peak,next,cheapest}=data
    const beyond=oneMore && peak<size
    const target=peak+Number(beyond)
    const plan=beyond?next:cheapest
    el('current').setAttribute('aria-pressed',String(!beyond))
    el('next').setAttribute('aria-pressed',String(beyond))
    el('next').disabled=peak===size
    put('current','Best · '+peak)
    put('next',peak===size?'At ceiling':'Next · '+(peak+1))
    let message=''
    if (!plan) {
      message='Even the fastest agent needs '+format(4*target)+' checks for '+count(target,'title')+'. The operating limit is '+format(b*unit)+'. No upgrade can close that gap.'
    } else if (beyond) {
      const newPeak=optimize(next.cost,b,m,d).peak
      message='To guarantee '+count(target,'title')+', the cheapest purchase costs '+count(next.cost,'credit')+'. Adding '+count(next.cost-U,'credit')+
        ' and reallocating optimally raises coverage from '+peak+' to '+newPeak+' sizes.'
    } else {
      message=(peak===size?'All 120 sizes are covered. ':'')+
        'This coverage requires at least '+count(cheapest.cost,'credit')+'. '+
        (U===cheapest.cost?'That uses the entire budget.':'You can leave '+count(U-cheapest.cost,'credit')+' unspent.')
    }
    put('certificate',message)
    put('lineLabel','Limit · '+count(U,'credit'))
    const options=prices(target,b,m,d)
    const scale=Math.max(1,U,...options.map(r=>r.cost??0))
    el('costs').style.setProperty('--edge',100*U/scale+'%')
    el('costs').innerHTML=options.map(({j,agent,tool,cost})=>{
      const cheapest=plan && cost===plan.cost
      const total=cost===null?'Over work limit':(cheapest?'✓ ':'')+agent+' + '+tool+' = '+cost
      return '<div class="costRow'+(cheapest?' green':'')+'"><span>'+(10-j)+' checks</span><div class="track">'+
        (cost===null?'':divided(agent,tool,scale))+'<span class="marker"></span></div><span class="calc">'+total+'</span></div>'
    }).join('')
    if (!target) {
      put('run','Zero coverage requires no upgrades.')
      return
    }
    const {j,p}=cheapest.plans[0]
    const t=trace(target,b,j,p)
    if (t.fits===beyond) throw Error('The solver disagrees with the optimum')
    put('run','Running the cheapest current optimum ('+(10-j)+' checks per title, '+p+'% preserved) on the worst case for '+count(target,'title')+
      ' takes '+count(t.work,'check')+' and '+count(t.extra,'read')+'. That uses '+format(t.total)+' inspections against a limit of '+format(b*unit)+'.')
  }

  // Compare adjacent search tiers at the winning packet size. Assign every
  // spare credit to the interface so each comparison uses the same budget.
  function explainTiers() {
    const {peak:n,rows,U,m}=data
    const {j}=rows[bestX()]
    const messages=[]
    for (const level of [j,j+1]) {
      if (!level || level>6 || m*level*level>U || !n) continue
      const from=rows[m*(level-1)**2], to=rows[m*level**2]
      const extra=Math.floor(from.p*n*n/100)-Math.floor(to.p*n*n/100)
      messages.push('Going from '+(11-level)+' to '+(10-level)+' checks per title costs '+count(to.x-from.x,'credit')+
        '. It saves '+count(n,'check')+' and adds '+count(extra,'setting read')+'.')
    }
    el('trade').hidden=!messages.length
    put('why','The trade-off at '+count(n,'title'))
    put('tradeoff',messages.join(' '))
  }

  function refresh(mode) {
    const U=+el('credits').value,b=+el('budget').value,m=+el('agentPrice').value,d=+el('toolPrice').value
    data=optimize(U,b,m,d)
    const {winners,peak,cheapest,original}=data
    const {agent,tool,j,p}=cheapest.plans[0]
    put('u',U)
    put('b',format(b))
    put('limit',format(b*unit)+' inspections')
    put('lead','Best coverage · '+peak+' / '+size+' · '+percent(peak))
    put('recommendation',!cheapest.cost?'No upgrade needed':'Agent '+agent+' / Interface '+tool)
    put('meaning',!cheapest.cost?'No affordable upgrade increases coverage at this operating limit.':
      'The cheapest way to reach this score uses '+(10-j)+' checks per title and preserves '+p+'% of settings. That covers '+count(peak-original,'more size')+' than the original system.')
    const tied=winners.length===1?'Only one split reaches the maximum.':count(winners.length,'split')+' tie. Assign '+describe(winners)+' credits to the agent and the rest to the interface.'
    put('tieNote',tied+(cheapest.cost<U?' Save '+count(U-cheapest.cost,'credit')+' with the cheapest purchase.':''))
    split.max=U
    split.disabled=!U
    if (mode==='best') split.value=bestX()
    for (const button of el('cases').children)
      button.setAttribute('aria-pressed',String(U===36 && b===+button.dataset.b && m===1 && d===1))
    inspect()
    explainTiers()
    prove()
  }

  function setLimits() {
    el('credits').max=el('more').checked?544:136
    el('budget').max=el('full').checked?1560:120
  }
  function preset(U,b) {
    el('more').checked=U>136
    el('full').checked=b>120
    setLimits()
    el('credits').value=U
    el('budget').value=b
    el('agentPrice').value=el('toolPrice').value=1
    oneMore=true
    refresh('best')
  }
  for (const b of [6,30,63,134,768]) {
    const {winners:[x],peak}=optimize(36,b)
    const button=document.createElement('button')
    button.type='button'
    button.dataset.b=b
    button.innerHTML='<span>'+format(b*unit)+'</span>'+divided(x,36-x,36)+'<span>'+x+' / '+(36-x)+'</span><span>'+peak+'</span>'
    button.addEventListener('click',()=>preset(36,b))
    el('cases').append(button)
  }
  for (const id of ['budget','credits','agentPrice','toolPrice','more','full'])
    el(id).addEventListener('input',()=>{setLimits();refresh()})
  el('reset').addEventListener('click',()=>preset(100,50))
  el('best').addEventListener('click',()=>{
    const even=Math.floor(data.U/2)
    const alternative=even!==bestX()?even:even===0?data.U:0
    split.value=split.valueAsNumber===bestX()?alternative:bestX()
    inspect()
  })
  el('next').addEventListener('click',()=>{oneMore=true;prove()})
  el('current').addEventListener('click',()=>{oneMore=false;prove()})
  split.addEventListener('input',inspect)
  function pick(event) {
    const offset=event.clientX-chart.getBoundingClientRect().left
    const x=Math.round((offset-scale.left)*data.U/(scale.right-scale.left))
    split.value=Math.max(0,Math.min(data.U,x))
    inspect()
  }
  chart.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return
    chart.setPointerCapture(e.pointerId)
    pick(e)
  })
  chart.addEventListener('pointermove',e=>{if (chart.hasPointerCapture(e.pointerId)) pick(e)})
  preset(100,50)
  new ResizeObserver(draw).observe(chart)
})()
