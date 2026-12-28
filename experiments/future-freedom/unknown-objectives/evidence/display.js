'use strict'
{
  const {world,briefs,controls,results,bounds,predictions} = window.SURVEY
  const $ = id => document.getElementById(id)
  const choices = briefs.concat(controls)
  const routes = results.cases.concat(results.probes)
  const permissions = ['Departure','Once','Repeated']
  const notes = ['Jump only as your first action.', 'Jump at any point, at most once.', 'Jump as often as needed. Each use costs calls.']
  const cases = {
    primary: [0,3,33,0], later: [7,4,146,0], loose: [8,10,105,3], unused: [0,3,0,0], split: [5,4,105,3]
  }
  const positions = [[76,86],[260,53],[465,82],[664,55],[110,211],[286,187],[461,225],[685,176],[95,340],[302,322],[495,352],[668,319]]
  const at = id => positions[world.stations.indexOf(id)]
  const priceOf = (from,to) => world.roads.find(([u,v])=>(from===u&&to===v)||(from===v&&to===u))[2]
  const calls = x => x + (x===1?' call':' calls')
  const number = x => String(x).padStart(3,'0')
  const controlLabels = ['Opening limit','No benefit','Late jump','Two jumps']
  const families = results.profiles[0].groups.map(g=>g.family)
  const series = world.prices
  const name = () => bounds[setting].cache + ' · ' + permissions[setting%3]
  let setting, price, brief, family, keep, step
  const segments = (id,labels) => {
    $(id).innerHTML = labels.map((label,i)=>'<button data-v="'+i+'">'+label+'</button>').join('')
  }
  const mark = (id,v) => {
    for (const b of $(id).querySelectorAll('button')) b.setAttribute('aria-pressed',String(+b.dataset.v===v))
  }
  segments('sites',world.caches.map(([c,x])=>'<b>'+c+'</b> <span>'+calls(x)+'</span>'))
  segments('modes',permissions)
  for (const [i,f] of families.entries()) {
    $('family').add(new Option(f||'All 144 briefs',i))
    if (!i) continue
    const group = document.createElement('optgroup')
    group.label = f
    for (const b of briefs.filter(b=>b.family===f)) group.append(new Option('№ '+number(b.id)+'  ·  '+f,b.id-1))
    $('brief').append(group)
  }
  const cg = document.createElement('optgroup')
  cg.label = 'Controls · excluded from scores'
  controlLabels.forEach((label,i)=>cg.append(new Option('Control  ·  '+label,briefs.length+i)))
  $('brief').append(cg)

  function useCase(key) {
    [setting,price,brief,family]=cases[key]
    keep=1
    $('example').value=key
    render(true)
  }
  function update(restart=false) {
    $('example').value=''
    render(restart)
  }
  $('example').onchange=e=>useCase(e.target.value)
  $('reset').onclick=()=>useCase('primary')
  $('sites').onclick=e=>{
    const b=e.target.closest('button')
    if(b){setting=3*(+b.dataset.v)+setting%3;update(true)}
  }
  $('modes').onclick=e=>{
    const b=e.target.closest('button')
    if(b){setting=3*Math.floor(setting/3)+Number(b.dataset.v);update(true)}
  }
  $('fee').oninput=e=>{price=Number(e.target.value);update()}
  $('brief').onchange=e=>{brief=+e.target.value;update(true)}
  $('family').onchange=e=>{family=+e.target.value;update()}
  $('route').onclick=e=>{
    const b=e.target.closest('button')
    if(b){keep=+b.dataset.v;render(true)}
  }
  $('first').onclick=()=>{step=0;replay()}
  $('back').onclick=()=>{step--;replay()}
  $('next').onclick=()=>{step++;replay()}
  $('last').onclick=()=>replay(true)

  function render(restart) {
    const {upper,cache}=bounds[setting]
    const cut=upper/2, buy=price<cut
    mark('sites',Math.floor(setting/3))
    mark('modes',setting%3)
    $('permission').textContent=notes[setting%3]
    $('fee').value=price
    $('quote').value=calls(price)
    $('fee').style.setProperty('--level',price*100/12+'%')
    $('call').textContent=price===cut?'Tie · skip':buy?'Keep '+cache:'Skip '+cache
    $('cap').innerHTML='Savings ceiling <b>'+calls(upper)+'</b>'
    $('reason').textContent='Keep below '+calls(cut)+'. At this price, worst regret is '+price+' if you keep and '+Math.max(0,upper-price)+' if you skip.'+(price===cut?' The rule skips ties.':'')
    $('brief').value=brief
    const b=choices[brief]
    const scan=([k,s])=>s.length===1?'scan '+s:'scan '+k+' of '+[...s].join(', ')
    const instruction=b.stages.map(scan).concat('file at '+[...b.finish].join(' or ')).join(' → ')+'.'
    $('task').textContent=instruction.charAt(0).toUpperCase()+instruction.slice(1)
    const row=routes[brief], base=row.base[0], paid=row.runs[setting][0], gain=base-paid-price
    $('base').textContent=calls(base)
    $('paid').textContent=paid+' + '+price+' = '+(paid+price)
    $('net').textContent=(gain>0?'+':gain<0?'−':'')+calls(Math.abs(gain))
    $('net').style.color=gain<0?'var(--rust)':'var(--sea)'
    replay(restart)
    compare()
  }

  function replay(restart=false) {
    mark('route',keep)
    const [z,fee]=world.caches[Math.floor(setting/3)]
    const [total,commands]=keep?routes[brief].runs[setting]:routes[brief].base
    if(restart)step=commands.length
    step=Math.min(commands.length,Math.max(0,step))
    const list=[{to:'A',action:'Start at A',cost:0,sum:0}]
    for(const token of commands){
      const {to:from,sum}=list.at(-1)
      const [to,action,cost]=token==='!'?[z,'Jump to '+z,fee]:token==='*'?[from,'Scan '+from,1]:
        token==='.'?[from,'File at '+from,1]:[token,'Travel '+from+' → '+token,priceOf(from,token)]
      list.push({from,to,token,action,cost,sum:sum+cost})
    }
    if(list.at(-1).sum!==total)throw Error('Route accounting mismatch')
    const current=list[step]
    $('first').disabled=$('back').disabled=step===0
    $('next').disabled=$('last').disabled=step===commands.length
    $('steptext').innerHTML='<b>'+current.action+'</b><small>Step '+step+' / '+commands.length+' &nbsp;·&nbsp; '+calls(current.sum)+'</small>'
    $('plate').textContent=(keep?'With':'Without')+' checkpoint '+z
    const visits=choices[brief].stages.reduce((a,[n])=>a+n,1)
    $('actions').innerHTML='<p>From A, '+visits+' legs. The frozen ceiling for this length is '+calls(bounds[setting].byLeg[visits-1])+'. Each scan requires a separate action. Within a stage, scan distinct stations. The route total excludes the upfront price.</p>'+
      '<table><thead><tr><th>Step</th><th>Action</th><th>Cost</th><th>Running total</th></tr></thead><tbody>'+
      list.map(({action,cost,sum},i)=>'<tr'+(step===i?' class="active"':'')+'><td>'+i+'</td><td>'+action+'</td><td>'+cost+'</td><td>'+sum+'</td></tr>').join('')+'</tbody></table>'
    drawMap(list.slice(0,step+1),z)
  }

  function drawMap(path,z){
    const scans={}, driven=new Set(),jumps=[]
    const here=path.at(-1).to, filed=path.at(-1).token==='.'
    for(const {token,from,to} of path.slice(1)){
      if(token==='*') scans[to]=(scans[to]||0)+1
      else if(token==='!')jumps.push([from,to])
      else if(token!=='.'){driven.add(from+to);driven.add(to+from)}
    }
    let roads='',labels='',lines='',nodes=''
    const dot=(x,y,r,attrs)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+attrs+'/>'
    for(const [a,b,n] of world.roads){
      const [x,y]=at(a),[u,v]=at(b),travelled=driven.has(a+b)
      const dx=(x+u)/2, dy=(y+v)/2
      roads+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#faf7ef" stroke-width="6"/>'+
        '<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+(travelled?'var(--sea)':'#8f8c77')+'" stroke-width="'+(travelled?4.5:1.6)+'"/>'
      labels+=dot(dx,dy,11,'fill="#f9f6ea"')+'<text class="distance" x="'+dx+'" y="'+(dy+5)+'">'+n+'</text>'
    }
    jumps.forEach(([a,b],i)=>{
      const [x,y]=at(a),[u,v]=at(b)
      const bend=((x+u)/2>590?-1:1)*(52+i*9)
      const cx=(x+u)/2+bend,cy=Math.max(14,Math.min(395,(y+v)/2+(y+v<270?68:-94)+i*12))
      const d='M'+x+' '+y+' Q'+cx+' '+cy+' '+u+' '+v
      lines+='<path fill="none" d="'+d+'" stroke="#fffbf0" stroke-width="6"/><path fill="none" d="'+d+'" stroke="var(--rust)" stroke-width="3.5" stroke-dasharray="9 6"/>'
      lines+='<path d="M-8 -6L6 0L-8 6Z" fill="var(--rust)" transform="translate('+(x+2*cx+u)/4+' '+(y+2*cy+v)/4+') rotate('+Math.atan2(v-y,u-x)*180/Math.PI+')"/>'
    })
    for(const id of world.stations){
      const [x,y]=at(id),isCache=keep&&id===z,active=id===here
      const ink=isCache?'var(--rust)':active||id==='A'?'var(--sea)':'#403f32'
      if(active)nodes+=dot(x,y,26,'class="current" stroke="'+ink+'" fill="none" stroke-dasharray="2 4" stroke-width="2.5"')
      if(isCache)nodes+=dot(x,y,22,'stroke="var(--rust)" stroke-width="1.4" fill="none"')
      nodes+=dot(x,y,17.5,'fill="'+(isCache||id==='A'||active?ink:'#fffbee')+'" stroke="'+ink+'" stroke-width="2"')+
        '<text fill="'+(isCache||id==='A'||active?'white':ink)+'" x="'+x+'" y="'+(y+6)+'">'+id+'</text>'
      if(scans[id])nodes+='<path d="M'+(x+17)+' '+(y-29)+'l10 10-10 10-10-10z" fill="#b07815" stroke="#fffbee" stroke-width="2"/>'+
        (scans[id]>1?'<text font-size="13" fill="white" x="'+(x+17)+'" y="'+(y-15)+'">'+scans[id]+'</text>':'')
      if(filed&&active)nodes+='<path d="M'+(x-17)+' '+(y-8)+'v-29h-19l5 7-5 7h19" stroke="#fff8e9" stroke-width="4" fill="#243d38"/><path d="M'+(x-17)+' '+(y-8)+'v-29h-19l5 7-5 7h19" stroke="#243d38" stroke-width="2" fill="#243d38"/>'
    }
    $('roads').innerHTML=roads+lines+labels+nodes
    $('roads').setAttribute('aria-label',path.map(p=>p.action).join(', ')+'. '+calls(path.at(-1).sum)+' before price.')
  }

  const risk=(s,l,h)=>[Math.max(0,s-l),Math.max(0,h-s)]
  const best=([k,s])=>k===s?'Either':k<s?'Keep':'Skip'
  function compare(){
    $('scope').textContent='Checkpoint '+name()
    $('family').value=family
    const {upper}=bounds[setting], groups=results.profiles[setting].groups, g=groups[family]
    const {min,max,helped,excess}=g
    const before=risk(price,0,upper), after=risk(price,min,max)
    const chosen=2*price<upper?'Keep':'Skip'
    $('at').textContent=calls(price)
    $('regrets').innerHTML=[
      ['Savings range','0–'+upper,min+'–'+max],
      ['Keep regret',before[0],after[0]],['Skip regret',before[1],after[1]],
      ['Decision',before[0]===before[1]?'Skip (tie)':chosen,best(after)]
    ].map(([label,one,two])=>'<tr><th>'+label+'</th><td>'+one+'</td><td>'+two+'</td></tr>').join('')
    $('extra').textContent=excess[price]?calls(excess[price])+' of excess regret':'No excess regret'
    $('extra').className=excess[price]?'accent':'ok'
    $('why').textContent='The shortcut saves work on '+helped+' of '+(family?36:144)+' briefs before the fee. '+(excess[price]?
      'The frozen rule would buy. Skipping lowers worst regret from '+after[0]+' to '+calls(after[1])+'.':
      'The frozen choice remains optimal'+(after[0]===after[1]?' in a tie':'')+' for this set.')
    plot(min,max)
    matrix(groups)
  }

  const chartX=s=>32+s*41.5
  function plot(min,max){
    const top=Math.max(12,max)
    const y=v=>202-v*177/top
    let svg=''
    for(let v=0;v<=top;v+=3){
      svg+='<path d="M32 '+y(v)+'H530" stroke="#cfcdbe" stroke-width="1"/><text x="13" y="'+(y(v)+5)+'">'+v+'</text>'
    }
    for(const s of series)svg+='<text x="'+chartX(s)+'" y="228" class="'+(s===price?'selected':'')+'">'+s+'</text>'
    svg+='<path stroke="#736853" stroke-dasharray="3 3" d="M'+chartX(price)+' 15V206"/>'
    for(const j of [1,0]){
      const color=j?'var(--rust)':'var(--sea)'
      const points=series.map(s=>chartX(s)+','+y(risk(s,min,max)[j])).join(' ')
      svg+='<polyline fill="none" stroke="'+color+'" stroke-width="3.5" '+(j?'stroke-dasharray="8 5"':'')+' points="'+points+'"/>'
      for(const s of series)svg+='<circle cx="'+chartX(s)+'" cy="'+y(risk(s,min,max)[j])+'" r="'+(s===price?j?8:5:2.5)+'" fill="'+color+'" stroke="var(--paper)" stroke-width="1.2"/>'
    }
    $('chart').innerHTML=svg
    $('chart').setAttribute('aria-label','Revealed worst regret, keep and skip. '+series.map(s=>s+' calls, '+risk(s,min,max).join(' and ')).join('. '))
  }
  $('chart').onclick=e=>{
    const x=new DOMPoint(e.clientX,e.clientY).matrixTransform($('chart').getScreenCTM().inverse()).x
    price=Math.max(0,Math.min(12,Math.round((x-32)/41.5)))
    update()
  }

  function matrix(groups){
    mark('settings',setting)
    const root=$('matrix')
    if(!root.childElementCount) {
      root.innerHTML='<div>Site &amp; family</div>'+series.map(s=>'<span>'+s+'</span>').join('')+
        groups.slice(1).map((g,i)=>'<span class="familyname">'+g.family+'<b></b></span>'+series.map(s=>'<button data-f="'+(i+1)+'" data-price="'+s+'"></button>').join('')).join('')
    }
    root.querySelectorAll('.familyname b').forEach((label,i)=>{
      const {min,max}=groups[i+1]
      label.textContent=best(risk(price,min,max))+' at '+price
    })
    let wrong=0
    for(const el of root.querySelectorAll('button')){
      const f=Number(el.dataset.f),p=Number(el.dataset.price),value=groups[f].excess[p]
      wrong+=Number(value>0)
      const desc=groups[f].family+', price '+p+', excess regret '+calls(value)
      el.setAttribute('aria-label',desc)
      el.setAttribute('aria-pressed',String(f===family&&price===p))
      el.title=desc
      el.className=(value===0?'e0':value<=3?'e1':value<=7?'e2':value<=10?'e3':'e4')+(p===price?' selected':'')
      el.textContent=value||'·'
    }
    root.firstElementChild.textContent=name()
    $('errors').textContent=wrong+' of 52 decisions incur excess regret.'
  }
  $('matrix').onclick=e=>{
    const b=e.target.closest('button')
    if(b){family=+b.dataset.f;price=+b.dataset.price;update()}
  }
  $('settings').innerHTML='<div>Site</div>'+permissions.map(m=>'<span>'+m+'</span>').join('')+
    results.profiles.map(({cache,groups},i)=>{
      const errors=groups.slice(1).flatMap(g=>g.excess).filter(Boolean).length
      return (i%3===0?'<b>'+cache+'</b>':'')+'<button data-v="'+i+'" aria-label="'+cache+' '+permissions[i%3]+', '+errors+' errors out of 52">'+errors+' <small>/ 52</small></button>'
    }).join('')
  $('settings').onclick=e=>{
    const b=e.target.closest('button')
    if(b){setting=+b.dataset.v;update(true)}
  }
  $('conflict').onclick=()=>{
    useCase('split')
    $('settings').scrollIntoView({block:'center'})
    $('matrix').querySelector('[aria-pressed=true]').focus({preventScroll:true})
  }
  // These counterfactuals use the revealed lengths. They never alter the purchase above.
  const capByFamily=families.slice(1).map(f=>Math.max(...briefs.filter(b=>b.family===f)
    .map(b=>1+b.stages.reduce((sum,[k])=>sum+k,0))))
  $('caps').innerHTML=['Original ten-leg cap','Six legs for all','Each family’s longest brief'].map((label,index)=>{
    let errors=0
    for(const i of [2,5,8]){
      results.profiles[i].groups.slice(1).forEach((g,f)=>{
        const cap=[world.maxLegs,Math.max(...capByFamily),capByFamily[f]][index]
        for(const s of series){
          const regrets=risk(s,g.min,g.max)
          const buy=2*s<bounds[i].byLeg[cap-1]
          if(regrets[buy?0:1]>Math.min(...regrets))errors++
        }
      })
    }
    return '<div>'+label+'<b>'+errors+'</b></div><div class="bar"><i style="width:'+errors/156*100+'%"></i></div>'
  }).join('')
  const totals=permissions.map((_,j)=>results.profiles.filter((_,i)=>i%3===j).flatMap(p=>p.groups.slice(1).flatMap(g=>g.excess)).filter(Boolean).length)
  $('comparison').innerHTML='A valid ceiling can still lead to overpaying. In 156 decisions per permission, the rule made <b>'+totals[0]+' errors at departure</b>, '+totals[1]+' with one use at any time and <b>'+totals[2]+' with repeated use</b>. The repeated-use forecast allowed ten legs. The longest brief had six.'
  const den=[1296,432,4,144,144,4,144,144,52,9]
  $('verdicts').innerHTML=predictions.map(({name,id,lo,hi},i)=>{
    const {value,pass}=results.verdicts[i]
    if(id==='P5')name='Briefs saving all eight calls by jumping from A to L at departure'
    return '<tr class="'+(pass?'':'miss')+'"><th><span>'+id+'</span> '+name+'</th><td>'+lo+(lo===hi?'':'–'+hi)+'</td><td>'+value+' / '+den[i]+'</td><td class="'+(pass?'ok':'accent')+'">'+(pass?'Held':'Miss')+'</td></tr>'
  }).join('')
  useCase('primary')
}
