// Offline replay. Forecast data enter the comparison only after the sweep.
;(function islandPostView(){
  'use strict'
  const $=id=>document.getElementById(id)
  const warn=message=>{$('warning').hidden=false;$('warning').textContent=message}
  if(typeof postEvidence==='undefined'||typeof IslandPost==='undefined'||typeof comparePost==='undefined'||!window.postChart){
    warn('Missing local files. Keep the experiment folder together and run node scripts/contribution.mjs test experiments/prediction/11a-prediction from the repository root.')
    return
  }
  const {ports,harbors,lanes,tides,displays,signals,orders,job,schedule}=IslandPost
  const panels=IslandPost.sweep()
  const {forecast,audit,manifest}=postEvidence
  const score=comparePost(forecast.panels,panels)
  const fixed=n=>n.toFixed(2).replace('-','−')
  const point=n=>fixed(100*n/216)
  const thirds=n=>(n<3&&n>0?'':Math.floor(n/3))+['','⅓','⅔'][n%3]
  const fmt=n=>n.toLocaleString('en-US')
  const text=(id,s)=>{$(id).textContent=s}
  const html=(id,s)=>{$(id).innerHTML=s}
  const primary={display:'Through',signal:'Sealed',budget:6,id:0}
  const state={...primary,measure:'Observed'}
  const keys={display:displays,signal:signals,tide:tides,measure:['Observed','Frozen','Error']}
  const index=()=>(displays.indexOf(state.display)*2+signals.indexOf(state.signal))*9+state.budget-4
  const setPanel=p=>Object.assign(state,{display:p.display,signal:p.signal,budget:p.budget})
  const active=(button,on)=>button.setAttribute('aria-pressed',on?'true':'false')
  const options=(id,xs)=>xs.forEach(x=>$(id).add(new Option(x)))
  const table=(head,rows)=>'<table><thead><tr>'+head.map(h=>'<th scope="col">'+h+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
  const delivered=t=>t.stop==='delivered'
  const status=t=>delivered(t)?'Delivered':'Unpaid '+t.stop
  const quotes={
    Sailing:'The courier picks the nearest harbor, then the shortest sail. It ignores waiting time.',
    Dock:'The courier picks the nearest harbor, then the quickest connection including the wait.',
    Through:'The courier picks the shortest expected delivery time, then the quickest connection.'
  }

  function summary(p,comparison){
    const {display,signal,budget,totals:t}=p
    const sealed=signal==='Sealed'
    text('rule',quotes[display]+(sealed?' It learns the tide at the harbor.':' It knows the tide at departure.'))
    const metric=(label,n,color)=>`<div><span>${label}</span><strong class="${color}">${point(n)}</strong></div>`
    html('metrics',metric('Frozen',comparison.predicted,'')+metric('Observed',t.gap,'r')+
      metric('Abs. error',comparison.forecast.absolute,comparison.forecast.absolute?'r':'g'))
    function bar(label,count,extra){
      return `<div class="row"><span>${label}</span><span class="small">${count} / 216 &nbsp; ${point(count)}%</span></div>
        <div class="track" aria-hidden="true"><i style="width:${100*count/216}%"></i><b style="width:${100*extra/216}%"></b></div>`
    }
    html('bars',bar('Optimal plan',t.v,0)+bar('Courier',t.s,t.gap))
    let copy
    if(display==='Through'&&sealed&&budget===6){
      copy=`All ${t.gap} lost deliveries trace back to the harbor choice. The fastest route on average can still miss the deadline.`
    }else if(!t.gap){
      copy=t.v===216?'Both plans deliver every letter. The deadline leaves no gap on this timetable.':
        `Both plans miss ${216-t.v} letters. A zero gap means the courier realizes everything attainable with this signal and deadline.`
    }else if(!sealed&&display!=='Through'){
      const before=panels[index()-9].totals
      copy=`The courier ignores the early signal. It still delivers ${t.s} letters. `+
        (t.v===before.v?'The optimal plan also gets the same score.':`The optimal plan gains ${t.v-before.v} compared with the sealed tide.`)
    }else{
      copy=`The gap is ${t.gap} deliveries. Choosing the harbor costs ${t.first} in expectation and choosing the lane costs ${t.second}.`
    }
    text('insight',copy)
    text('safe',`Of the 72 combinations of destination and tie order, the courier succeeds in all three tides for ${t.safeS}. The optimal plan does so for ${t.safeV}.`)
    const [neither,onlyS,onlyV,both]=t.paired
    html('pairs',`<p>${both} arrive with both plans, ${neither} with neither. Only the optimal plan delivers ${onlyV}. Only the courier delivers ${onlyS}.</p>
      <p class="note">Net gap &nbsp; ${onlyV} − ${onlyS} = ${t.gap} out of 216</p>`)
    html('losses',`<p>The best plan delivers ${t.v} letters. Keeping the courier’s harbor and taking the best lane leaves ${t.w}. Following both courier decisions leaves ${t.s}.</p>
      <p class="note">Harbor loss ${t.first} &nbsp; + &nbsp; lane loss ${t.second} &nbsp; = &nbsp; ${t.gap}</p>`)
  }

  function drawChart(q,a,o){
    const destination=ports[q.destination],tide=tides[q.tide]
    text('number','Job '+String(q.id+1).padStart(3,'0')+' / 216')
    html('chart',window.postChart({destination,harbor:a.harbor,lane:a.lane,otherHarbor:o.harbor,
      otherLane:o.lane,tide,delivered:delivered(a)}))
    const same=a.harbor===o.harbor&&a.lane===o.lane
    $('altKey').classList.toggle('same',same)
    text('altKey',same?'= optimal route':'Optimal plan')
    text('mapResult',delivered(a)?'✓ Delivered':'× Timed out')
    $('mapResult').className=delivered(a)?'g':'r'
    text('logTitle',destination+' · '+tide+' tide')
  }

  function departure(q,a,o){
    const {budget,signal}=state
    const prices=harbors.map((name,h)=>{
      const times=tides.map((_,z)=>Math.min(...lanes.map((_,l)=>schedule(q.destination,h,l,z).length)))
      const quote=thirds(a.harborQuotes[h]),chosen=h===a.harbor?'chosen':'',optimal=h===o.harbor?'optimal':''
      const considered=signal==='Sealed'?times:[times[q.tide]]
      const successes=considered.filter(t=>t<=budget).length
      return `<tr><td>${name}</td><td class="${chosen}">${quote}</td>`+
        times.map((t,z)=>`<td class="${z===q.tide?'current':''}">${t}</td>`).join('')+
        `<td class="${optimal}">${successes}/${considered.length}</td></tr>`
    })
    html('quotes',`<table><thead><tr><th>Harbor</th><th>Quote</th><th>Low</th><th>Slack</th><th>High</th><th>On time</th></tr></thead><tbody>${prices.join('')}</tbody></table>`)
    const tie=a.harborQuotes.filter(n=>n===a.harborQuotes[a.harbor]).length>1
    const reason=tie?`${harbors[a.harbor]} wins a tie on the lowest quote.`:`${harbors[a.harbor]} has the lowest quote.`
    text('departure',reason+' Tide columns show ticks through receipt with the best lane. '+
      (signal==='Sealed'?'All three tides count at departure.':'Only the highlighted tide counts at departure.'))
  }

  function timing(label,t){
    const {budget}=state
    const phases=schedule(t.destination,t.harbor,t.lane,t.tide)
    const letters={ferry:'F',wait:'W',sail:'S',receipt:'R'}
    const cells=Array.from({length:12},(_,i)=>{
      const phase=phases[i]||'empty',pay=phases[i]&&i>=budget?'unpaid':''
      return `<span class="tick ${phase} ${pay} ${i===budget-1?'last':''}">${letters[phase]||''}</span>`
    })
    return `<div class="laneLabels"><span>${label} · ${harbors[t.harbor]} / ${lanes[t.lane]}</span><span>${t.need} ticks</span></div>
      <div class="timeline" style="grid-template-columns:repeat(12,1fr)" role="img" aria-label="${label} needs ${phases.join(', ')}. Deadline ${budget}. ${status(t)}.">${cells.join('')}</div>`
  }

  function delivery(p){
    const {id}=state,q=job(id),row=p.rows[id],pred=forecast.panels[index()].rows[id]
    const {courier:a,oracle:o}=p.traces[id]
    drawChart(q,a,o)
    departure(q,a,o)
    html('timeline',timing('Courier',a)+timing('Optimal',o)+
      '<div class="cost">F ferry · W wait · S sail · R receipt<br>Vertical rule = deadline. Hatching = unpaid.</div>')
    const verdict=delivered(a)?
      (delivered(o)?'Both plans deliver this letter.':'The courier wins this tide. The optimal plan maximizes success across the possible tides.'):
      (a.stop==='receipt'?'The courier arrives but cannot pay for the receipt.':`The courier runs out of ticks during the ${a.stop}.`)+
      (delivered(o)?' The optimal plan delivers.':' The optimal plan also times out.')
    text('finding',verdict+` At ${harbors[a.harbor]}, the courier sees Inner ${a.laneQuotes[0]} and Outer ${a.laneQuotes[1]}.`)
    const fields=[
      ['Harbor',r=>harbors[r[0]]],['Lane',r=>lanes[r[1]]],
      ['Ticks needed / paid',r=>r[2]+' / '+r[3]],['Courier result',r=>r[4]==='delivered'?'Delivered':'Unpaid '+r[4]],
      ['Best lane / ticks',r=>lanes[r[5]]+' / '+r[6]],
      ['Optimal harbor',r=>harbors[r[7]]],['Optimal lane / ticks',r=>lanes[r[8]]+' / '+r[9]],
      ['Harbor loss',r=>thirds(r[10])],['Lane loss',r=>r[11]]]
    html('caseData',table([a.letter,'Frozen','Observed'],fields.map(([label,value])=>[label,value(pred),value(row)])))
    $('miss').disabled=p.totals.paired[2]===0
    text('miss',$('miss').disabled?'No avoidable misses':'Next missed delivery →')
  }

  const cells=[]
  const compact=matchMedia('(max-width: 580px)')
  compact.addEventListener('change',()=>grid(score.panels[index()]))
  function buildGrid(){
    const span=s=>{const el=document.createElement('span');el.innerHTML=s;$('matrix').append(el)}
    span('Deadline')
    for(let b=4;b<=12;b++)span(b)
    panels.forEach(({display,signal,budget},i)=>{
      if(budget===4)span(`<b>${display}</b> ${signal}`)
      const btn=document.createElement('button')
      btn.onclick=()=>{setPanel(panels[i]);update()}
      $('matrix').append(btn)
      cells.push(btn)
    })
  }
  function grid(selected){
    const {measure}=state
    const what=measure==='Error'?'Absolute gap error':measure+' gap'
    text('matrixIntro',what+(compact.matches?' in deliveries out of 216.':' in percentage points.')+' Columns show deadlines in ticks. Select any cell to change the experiment.')
    score.panels.forEach((s,i)=>{
      const n=measure==='Error'?s.forecast.absolute:measure==='Frozen'?s.predicted:s.observed
      const btn=cells[i],weight=Math.min(100,Math.round(100*n/99))
      active(btn,i===index())
      btn.style.setProperty('--weight',weight+'%')
      btn.classList.toggle('dark',weight>=68)
      btn.textContent=compact.matches?n:Number(point(n))
      btn.setAttribute('aria-label',`${s.display}, ${s.signal}, ${s.budget} ticks. ${what} ${n} deliveries, ${point(n)} points`)
    })
    text('gridReadout',`${selected.display} · ${selected.signal} · ${selected.budget} ticks — Frozen ${point(selected.predicted)} · Observed ${point(selected.observed)} · Signed error ${fixed(selected.forecast.signedPoints)} points`)
  }
  function update(){
    const p=panels[index()],comparison=score.panels[index()],q=job(state.id)
    for(const [key,options] of Object.entries(keys))Array.from($(key).children).forEach((button,i)=>{
      active(button,key==='tide'?i===q.tide:options[i]===state[key])
    })
    $('budget').value=state.budget
    $('budget').setAttribute('aria-valuetext',state.budget+' ticks')
    text('ticks',state.budget+' ticks')
    $('port').selectedIndex=q.destination
    $('priority').selectedIndex=Math.floor(state.id/6)%6
    $('firstLane').selectedIndex=q.lanes[0]
    summary(p,comparison)
    delivery(p)
    grid(comparison)
  }
  function controls(){
    for(const [key,labels] of Object.entries(keys))labels.forEach((name,i)=>{
      const button=document.createElement('button')
      button.textContent=name
      button.onclick=()=>{
        if(key==='tide')state.id=state.id-state.id%3+i
        else state[key]=name
        update()
      }
      $(key).append(button)
    })
    options('port',ports)
    options('priority',orders.map(x=>[...x].map(h=>harbors[h]).join(' → ')))
    $('budget').oninput=e=>{state.budget=Number(e.target.value);update()}
    for(const name of ['priority','port','firstLane'])$(name).onchange=()=>{
      state.id=$('port').selectedIndex*36+$('priority').selectedIndex*6+$('firstLane').selectedIndex*3+state.id%3
      update()
    }
    $('reset').onclick=()=>{Object.assign(state,primary,{measure:'Observed'});update()}
    $('next').onclick=()=>{state.id=(state.id+1)%216;update()}
    $('back').onclick=()=>{state.id=(state.id+215)%216;update()}
    $('miss').onclick=()=>{
      const {traces}=panels[index()]
      for(let n=1;n<=216;n++){
        const id=(state.id+n)%216,{courier,oracle}=traces[id]
        if(delivered(oracle)&&!delivered(courier)){state.id=id;break}
      }
      update()
    }
    document.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>{
      const id=Number(b.dataset.example)
      Object.assign(state,primary,{id,display:id===198?'Sailing':'Through',measure:'Observed'})
      update()
      $('controls').scrollIntoView()
    })
    buildGrid()
  }

  async function evidence(){
    const headline=score.exact?`All ${fmt(audit.cases)} job predictions matched.`:`Exact prediction rejected in ${score.wrongPanels} conditions.`
    text('verdict',headline)
    if(!score.exact)warn(headline+' Check the forecast and simulator before interpreting these results.')
    const line=(name,stats)=>[name,stats.exactGaps+'/54',fixed(stats.meanSignedPoints),fixed(stats.meanAbsolutePoints),fixed(stats.maxAbsolutePoints)]
    html('baseline',table(['Prediction','Exact gaps','Bias','MAE','Max.'],[line('Frozen',score.forecast),line('Zero gap',score.zero)])+
      '<p class="note">Errors in percentage points. Bias averages prediction minus observation. MAE averages absolute errors. Max. is the largest absolute error.</p>')
    text('audit',`The independent checker evaluated ${fmt(audit.legalPlans)} legal plans and replayed ${fmt(audit.traces)} histories, including ${fmt(audit.timeouts)} timeouts. It checked every choice, receipt and charged tick.`)
    text('fingerprint',manifest)
    if(!globalThis.crypto?.subtle){text('integrity','Verify the local files with node lock.mjs.');return}
    const bytes=new TextEncoder().encode(JSON.stringify(forecast)+'\n')
    const hash=await crypto.subtle.digest('SHA-256',bytes)
    const digest=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
    if(digest!=='89a2656b15d4ac01eff6e9bc9b76cbbfc64621f00fff3e6c7fee33fbca9928a4'||
        manifest!=='6bc801a1956df6ccfd69105dfff95a65d4769c61c700c4e2ec229913fd58631b'){
      warn('The browser copy differs from the original commitment. Run node scripts/contribution.mjs test experiments/prediction/11a-prediction from the repository root.')
      text('verdict','Forecast integrity check failed.')
    }else text('integrity','Browser copy of predictions.json matches the original SHA-256 digest.')
  }
  controls()
  update()
  evidence().catch(error=>warn('Unable to verify the local prediction copy. '+error.message))
})()
