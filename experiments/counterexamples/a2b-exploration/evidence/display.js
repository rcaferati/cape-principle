/* global DeviationLab */
(() => {
  'use strict'
  const $=id=>document.getElementById(id)
  const {run,plannedRun,labels,priorities,maps,summarize,arms}=DeviationLab
  const main=arms.slice(0,4)
  const names={exact:'Exact',hidden:'Hidden',announced:'Announced',voluntary:'Voluntary',
    ignore:'Ignore preview',optIn:'Always opt in',planned:'Planned'}
  const rules={
    greedy:'Unvisited destinations start at 2. The learner follows the highest estimate, replacing it with each observed payoff.',
    scout:'The scout tries a new destination unless it knows where 4 is. On the final trip it uses the observed values and gives any unknown destination 2.',
    frozen:'Route estimates stay at 2. The last payoff can trigger voluntary risk, but the final choice follows the starting preference.',
    optimal:'Visit four different destinations in order. Even if one trip goes astray, three distinct payoffs identify the unique 4 by elimination.'
  }
  const memo=new Map()
  const pct=(x,y)=>(100*x/y).toFixed(1).replace(/\.0$/,'')+'%'
  const fmt=x=>x.toLocaleString('en-US')
  const attr=(button,b)=>button.setAttribute('aria-pressed',String(b))
  let method='hidden',visit=3,worst=false
  function setting(){
    return {agent:$('agent').value,family:$('family').value,map:$('map').value,order:+$('priority').value,turn:+$('turn').value}
  }
  function population(){
    const {agent,family}=setting()
    const key=agent+'/'+family
    if(!memo.has(key)){
      const {worlds,cases,groups,policies,routes}=summarize(family,[agent])
      const script=Array(8).fill(0)
      for(const [,map,,codes] of routes)codes[1].forEach((code,i)=>script[i]+=Number(map[code%4]==='4'))
      memo.set(key,{count:worlds.length,cases,groups,script,...policies[agent]})
    }
    return memo.get(key)
  }
  function options(){
    $('map').innerHTML=maps($('family').value).map(map=>'<option value="'+map+'">'+[...map].join(' · ')+'</option>').join('')
  }
  $('priority').innerHTML=Array.from({length:8},(_,i)=>'<option value="'+i+'">'+priorities(i).map(x=>labels[x]).join(' → ')+'</option>').join('')
  function diagram(t){
    const r=t.rounds[visit-1]
    const [a,b]=r.steps
    const x=i=>52+i*110
    const node=i=>107+i*220
    const circle=(cx,cy,r,fill,stroke)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>'
    const line=(cx,cy,ex,ey,actual,wrong)=>{
      const color=actual?'green':wrong?'red':'line'
      return '<path d="M'+cx+' '+cy+' C'+cx+' '+(cy+42)+' '+ex+' '+(ey-42)+' '+ex+' '+ey+'" stroke="var(--'+color+')" stroke-width="'+(actual?3:wrong?2:1.4)+'" '+(wrong?'stroke-dasharray="4 4"':'')+' fill="none"/>'
    }
    const text=(x,y,str,size,color='ink',font='mono')=>'<text x="'+x+'" y="'+y+'" font-family="var(--'+font+')" font-size="'+size+'" fill="var(--'+color+')">'+str+'</text>'
    const branch=dir=>text(node(dir),91,dir?'R':'L',15,dir===a.landed?'paper':'muted')
    let svg=''
    for(const dir of [0,1]){
      const touched=a.landed===dir
      svg+=line(217,18,node(dir),86,touched,!touched&&a.want===dir)
      for(const side of [0,1]){
        const id=2*dir+side
        const hit=r.id===id
        svg+=line(node(dir),86,x(id),181,hit,touched&&side===b.want&&!hit)
        const val=+t.map[id]
        const color=hit?'green':val===4?'red':'muted'
        const fill=hit?'var(--green)':'var(--paper)'
        svg+='<g transform="translate('+x(id)+' 181)" stroke="var(--'+color+')" fill="none">'
        for(let k=0;k<12;k++){
          const major=k%3===0
          svg+='<path d="M0 -29V-'+(major?38:33)+'" stroke-width="'+(major?1.6:.9)+'" transform="rotate('+(k*30)+')"/>'
        }
        svg+=circle(0,0,26,fill,'var(--'+color+')')+text(0,9,val,26,hit?'paper':color,'serif')+'</g>'
        svg+=text(x(id),239,labels[id]+(val===4?' · best':''),14,color)
      }
      svg+=circle(node(dir),86,16,touched?'var(--green)':'var(--paper)',touched?'var(--green)':'var(--line)')+branch(dir)
    }
    svg+=circle(217,18,7,'var(--ink)','var(--ink)')
    $('tree').innerHTML=svg
    $('tree').setAttribute('aria-label','Payoffs '+labels.map((v,i)=>v+' '+t.map[i]).join(', ')+'. Visited '+labels[r.id]+'.')
    $('heading').textContent=names[method]+' route'
    $('phase').textContent=visit===5?'Final choice':'Practice '+visit+' / 4'
    let note=''
    if(visit===5)note='The agent chose '+labels[t.delivered]+'. '+(t.success?'It reached the unique 4.':'It missed the 4 at '+labels[t.map.indexOf('4')]+'.')+' All controls were exact on this trip.'
    else {
      const words=['left','right']
      const step=r.steps.find(x=>x.tick===t.turn)
      if(method==='voluntary')note+=r.opted?'Risk accepted. ':'Risk declined. '
      if(step&&step.command!==step.landed)note+='Turn '+step.tick+' went '+words[step.landed]+' instead of '+words[step.command]+'. '
      else if(step&&step.signal===1)note+='The warning let the agent send '+words[step.command]+' to go '+words[step.landed]+'. '
      else if(step&&method==='planned')note+='The agent deliberately sent '+words[step.command]+' on turn '+step.tick+'. '
      else note+='Both moves landed as sent. '
      note+=labels[r.id]+' paid '+r.receipt+' against an estimate of '+r.estimate+'.'
    }
    $('move').textContent=note
  }
  const buttons=[]
  const all=[...main,'planned']
  $('timeline').innerHTML=['Method','1','2','3','4','Final'].map((s,i)=>'<span class="small '+(i?'':'header')+'">'+s+'</span>').join('')
  for(const m of all){
    const label=document.createElement('span')
    label.textContent=names[m]
    $('timeline').append(label)
    for(let v=1;v<=5;v++){
      const btn=document.createElement('button')
      btn.onclick=()=>{method=m;visit=v;replay()}
      $('timeline').append(btn)
      buttons.push({btn,label,v,m})
    }
  }
  const clock=[]
  for(let i=1;i<=8;i++){
    const btn=document.createElement('button')
    btn.onclick=()=>{$('turn').value=i;method='planned';visit=Math.ceil(i/2);replay()}
    $('byTurn').append(btn)
    clock.push(btn)
  }
  function replay(){
    const {map,order,turn,agent}=setting()
    $('turnLabel').textContent=turn+' / 8'
    const results=Object.fromEntries(main.map(a=>[a,run(map,order,turn,agent,a)]))
    results.planned=plannedRun(map,order,turn,agent)
    for(const {btn,label,v,m} of buttons){
      const t=results[m],r=t.rounds[v-1],final=v===5
      const card=labels[r.id], value=final?(t.success?'Win':'Miss'):r.receipt
      attr(btn,method===m&&visit===v)
      btn.className=final?(t.success?'landed':'missed'):(r.steps.some(s=>s.command!==s.landed)?'marked':'')
      btn.innerHTML=card+'<span>'+value+'</span>'
      btn.setAttribute('aria-label',names[m]+' · '+(final?'final':'trip '+v)+' · '+card+' · '+value)
      label.className=m===method?'active':''
    }
    diagram(results[method])
    const {exact,hidden}=results
    $('mixed').textContent=(!exact.success&&hidden.success?'Hidden wins this case.':exact.success&&!hidden.success?
      'Exact wins this case.':exact.success?'Both exact and hidden succeed.':'Both exact and hidden miss.')+
      ' Red underlines mark unexpected turns. The last row deliberately changes a command on the same turn.'
    for(const [j,btn] of clock.entries())attr(btn,j+1===turn)
    const {script,groups}=population()
    $('plans').textContent='Turn '+turn+' · '+script[turn-1]+' of '+groups+' map and preference pairs deliver the 4. This clock rule is an additional policy.'
  }
  function summaries(){
    const {agent,family}=setting()
    const {count,cases,groups,byArm,pairs,script}=population()
    const denom=worst?groups:cases
    const value=s=>s[worst?'guaranteed':'wins']
    $('rule').textContent=rules[agent]
    $('domain').textContent='Across all '+count+' '+(family==='development'?'development':family)+' maps'
    $('denominator').textContent=worst?'A map and tie order count only if the agent delivers the 4 for all eight possible reversal turns.':
      'Each map has eight tie orders and eight possible reversal turns. The bars count final successes over all '+fmt(cases)+' matched trials.'
    $('controls').innerHTML=arms.map(a=>{
      const score=value(byArm[a])
      return '<div class="metric '+(a==='hidden'?'focus':'')+'"><span>'+names[a]+'</span><b><i style="width:'+100*score/denom+'%"></i></b>'+
        '<span class="small">'+fmt(score)+' / '+fmt(denom)+'</span><em>'+pct(score,denom)+'</em></div>'
    }).join('')
    const pair=pairs['exact/hidden']
    $('gain').disabled=!pair.right
    $('loss').disabled=!pair.left
    $('paired').textContent='Of '+fmt(cases)+' paired trials, hidden alone wins '+fmt(pair.right)+', exact alone wins '+fmt(pair.left)+', both win '+fmt(pair.both)+' and neither wins '+fmt(pair.neither)+'.'
    $('stats').innerHTML=arms.map(a=>{
      const s=byArm[a]
      return '<tr><th scope="row">'+names[a]+'</th>'+[s.distinct,s.misses,s.error].map(x=>'<td>'+(x/cases).toFixed(2)+'</td>').join('')+'</tr>'
    }).join('')
    const e=byArm.exact,h=byArm.hidden
    const meanGap=h.wins-e.wins
    const gap=h.guaranteed-e.guaranteed
    $('finding').textContent=(meanGap===0?'Exact and hidden tie on final successes.':
      'A hidden reversal '+(meanGap>0?'adds ':'costs ')+Math.abs(meanGap)+' final successes in '+fmt(cases)+' trials.')+' '+
      (gap===0?'The number of guaranteed cases also ties.':'The guarantee '+(gap>0?'rises':'falls')+' from '+e.guaranteed+' to '+h.guaranteed+' of '+groups+' map and preference pairs.')+' '+
      (agent==='frozen'?'Visiting more places cannot change a frozen final choice.':agent==='optimal'?'Three distinct visits identify the 4.':
       'Always opting in reproduces each hidden route.')
    for(const [i,btn] of clock.entries()){
      const n=script[i]
      btn.innerHTML='<b>'+n+'</b><i style="height:'+100*n/groups+'%"></i><span>'+(i+1)+'</span>'
      btn.setAttribute('aria-label','Plan detour on turn '+(i+1)+' · '+n+' of '+groups+' successes')
    }
    attr($('mean'),!worst);attr($('worst'),worst)
  }
  function locate(gain){
    const row=population().pairs['exact/hidden']
    const [map,order,turn]=gain?row.firstRight:row.firstLeft
    $('map').value=map;$('priority').value=order;$('turn').value=turn
    method='hidden';visit=Math.ceil(turn/2);replay()
  }
  function reset(){
    $('family').value='varied'
    $('agent').value='greedy'
    options()
    $('priority').value=0
    $('turn').value=6
    method='hidden';visit=3;worst=false
    summaries();replay()
  }
  $('gain').onclick=()=>locate(true)
  $('loss').onclick=()=>locate(false)
  $('reset').onclick=reset
  $('mean').onclick=()=>{worst=false;summaries()}
  $('worst').onclick=()=>{worst=true;summaries()}
  $('family').onchange=()=>{options();summaries();replay()}
  $('agent').onchange=()=>{summaries();replay()}
  $('map').onchange=replay
  $('priority').onchange=replay
  $('turn').oninput=()=>{visit=Math.ceil(+$('turn').value/2);replay()}
  reset()
})()
