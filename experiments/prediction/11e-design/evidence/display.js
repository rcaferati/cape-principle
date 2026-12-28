;(function gallery(){
  const {arms,orders,budgets,families,albums,p,r,designID,forecastID}=galleryData
  const $=id=>document.getElementById(id)
  const show=(id,s)=>{$(id).innerHTML=s}
  const f=n=>n.toFixed(2)
  const counts=m=>m.toString(2).split('1').length-1
  const pct=(a,b)=>100*a/b
  const measure=(cell,k)=>pct(cell[k],cell.n*(k==='sure'?1:4))
  const desc=['Historical estimates','Recommends A','Exact reset counts','Optional bulk restore']
  const topics={
    delivery:['<em>Preview</em> won on delivery.','Showing repair counts raised delivery from 51.29% to 70.02%. The model picked the best design but overstated its gain by 5.90 points. Most of that error came from underestimating the original interface.',
      'Mean delivery','Share of press outcomes with a verified revision. Higher is better.'],
    gap:['Same routes, <em>less lost value.</em>','Preview left the attainable score at 71.96%. Showing the reset counts already encoded in the masks helped the editor close 18.74 points of the gap without changing any price.',
      'Realization gap','Best attainable delivery minus actual delivery, in points. Lower is better.'],
    sure:['Recovery <em>leads here.</em>','If every press must succeed, the ranking changes. Recovery provided 943 guaranteed decisions, compared with 840 for Preview and 572 for Original. The forecast anticipated this reversal.',
      'Guaranteed coverage','Share of decisions that deliver on all four presses. Higher is better.']
  }
  function summary(k){
    for(const b of $('metric').children)b.setAttribute('aria-pressed',b.dataset.key===k)
    const [title,text,metric,explain]=topics[k]
    show('headline',title)
    show('story',text)
    show('measure',`<span>${metric}</span><span class="small legend"><b>◇ Forecast</b><b>━ Observed</b></span>`)
    show('definition',explain)
    const unit=k==='gap'?' pt':'%'
    const scale=k==='gap'?40:100
    show('bars',arms.map((name,i)=>{
      const v=measure(r.stats.overall[i],k),pred=measure(p.stats.overall[i],k)
      return `<div class="bar"><span>${name}</span><div class="track"><i style="width:${100*v/scale}%"></i><b style="left:${100*pred/scale}%"></b></div>
        <span class="num forecast">${f(pred)}${unit}</span><span class="num live">${f(v)}${unit}</span></div>`
    }).join(''))
    const data=k==='delivery'?[['Predicted gain','+24.64 pt'],['Observed gain','+18.74 pt'],['Preview wins','1,334'],['Preview losses','39']]:
      k==='gap'?[['Original gap','20.67 pt'],['Preview gap','1.94 pt'],['Gap closed','90.62%'],['Lost strategies','0']]:
      [['Recovery wins','371'],['Recovery losses','0'],['Preview wins','278'],['Preview losses','10']]
    show('ledger',data.map(([label,value])=>`<div><span class="small">${label}</span><strong>${value}</strong></div>`).join(''))
  }
  $('metric').onclick=e=>{if(e.target.dataset.key)summary(e.target.dataset.key)}
  summary('delivery')

  const lines=[p,r].map((record,i)=>{
    const leads=families.map(family=>{
      const sum=a=>record.stats.cells.filter(c=>c.family===family&&c.arm===a).reduce((s,c)=>s+c.delivery,0)
      return pct(sum(2)-sum(3),32*3*6*4)
    })
    const from=(leads[1]+leads[2])/2,to=leads[0]
    return {from,to,at:x=>from+(to-from)*x,cross:from/(from-to),color:i?'var(--green)':'var(--red)'}
  })
  const X=x=>45+485*x,Y=y=>112-y*9
  function mix(){
    const t=+$('share').value/300
    const share=(100*t).toFixed(1)+'%'
    $('share').setAttribute('aria-valuetext',share+' reprints')
    $('shareLabel').value=share
    const [expected,observed]=lines.map(d=>d.at(t))
    const winner=v=>v>0?'Preview':'Recovery'
    show('mixture',`<em>${winner(observed)}</em> leads by ${f(Math.abs(observed))} points. The forecast favors ${winner(expected)} by ${f(Math.abs(expected))} points.`)
    show('plot',[-5,0,5,10].map(v=>`<path d="M45 ${Y(v)}H530" stroke="${v===0?'var(--ink)':'var(--line)'}"/><text x="33" y="${Y(v)+4}" text-anchor="end">${v>0?'+':''}${v}</text>`).join('')+
      [0,.25,.5,.75,1].map(v=>`<text x="${X(v)}" y="191" text-anchor="middle">${100*v}%</text>`).join('')+
      `<path d="M${X(t)} 12V172" stroke="var(--muted)" stroke-dasharray="3,4"/>`+
      lines.map(({from,to,at,color,cross},i)=>`<path d="M45 ${Y(from)}L530 ${Y(to)}" stroke="${color}" stroke-width="2.7" stroke-dasharray="${i?'none':'8 5'}"/>
        <circle cx="${X(cross)}" cy="${Y(0)}" r="4" fill="var(--paper)" stroke="${color}" stroke-width="2"/>
        <circle cx="${X(t)}" cy="${Y(at(t))}" r="${i?5:6}" fill="${i?color:'var(--paper)'}" stroke="${color}" stroke-width="2"/>`).join(''))
    show('crossings',`<span class="forecast">┄ Forecast tie at ${f(lines[0].cross*100)}%</span><span class="live">━ Observed tie at ${f(lines[1].cross*100)}%</span>`)
  }
  $('share').oninput=mix
  $('reset').onclick=()=>{$('share').value=100;mix()}
  mix()
  function matrix(){
    let s=`<div class="mhead"><span>Album / ticks</span>${arms.map(n=>`<span>${n}</span>`).join('')}</div>`
    for(let j=0;j<9;j++){
      const cells=r.stats.cells.slice(4*j,4*j+4)
      s+=`<button data-j="${j}"><span>${cells[0].family} · ${cells[0].budget}</span>${cells.map(c=>`<span class="${c.delivery===Math.max(...cells.map(d=>d.delivery))?'best':''}">${measure(c,'delivery').toFixed(1)}%</span>`).join('')}</button>`
    }
    show('matrix',s)
  }
  matrix()
  const routeNames=['Template','Transfer','Rebind']
  const letters='ABC'
  const byPos=(order,k)=>letters.indexOf(order[k])
  const options=(id,names)=>show(id,names.map((s,i)=>`<option value="${i}">${s}</option>`).join(''))
  options('album',albums.map(a=>a.family+' '+a.id.slice(-2)))
  options('order',orders)
  options('budget',budgets.map(b=>b+' ticks'))
  options('press',['I','II','III','IV'])
  let selected=2
  function loadCase(n,w,a){
    $('album').value=Math.floor(n/18)
    $('budget').value=Math.floor(n%18/6)
    $('order').value=n%6
    $('press').value=w
    selected=a
    replay()
  }
  $('matrix').onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const j=+b.dataset.j
    loadCase(32*18*Math.floor(j/3)+6*(j%3),0,2)
    $('album').focus({preventScroll:true})
    $('replay').scrollIntoView()
  }
  function preset(kind){
    for(let n=0;n<1728;n++){
      const j=4*n,order=orders[n%6]
      const ms=arms.map((_,i)=>r.outcomes[j+i][byPos(order,r.choices[j+i])])
      for(let w=0;w<4;w++){
        const wins=ms.map(m=>!!(m&(1<<w)))
        const err=r.outcomes[j+2][byPos(order,p.choices[j+2])]
        const mask={
          win:!wins[0]&&wins[2]&&ms[2]===15&&ms[0]===0&&counts(albums[Math.floor(n/18)].offers[byPos(order,r.choices[j+2])].masks[w])>=2,
          loss:wins[0]&&!wins[2],
          archive:!wins[0]&&!wins[2]&&wins[3]&&r.choices[j]===r.choices[j+3],
          miss:wins[2]!==!!(err&(1<<w)),
          none:r.outcomes[j+3].every(m=>m===0)
        }
        if(mask[kind]){loadCase(n,w,kind==='archive'?3:2);return}
      }
    }
    throw Error('Missing example '+kind)
  }
  $('examples').onclick=e=>{if(e.target.dataset.kind)preset(e.target.dataset.kind)}
  for(const id of ['album','budget','order','press'])$(id).onchange=replay
  function cameo(j,bad){
    const shape=j%3===0?'M9 31Q3 25 9 14Q11 6 20 9Q30 10 27 23L23 24L20 28L20 32Q14 28 9 31Z':j%3===1?'M9 26Q6 19 9 14Q16 4 25 10L29 15Q22 18 14 14L14 26Z':'M10 25C4 19 8 5 20 9Q29 5 29 16L17 18L13 29Z'
    return `<svg viewBox="0 0 38 52" class="${bad?'bad':''}" aria-hidden="true">
      <ellipse cx="19" cy="26" rx="17.6" ry="24.5" fill="none" stroke="currentColor"/>
      <ellipse cx="19" cy="26" rx="15.5" ry="22.5" fill="none" stroke="currentColor" stroke-width=".5"/>
      <g transform="${j%2?'translate(38 0) scale(-1 1)':''}" fill="currentColor">
        <path d="M9 39Q8 36 15 33L15 27Q7 19 14 13C20 8 27 14 26 19L29 23L26 24Q26 31 21 30L21 33Q28 36 29 40Q20 50 9 39Z"/>
        <path d="${shape}"/>${j%3===0?'<circle cx="9" cy="16" r="4"/>':''}
      </g>${bad?'<path d="M5 43L33 9" stroke="var(--paper)" stroke-width="4"/><path d="M5 43L33 9" stroke="currentColor" stroke-width="1.5"/>':''}</svg>`
  }
  function replay(){
    const ai=+$('album').value,bi=+$('budget').value,oi=+$('order').value,w=+$('press').value
    const album=albums[ai],order=orders[oi],budget=budgets[bi],j=((ai*3+bi)*6+oi)*4
    const views=arms.map((_,a)=>({budget,restore:a===3?album.restore:null,offers:[...order].map(letter=>{
      const o=album.offers[letters.indexOf(letter)]
      return {...o,recommended:a===1&&letter==='A',preview:a===2?o.masks.map(counts):null}
    })}))
    const labels=views.map(choose)
    const masks=labels.map((pos,a)=>r.outcomes[j+a][byPos(order,pos)])
    const route=a=>byPos(order,labels[a])
    const proposal=a=>byPos(order,p.choices[j+a])
    const cards=arms.map((name,a)=>{
      const pos=labels[a],m=masks[a]
      if(pos!==r.choices[j+a])$('warning').hidden=false
      return `<strong>${name}</strong>
        <small>${desc[a]}</small><span>Pred. ${letters[proposal(a)]} &nbsp;→&nbsp; Chose ${letters[route(a)]}</span>
        <span class="dots" aria-label="${counts(m)} of 4 presses delivered">${[0,1,2,3].map(i=>`<b class="${i===w?'current':''}" aria-hidden="true">${(m>>i)&1?'●':'○'}</b>`).join('')}<small>${counts(m)}/4</small></span>`
    })
    if(!$('routes').children.length)show('routes',arms.map((_,i)=>`<button data-a="${i}"></button>`).join(''))
    cards.forEach((card,i)=>{
      const b=$('routes').children[i]
      b.setAttribute('aria-pressed',i===selected)
      b.innerHTML=card
    })
    const a=selected,idx=route(a),v=views[a],offer=album.offers[idx],m=offer.masks[w]
    const work=issue(offer,budget,w,v.restore)
    if(work.receipt!==!!(masks[a]&(1<<w)))$('warning').hidden=false
    show('subtitle',`${arms[a]} &nbsp;·&nbsp; ${letters[idx]} &nbsp;${routeNames[idx]}`)
    show('status',work.receipt?'Verified delivery':'Original kept')
    $('status').className=work.receipt?'live':'forecast'
    show('portraits',Array.from({length:11},(_,k)=>cameo(k,m&(1<<k))).join(''))
    const repairs=Math.min(counts(m),v.restore??Infinity)
    show('resetcount',`<span>${counts(m)} of 11 reset by this press</span><span>${offer.base} base + ${repairs} repair = ${offer.base+repairs} ticks needed</span>`)
    const tick=[]
    for(const {step,paid} of work.trace)for(let t=0;t<paid;t++){
      const label=step.startsWith('Restore')?'Repair':step
      tick.push(`<span class="t${label}" title="${step}">${label}</span>`)
    }
    while(tick.length<budget)tick.push('<span>Unused</span>')
    show('timeline',tick.join(''))
    const base=!!(masks[0]&(1<<w))
    const verdict=base===work.receipt?'Same outcome as Original.':base?'Original delivered on this press. This choice lost that delivery.':'Original missed this delivery.'
    const reserve=work.receipt?'Publication and the audit each used one tick.':'There was no time to complete all repairs and both final steps. The original stayed intact.'
    show('caption',`<p>${a===0?'':verdict+' '}${reserve} ${labels[a]!==p.choices[j+a]?'The model predicted route '+letters[proposal(a)]+' instead.':''}</p>`)
    const added=['Only historical estimates are summarized.','A is recommended because it has the lowest base price.','Preview adds the exact four reset counts for each route.','Recovery allows all reset portraits to be restored in '+album.restore+' ticks if that is cheaper.']
    show('how',added[a]+' The editor reads the routes in '+order+' order.')
    show('offers',v.offers.map((o,i)=>`<div><h3>${order[i]} · ${routeNames[byPos(order,i)]}</h3>
      <p>Base ${o.base} · Estimate ${o.hint}</p><p class="small">${o.preview?'Counts '+o.preview.join(' / '):o.recommended?'Staff pick':'Raw reset masks'}</p>
      <code>${o.masks.map(mask=>mask.toString(2).padStart(11,'0').split('').reverse().join('')).join('<br>')}</code></div>`).join(''))
  }
  $('routes').onclick=e=>{
    const b=e.target.closest('button')
    if(b){selected=+b.dataset.a;replay()}
  }
  preset('win')
  show('locks',`<a href="design.sha256">Design SHA-256</a><code>${designID}</code><a href="freeze.sha256">Forecast SHA-256</a><code>${forecastID}</code>`)
})()
