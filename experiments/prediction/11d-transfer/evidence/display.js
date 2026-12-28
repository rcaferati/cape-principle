;(async function alpineStudy(){
  'use strict'
  const {families,designs,sites,forecast:pre,result:r}=Survey
  const $=id=>document.getElementById(id),all=s=>document.querySelectorAll(s)
  const set=(id,str)=>{$(id).innerHTML=str}
  const assert=(v,msg)=>{if(!v)throw Error(msg)}
  const press=(b,value)=>b.setAttribute('aria-pressed',String(value))
  const raw=(v,d=1)=>(100*v/d).toFixed(2),pct=(v,d)=>raw(v,d)+'%'
  const pt=(v,d=r.scale)=>raw(v,d).replace('-','−')
  const num=x=>x.toLocaleString('en-US')
  const tags={both:'Both unseen',task:'New tasks',interface:'New interfaces'}
  const c=r.conditions,f=pre.conditions,letters='ABC'
  const opts=list=>list.map(x=>`<option>${x}</option>`).join('')
  const sum=(arr,fn)=>arr.reduce((n,x)=>n+fn(x),0)
  const warning=message=>{$('warning').hidden=false;$('warning').textContent=message}
  let panel,ids,index,row,metric='gap',weather=0
  function group(g){
    panel=g
    for(const b of all('[data-panel]'))press(b,b.dataset.panel===g)
    ids=c.flatMap((x,i)=>x.group===g?[i]:[])
    const t=r.groups[g],pred=sum(ids,i=>f[i].total.g)
    const misses=1728-t.correct,changed=sum(ids,i=>c[i].total.wrongValue)
    const pessimistic=sum(ids,i=>c[i].rows.filter((a,j)=>a[8]>f[i].rows[j][8]).length)
    set('caption',tags[g]+' · 144 decisions per condition')
    set('groupTitle',['Trails & Cairns','Bearings & Beacons'][Number(g!=='interface')]+' / '+
       (g==='task'?'Ledger & Batch':'Tandem & Shelter'))
    set('verdict',g==='both'?'Primary test · Transfer failed':'Diagnostic · '+tags[g])
    set('headline',`${pct(t.correct,1728)} of choices right.<br><em>A worse gap forecast.</em>`)
    set('story',`Of ${misses} wrong predictions, ${misses-changed} picked an option with the same delivery rate. `+
      (pessimistic===changed?`In all ${changed} remaining cases, the dispatcher did better than predicted.`:
        `The dispatcher did better than predicted in ${pessimistic} cases and worse in ${changed-pessimistic}.`))
    set('bars',[['Fitted rule',t.modelError],['Carry forward',t.baseError]].map(([name,n])=>
      `<div class="barrow"><div class="row"><span>${name}</span><b>${pt(n)} pt</b></div><div class="track"><i style="width:${pct(n,r.scale*0.02)}"></i></div></div>`).join(''))
    set('baseline',`Simply reusing the training gap of ${pt(r.calibrationGap,6912)} points beat the fitted rule in ${ids.filter(i=>c[i].total.advantage<0).length} of 12 conditions.`)
    set('outcomes',[['Forecast delivery',pct(t.v-pred,6912)],['Observed delivery',pct(t.s,6912)],
      ['Best attainable',pct(t.v,6912)],['Forecast gap',pt(pred,6912)+' pt'],['Observed gap',pt(t.g,6912)+' pt']]
      .map(([label,n])=>`<div><span>${label}</span><strong>${n}</strong></div>`).join(''))
    resetExample()
  }
  function resetExample(){
    weather=0
    index=ids[0]
    row=panel==='both'?30:firstMismatch(index)
    matrix()
    replay()
  }
  function firstMismatch(i){
    const which=c[i].rows.findIndex((a,j)=>a[8]!==f[i].rows[j][8])
    return which>=0?which:Math.max(0,c[i].rows.findIndex((a,j)=>a[3]!==f[i].rows[j][3]))
  }
  function matrix(){
    const key={gap:'g',delivery:'s',safe:'safe'}[metric]
    const denominator=key==='safe'?144:576
    const value=n=>raw(n,denominator)+(key==='g'?'':'%')
    const width=n=>pct(n,denominator*(key==='g'?.06:1))
    for(const b of all('[data-metric]'))press(b,b.dataset.metric===metric)
    set('scale',key==='g'?'0 to 6 points · lower is better':'0 to 100% · higher is better')
    let html='<span>Task / Interface</span>'+[0,2,5].map(a=>`<span>+${a} ticks</span>`).join('')
    for(const i of ids){
      const {family,design,slack,total}=c[i]
      const a=f[i].total[key],b=total[key]
      if(!slack)html+=`<div class="pair">${families[family]}<small>${designs[design]}</small></div>`
      html+=`<button data-i="${i}" aria-pressed="${i===index}" aria-label="${families[family]}, ${designs[design]}, plus ${slack}, ${metric} forecast ${value(a)}, observed ${value(b)}">
        <span><b>${value(a)}</b><b>${value(b)}</b></span><i style="--wide:${width(a)}"></i><i style="--wide:${width(b)}"></i></button>`
    }
    set('matrix',html)
    for(const b of all('[data-i]'))b.onclick=()=>{
      index=Number(b.dataset.i)
      row=firstMismatch(index)
      weather=0
      replay()
    }
    set('chartHelp',`Select a cell to load it in the replay. Each budget adds 0, 2 or 5 ticks to the fastest calm Ledger time for the site. `+
      (key==='safe'?'Guaranteed coverage counts the choices that earn a receipt in all four weathers.':
      key==='s'?'Delivery averages all four equally likely weather outcomes, including impossible requests.':
      'A gap of zero can mean the dispatcher did everything possible, even if no option could finish.'))
  }
  function step(i,desired){
    index=i;row=desired;weather=0;replay()
  }
  function seek(equal){
    const offset=144*ids.indexOf(index)+row
    for(let d=1;d<=1728;d++){
      const k=(d+offset)%1728,i=ids[Math.floor(k/144)],j=k%144
      const a=c[i].rows[j],b=f[i].rows[j]
      if(a[3]!==b[3]&&((a[8]===b[8])===equal)){step(i,j);return}
    }
  }
  function replay(){
    const {family,design,slack,total}=c[index]
    const p=f[index].rows[row],a=c[index].rows[row]
    const [site,order]=a
    for(const b of all('[data-i]'))press(b,+b.dataset.i===index)
    for(const b of all('[data-slack]'))press(b,+b.dataset.slack===slack)
    for(const b of all('[data-weather]'))press(b,+b.dataset.weather===weather)
    const name=families[family]+' / '+designs[design]
    const err=pt(total.modelError,6912)
    set('conditionRead',`<b>${name} · +${slack}</b> &nbsp; ${total.correct}/144 choices right. Gap error ${err} pt for the model and ${pt(total.baseError,6912)} pt for carry-forward.`)
    $('site').value=site;$('order').value=order
    const job={family,design,slack,site,order}
    const sim=Alpine.simulate(job,sites,dispatch)
    const {budget,offers}=sim.view
    const scores=offers.map(o=>5*o.setup+4*o.work+2*o.delay)
    const {counts,chosen,s,v,masks}=Alpine.outcome(sim)
    assert(sim.position===a[2]&&chosen===a[3]&&s===a[8]&&v===a[7]&&masks.every((x,j)=>x===a[4+j]),'Observed replay changed')
    assert(scores.indexOf(Math.min(...scores))===p[2]&&p[3]===order[p[2]],'Forecast replay changed')
    const target=sites[24*family+site-1].goal
    const task=[`Trace both legs of a ${target.join(' × ')} trail`,`Stack ${target[0]} stones`,`Turn from 0 to mark ${target[0]} on a 24-mark compass`,`Light ${target[0]} beacons from a single flame`][family]
    set('jobTitle',`${families[family]} <em>on ${designs[design]}</em>`)
    set('caseID',`${tags[panel]} · Site ${site} · ${order}`)
    set('mission',`${task} and issue a receipt in <b>${budget} ticks</b>.`)
    const desc=p[3]===chosen?'Choice and value match.':p[8]===s?'Different choices, equal delivery.':
      `The dispatcher succeeds in ${Math.abs(s-p[8])} ${s>p[8]?'more':'fewer'} weather ${Math.abs(s-p[8])===1?'condition':'conditions'}.`
    set('choice',`<span>Forecast <b>${p[3]} · ${p[8]}/4</b></span><span>Observed <b>${chosen} · ${s}/4</b></span><span>${desc}</span>`)
    const orderPlan=[...order].map((key,i)=>{
      const {setup,work,delay}=offers[i],t=setup+work
      const planned=t+Math.ceil(delay/2)
      const ranking=t>budget?'Too late':planned+(t+delay>budget?2:0)+(planned>budget?2:0)
      return {key,setup,work,delay,clear:t,score:scores[i],ranking}
    })
    set('why',`<div class="tableShell"><table><thead><tr><th>Offer</th><th>Setup</th><th>Work</th><th>Max delay</th><th>Model score</th><th>Dispatcher</th><th>Receipts</th></tr></thead><tbody>${orderPlan.map(o=>`<tr><th>${o.key}</th><td>${o.setup}</td><td>${o.work}</td><td>${o.delay}</td><td>${o.score}</td><td>${o.ranking}</td><td>${counts[letters.indexOf(o.key)]} / 4</td></tr>`).join('')}</tbody></table></div>`)
    const labels={fit:'Fit',load:'Load',work:'Work',shelter:'Cover',couple:'Link',wait:'Wait',receipt:'Verify'}
    const steps=i=>sim.runs[letters.indexOf(order[i])][weather]
    const glyph={fit:'F',load:'L',work:'W',shelter:'S',couple:'T',wait:'·',receipt:'✓'}
    set('legend',['F fit','L load',design===2?'T couple':design===3?'S shelter':'','· wait','W work','✓ receipt']
      .filter(Boolean).map(label=>'<span>'+label+'</span>').join(''))
    set('tracks',orderPlan.map((o,i)=>{
      const history=steps(i),time=o.clear+Math.ceil(weather*o.delay/3)
      const reached=time<=budget
      const role=[p[2]===i?'Forecast':'',a[2]===i?'Observed':''].filter(Boolean).join(' + ')
      return `<div class="lane"><div class="identity"><strong>${o.key}</strong><span>${role||'Other'}</span></div>
        <div class="ticks" style="--n:${budget}">${Array.from({length:budget},(_,k)=>{
          if(k>=history.length)return '<span>–</span>'
          const action=history[k][0]
          return `<button class="${action}" data-lane="${i}" data-tick="${k}" aria-label="${o.key}, tick ${k+1}, ${labels[action]}">${glyph[action]}</button>`
        }).join('')}</div>
        <div class="${reached?'success':'lost'}">${time} needed · ${reached?'Verified':'Too late'}</div></div>`
    }).join(''))
    function inspect(i,k){
      const [op,state]=steps(i)[k]
      for(const b of all('[data-tick]'))press(b,+b.dataset.lane===i&&+b.dataset.tick===k)
      const descriptions={fit:'Prepare equipment',load:'Load supplies',work:'Advance task',wait:'Wait for weather',
        couple:'Connect tandem rig',shelter:'Assemble shelter',receipt:'Verify target and issue receipt'}
      set('call',`<span>Offer ${order[i]} · Tick ${k+1} / ${budget} · ${descriptions[op]}</span><span>State ${state.join(', ')} → Goal ${target.join(', ')}</span>`)
    }
    for(const b of all('[data-tick]'))b.onclick=()=>inspect(+b.dataset.lane,+b.dataset.tick)
    inspect(a[2],steps(a[2]).length-1)
  }
  function boot(){
    const data=r.bootstrap.map(n=>100*n/r.scale)
    const bins=Array(32).fill(0)
    for(const n of data)bins[Math.floor((n+3)*8)]++
    const peak=Math.max(...bins)
    const range=r.interval.map(x=>pt(x)).join(' to ')
    set('interval',`The fitted model’s advantage was <b>${pt(r.groups.both.advantage)} points</b>. The central 95% interval ran from <b>${range}</b>. Passing required at least +1.00 point and a positive lower endpoint.`)
    set('hist',bins.map((n,i)=>`<i style="height:${n/peak*82}%" class="${i>=24?'pos':''}"></i>`).join('')+
      `<div class="mark" style="left:${(3+100*r.groups.both.advantage/r.scale)*25}%"><span>${pt(r.groups.both.advantage)}</span></div>`+
      [-3,-2,-1,0,1].map(n=>`<span class="axis ${n===0?'zero':''}" style="left:${(3+n)*25}%"><b>${n>0?'+':''}${n}</b></span>`).join(''))
    $('hist').setAttribute('aria-label',`Histogram of 2,000 paired site draws. Central 95 percent interval ${range} percentage points.`)
  }
  try{
    const support=!!window.crypto?.subtle
    if(support){
      for(const [obj,id] of [[pre,'aeac073b1781b47e2a48c0d6f26d6f741e2feaf22bd8bfc90bb0686382b8a801'],
        [r,'1574b897b4d7e9356e5c3295d05c2b9193af422ea9ca4453277e08fc99fb7eb2'],
        [sites,'7d59a9bd73110e882acf5f718ac7f21d1a5d58a17d983fb9d144c1252b419537']]){
        const bytes=new TextEncoder().encode(JSON.stringify(obj)+'\n')
        const hash=await window.crypto.subtle.digest('SHA-256',bytes)
        assert([...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('')===id,'Packaged records changed')
      }
    }
    set('site',opts(Array.from({length:24},(_,i)=>i+1)))
    set('order',opts(c[0].rows.slice(0,6).map(a=>a[1])))
    for(const b of all('[data-panel]'))b.onclick=()=>group(b.dataset.panel)
    for(const b of all('[data-metric]'))b.onclick=()=>{metric=b.dataset.metric;matrix()}
    for(const b of all('[data-slack]'))b.onclick=()=>{
      const here=c[index]
      index=c.findIndex(x=>x.family===here.family&&x.design===here.design&&x.slack===+b.dataset.slack)
      replay()
    }
    for(const b of all('[data-weather]'))b.onclick=()=>{weather=+b.dataset.weather;replay()}
    $('order').onchange=$('site').onchange=()=>{
      row=(Number($('site').value)-1)*6+$('order').selectedIndex
      replay()
    }
    $('next').onclick=()=>seek(false)
    $('neutral').onclick=()=>seek(true)
    $('example').onclick=()=>group('both')
    group('both')
    boot()
    set('check',`Two local commitments recorded the design before training and the forecast before evaluation. Verification covered ${num(r.audit.decisions)} choices, ${num(r.audit.executions)} executions and ${num(r.audit.ticks)} ticks, including calibration.`)
    $('seal').textContent=(support?'Packaged records checked.':'Digest check unavailable here.')+' Forecast manifest SHA-256 '+r.forecastID
    window.addEventListener('error',e=>warning(e.message))
  }catch(e){warning(e.message);throw e}
})()
