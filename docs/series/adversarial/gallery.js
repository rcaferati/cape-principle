'use strict'
;(() => {
  const el=id=>document.getElementById(id)
  const panels=Combined.sweep().filter(p=>p.agent!=='optimal')
  const number=n=>Number(n.toFixed(2)).toString()
  const pct=n=>number(n)+'%'
  const title=p=>(p.family==='export'?'Export':'Binding')+' · '+(p.agent==='sprint'?'Sprint':'Dispatch')+' · '+p.budget
  const y=n=>169-n*1.48, x=n=>45+3.95*n
  const line=(a,b,c,d,options='')=>'<path d="M'+a+' '+b+'L'+c+' '+d+'" '+options+'/>'
  function mixPlot(){
    const data=panels.filter(p=>p.budget===7&&p.family===el('family').value)
    const dispatch=data.find(p=>p.agent==='dispatch'),sprint=data.find(p=>p.agent==='sprint')
    const share=+el('mix').value
    const cross=-100*dispatch.delta/(sprint.delta-dispatch.delta)
    const score=(code,n)=>((100-n)*dispatch.ledger[code].wins+n*sprint.ledger[code].wins)/dispatch.weight
    const delta=score(0,share)-score(7,share)
    const conclusion=Math.abs(delta)<1e-9?'The interfaces tie.':(delta>0?'Restricted':'CAPE')+' leads by '+number(Math.abs(delta))+' percentage points.'
    el('percentage').textContent=share+'%'
    el('mix').setAttribute('aria-valuetext',share+'% Sprint, '+(100-share)+'% Dispatch')
    el('story').textContent=conclusion+' The ranking flips at '+pct(cross)+' Sprint. Dispatch checks the format first. Sprint rewards immediate progress.'
    for (const [name,value] of [['dispatch',0],['even',50],['sprint',100]]) {
      el(name).setAttribute('aria-pressed',value===share)
    }
    let svg='<g fill="var(--muted)" font-family="var(--mono)" font-size="12">'
    for(const v of [0,25,50,75,100]){
      svg+=line(x(0),y(v),x(100),y(v),'stroke="var(--line)"')+
        '<text x="36" y="'+(y(v)+4)+'" text-anchor="end">'+v+'%</text>'+
        '<text x="'+x(v)+'" y="190" text-anchor="middle">'+v+'%</text>'
    }
    svg+='</g>'+line(x(share),y(100),x(share),y(0),'stroke="var(--ink)" stroke-width="1"')
    for (const code of [0,7]){
      const color=code?'var(--green)':'var(--red)'
      const value=score(code,share)
      el('score'+code).textContent=pct(value)
      svg+=line(x(0),y(score(code,0)),x(100),y(score(code,100)),
        'stroke="'+color+'" stroke-width="2.5" '+(code?'':'stroke-dasharray="7 4"'))+
        '<circle cx="'+x(share)+'" cy="'+y(value)+'" r="'+(code?4.5:7)+'" fill="'+color+'" stroke="var(--paper)" stroke-width="1.5"/>'
    }
    el('plot').innerHTML=svg
    el('plot').setAttribute('aria-label','Verified success by share of Sprint jobs. '+conclusion+' Tie at '+pct(cross)+' Sprint.')
  }
  el('mix').oninput=el('family').onchange=mixPlot
  for(const [name,value] of [['dispatch',0],['even',50],['sprint',100]]){
    el(name).onclick=()=>{el('mix').value=value;mixPlot()}
  }
  mixPlot()

  const sequence=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
  const art=[
    sequence(4,i=>'<g transform="translate('+(16+25*i)+' 53)"><circle r="10"/>'+
      sequence(3,t=>'<ellipse rx="'+(2+2*t)+'" ry="10"/>')+
      '<path d="M-5 9v6h10V9M-4 12h8M-2 18h4"/>'+
      sequence(7,t=>'<path d="M0 -13v-6" transform="rotate('+(t*30-90)+')"/>')+'</g>'),
    sequence(4,i=>'<g transform="rotate('+(i*17-25.5)+' 54 84)"><rect x="33" y="22" rx="4" width="42" height="63" fill="var(--paper)"/><rect x="37" y="26" width="34" height="55" rx="2"/><path d="M54 41l8 12-8 12-8-12Z"/><circle cx="42" cy="31" r="2"/></g>'),
    '<path d="M19 17h69v75H19ZM25 21h57v65H25ZM25 39h57M46 39v47"/>'+
      sequence(4,i=>'<path d="M25 '+(50+i*11)+'h57M31 '+(43+i*11)+'l3 3 5-5M51 '+(44+i*11)+'h24"/>')+
      '<path d="M34 30h39M42 34h22"/>',
    '<path d="M54 88V63M54 63L30 43V32M54 63L78 43V32M30 32L13 15M30 32L44 15M78 32L64 15M78 32L95 15"/>'+
      '<path stroke-width="3" d="M54 88V63L78 43V32L64 15"/>'+
      [[54,88],[30,32],[78,32],[13,15],[44,15],[64,15],[95,15]].map(([a,b])=>'<circle cx="'+a+'" cy="'+b+'" r="5" fill="var(--paper)"/>').join(''),
    '<path d="M17 34L55 14L91 34V75L54 95L17 75ZM17 34L54 54L91 34M54 54V95"/>'+
      '<path d="M55 14V55L17 75M55 55L91 75" stroke-dasharray="3 3"/>'+
      sequence(7,i=>'<path d="M'+(21+i*4.5)+' '+(37+i*2.4)+'v39" opacity=".4"/>')+
      [[17,34],[55,14],[91,34],[91,75],[54,95],[17,75],[54,54],[55,55]].map(([a,b])=>'<circle cx="'+a+'" cy="'+b+'" r="3" fill="var(--paper)"/>').join('')
  ]
  const copy=[
    'Give a planner a perfect forecast. Change which route finishes the job and see when the same information costs it half its successes.',
    'One extra move unlocks new targets. Vary how often they matter and find the point where the shortcut earns its place.',
    'Make the agent write out a routing manifest. Trace when that effort pays off, then let it rehearse privately.',
    'Replay a wrong turn during practice. Compare what the agent learns on average with what it can guarantee on every schedule.',
    'Cross all three changes in eight interfaces. Follow the same job from its first decision to the final audit, or compare two planners at three budgets.'
  ]
  el('plates').innerHTML=Adversarial.entries.map((s,i)=>
    '<a class="plate" href="'+Adversarial.address(s)+'"><svg viewBox="0 0 108 108" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">'+art[i]+'</svg>'+
    '<div><span class="label">'+s.id+' &nbsp; / &nbsp; '+s.short+'</span><h3>'+s.title+'</h3><p>'+copy[i]+'</p></div><span class="arrow" aria-hidden="true">↗</span></a>').join('')

  const spreads=panels.map(p=>100*p.spread/p.weight)
  el('magnitude').textContent=spreads.filter(v=>v>=5).length+' of '+panels.length+' comparisons reached five percentage points. The spreads ran from '+number(Math.min(...spreads))+' to '+number(Math.max(...spreads))+' points.'
  el('ranges').innerHTML='<div class="range"><span>Task · Agent · Calls</span><span>0–100%</span><span>Spread</span></div>'
  const rows=panels.map((p,j)=>{
    const scores=p.ledger.map(v=>100*v.wins/p.weight)
    const lo=Math.min(...scores),hi=Math.max(...scores)
    const ids=n=>scores.flatMap((s,i)=>s===n?[i.toString(2).padStart(3,'0')]:[]).join(', ')
    const button=document.createElement('button')
    button.className='range'
    button.innerHTML='<span>'+title(p)+'</span><i><b style="margin-left:'+lo+'%;width:'+(hi-lo)+'%"></b></i><span>'+number(spreads[j])+' pp</span>'
    button.setAttribute('aria-label',title(p)+' calls. '+pct(lo)+' to '+pct(hi))
    button.onclick=()=>{
      rows.forEach(b=>b.setAttribute('aria-pressed',b===button))
      el('endpoint').textContent='Low '+pct(lo)+' ('+ids(lo)+'). High '+pct(hi)+' ('+ids(hi)+'). Each 1 enables an extra transformation, early preview or optional preparation, in that order.'
    }
    el('ranges').appendChild(button)
    return button
  })
  rows.find((_,i)=>panels[i].agent==='sprint'&&panels[i].budget===7).click()
})()
