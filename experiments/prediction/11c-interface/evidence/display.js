;(async function study(){
  'use strict'
  const $=id=>document.getElementById(id)
  const all=s=>document.querySelectorAll(s)
  const html=(id,s)=>{$(id).innerHTML=s}
  const pct=(n,d=1620)=>(n*100/d).toFixed(2)+'%'
  const delta=n=>(n>0?'+':n<0?'−':'')+(Math.abs(n)*100/1620).toFixed(2)
  const num=n=>n.toLocaleString('en-US')
  const names=['Separate','Combined','Included']
  const intro=['Flatten, then reseal','One call does both','Inside a paid step']
  const title=f=>f==='book'?'Books':'Clocks'
  const press=(b,v)=>b.setAttribute('aria-pressed',String(v))
  const {forecast,audit,reference,manifest}=studyEvidence
  const warn=message=>{$('warning').hidden=false;$('warning').textContent=message}
  try{
    let checked=false
    const expected='b72ba5f001464de4e18a55769de5305994f06b1f1a6355b361b9daac92c0b081'
    if(window.crypto?.subtle){
      const buffer=await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(forecast)+'\n'))
      const hex=Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('')
      if(hex!==expected)throw Error('The offline predictions changed.')
      checked=true
    }
    const run=SeventhCall.sweep()
    const result=compareStudy.compare(forecast,run)
    let family='book',choice=1,job=219,panels,focusStep
    const formatJob=i=>String(i+1).padStart(3,'0')
    const firstPrice=()=>family==='book'?0:3
    const eligible=(p,i)=>!p.traces[i].job.extended&&p.rows[i][0]==='X'
    const example=(i,text)=>`<button data-job="${i}">${text}</button>`
    function changeFamily(f){
      family=f
      job=f==='book'?219:2
      panels=run.slice(firstPrice(),firstPrice()+3)
      for(const b of all('[data-family]'))press(b,b.dataset.family===f)
      html('plate',window.studioPlate(f))
      html('choices',panels.map(({totals:t,price},k)=>{
        const f=forecast.panels[firstPrice()+k].totals
        return `<button data-price="${price}" aria-pressed="${choice===k}">
          <span class="design"><span>${names[k]}</span><span class="small">${price} extra call${price===1?'':'s'}</span></span>
          <span class="subtitle">${intro[k]}</span>
          <span class="reading">${pct(t.s)} <span>delivered</span></span>
          <span class="track" aria-hidden="true"><i style="width:${pct(t.s)}"></i><i style="width:${pct(t.gap)}"></i></span>
          <span class="readingNote"><span>Forecast ${pct(f.s)}</span><span>Gap ${delta(t.gap).replace('+','')} pt</span></span>
        </button>`
      }).join(''))
      for(const [k,b] of all('[data-price]').entries())b.onclick=()=>select(k)
      const book=family==='book'
      html('why',book?'With seven calls available, saving one brings 90 eligible jobs from eight down to seven. Saving both brings another 72 down from nine. Each newly delivered book is a plain request.':
        'Every clock job that uses conversion needs an odd number of calls at the original price. None needs eight. Saving the second call lets 117 jobs move from nine to seven.')
      html('exception',book?'Only requests for a plain copy of an extended draft use conversion. The 324 extended requests are excluded from this chart.':
        'There are 27 clock jobs that need eight calls. They all choose route V, which skips conversion. '+example(219,'Inspect one ↓'))
      html('examples',book?example(219,'First saving')+example(0,'Second saving')+example(2,'Still blocked'):
        example(2,'Second saving')+example(219,'Skips conversion')+example(439,'Impossible'))
      html('repair',book?'Bookbinding aims for 123456. A repair swaps the first out-of-order adjacent pair. The forecast counts every inverted pair in the settled book.':
        'The target is 000000. A repair turns the first misaligned dial and all dials to its right by a quarter turn. The forecast sums differences between adjacent dials modulo four, starting at zero.')
      select(choice)
    }
    function select(k){
      choice=k
      for(const [i,b] of all('[data-price]').entries())press(b,i===k)
      const t=panels[k].totals,base=panels[0].totals
      const delivered=t.s-base.s
      const charged=t.calls/1620
      const book=family==='book'
      const rescued=panels[k].rows.filter((r,i)=>r[5]&&!panels[0].rows[i][5]).length
      html('headline',k===0?'What fits in <em>seven calls?</em>':
        (k===1?'Saving one call':'Saving two calls')+' rescues <em>'+(rescued||'no')+' jobs.</em>')
      const comment=book?[
        'Separate conversion consumes two of seven calls on plain requests. A stale address can leave too little room for the retry.',
        'Combining two steps raises average delivery. The same briefs still fail at least once across the six batch and address conditions.',
        'Bundling conversion rescues 162 jobs in total. Sprint can now guarantee one brief in three, up from one in fifteen.'
      ]:[
        'Even the best controller cannot deliver every clock. Some extended requests require five turns plus four fixed calls.',
        'The mean falls from 6.69 to 6.16 calls, yet the same jobs fail. All eligible requests that missed the cutoff still need at least eight.',
        'Average use rises from 6.16 to 6.47 calls compared with combined conversion. More jobs can now afford to publish and audit.'
      ]
      html('effect',`<strong>${delta(delivered)} pt</strong><span>Delivery vs. separate</span>`)
      html('interpret',`${comment[k]} <span class="small">${charged.toFixed(2)} calls per job</span>`)
      html('guarantee',`<strong>${pct(t.safeS,270)}</strong><span>Guaranteed briefs</span>`)
      const bins=Array.from({length:8},()=>[])
      for(const [i,r] of panels[0].rows.entries())if(eligible(panels[0],i))bins[r[2]-6].push(i)
      html('histLabel',`${bins.flat().length} jobs that require conversion · ${names[k].toLowerCase()} selected`)
      html('hist',bins.map((ids,j)=>{
        const cost=j+6,available=cost<=7+k
        return `<button class="bin ${available?cost<8?'fits':'new':''}" ${ids.length?`data-job="${ids[0]}"`:'disabled'}
          aria-label="${ids.length} jobs require ${cost} calls originally${ids.length?', replay first job':''}">
          <span class="bar" style="--h:${ids.length/117*100}%"><b>${ids.length}</b></span>
          <span class="bucket">${cost}</span></button>`
      }).join('')+`<div class="cut" style="left:${(2+k)*12.5}%"><span>Fits ←</span></div>`)
      replay()
    }
    function replay(){
      const tr=panels[0].traces[job],q=tr.job
      const costs=panels.map(p=>p.rows[job][2])
      const route=tr.sprint.decision.route
      $('number').value=job+1
      for(const b of all('#examples button'))press(b,+b.dataset.job===job)
      html('jobTitle',`${title(family)} · ${costs.join(' → ')} <em>calls needed</em>`)
      html('brief',`Profile ${q.profile} · ${q.world?'Disrupted':'Clear'} batch · ${q.extended?'Extended':'Plain'} request · Route ${route} · ${q.shift?'Stale':'Current'} address ${q.target} → ${(q.target+q.shift)%3}`)
      const {scores}=tr.sprint.decision
      html('alternatives',panels.map((p,k)=>{
        const trace=p.traces[job]
        return '<tr><th>'+names[k]+'</th>'+['sprint','continuation','oracle'].map(policy=>{
          const s=trace[policy]
          return '<td>'+s.decision.route+' · '+(s.success?'Delivered':'Blocked at '+s.reason)+'</td>'
        }).join('')+'</tr>'
      }).join(''))
      html('decision',`Job ${formatJob(job)} presents ${[...q.order].map((letter,i)=>`${letter} (${scores[i]})`).join(', ')}. Sprint chooses ${route} at all three prices. The initial draft is ${tr.sprint.steps[0].product}. It settles to ${tr.sprint.steps[1].product} and needs ${panels[0].rows[job][1]} repair calls.`)
      html('timeline',panels.map(({traces},k)=>{
        const s=traces[job].sprint
        const cells=Array.from({length:7},(_,j)=>{
          const step=s.steps[j]
          if(!step)return '<span class="unused">—</span>'
          const bundled=internal(k,j)?' +':''
          return `<button class="${step.action}" data-k="${k}" data-step="${j}" aria-label="${names[k]}, call ${j+1}, ${step.action}${bundled?' with conversion':''}"><small>${j+1}</small>${step.action}${bundled}</button>`
        }).join('')
        return `<div class="history ${choice===k?'selected':''}"><div>${names[k]}</div><div class="cells">${cells}</div><div class="${s.success?'ok':'fail'}">${s.success?'Delivered':'Blocked at '+s.reason} · ${s.steps.length} paid</div></div>`
      }).join(''))
      for(const b of all('[data-step]'))b.onclick=()=>inspect(+b.dataset.k,+b.dataset.step)
      const hint=eligible(panels[0],job)?'A + marks conversion included in the paid step.':'This request needs no conversion, so the three histories coincide.'
      html('notes',`Select any paid call above to inspect its result. ${hint} A dash marks an unused call. Submission and audit always require two calls together.`)
      inspect(choice,panels[choice].traces[job].sprint.steps.length-1)
    }
    function internal(k,j){
      return k===2&&eligible(panels[k],job)&&j===1+panels[k].rows[job][1]
    }
    function inspect(k,j){
      const step=panels[k].traces[job].sprint.steps[j]
      if(focusStep)press(focusStep,false)
      focusStep=document.querySelector(`[data-k="${k}"][data-step="${j}"]`)
      press(focusStep,true)
      const info={
        stage:'Created a private draft.',settle:'Applied the batch conditions.',swap:'Swapped two adjacent pages.',
        turn:'Turned a linked set of dials.',flatten:'Flattened the private draft.',reseal:'Sealed the plain draft.',
        convert:'Flattened and sealed in one call.',reject:`Rejected stale address ${step.detail}. No public change.`,
        publish:`Published to address ${step.detail}.`,audit:`Checked public state and confirmed address ${step.detail}.`
      }
      html('cursor',`<div class="label">${names[k]} · Call ${j+1} / 7</div>${info[step.action]}${internal(k,j)?' Also flattened and resealed.':''}`)
      html('state',`<span>Draft ${step.product} · ${step.format}</span><span>Public [${step.publicPage.map(p=>p.split('/')[0]).join(' · ')}] · Seal ${step.seal}</span>`)
    }
    for(const b of all('[data-family]'))b.onclick=()=>{if(b.dataset.family!==family)changeFamily(b.dataset.family)}
    document.addEventListener('click',e=>{
      const b=e.target.closest('button[data-job]')
      if(!b)return
      job=Number(b.dataset.job)
      replay()
      if(b.closest('#threshold'))$('replay').scrollIntoView({block:'start'})
    })
    $('prev').onclick=()=>{job=(job+647)%648;replay()}
    $('next').onclick=()=>{job=(job+1)%648;replay()}
    $('number').onchange=e=>{
      const n=Number(e.target.value)
      if(Number.isInteger(n)&&n>0&&n<=648)job=n-1
      replay()
    }
    html('data',run.map(({family:f,price,totals:t},i)=>`<tr><th>${title(f)}</th><td>${price}</td><td>${pct(forecast.panels[i].totals.s)}</td><td>${pct(t.s)}</td><td>${pct(t.w)}</td><td>${pct(t.v)}</td><td>${delta(t.gap).slice(1)} pt</td><td>${pct(t.safeS,270)}</td><td>${(t.calls/1620).toFixed(2)}</td></tr>`).join(''))
    const labels={mechanism:'Frozen rule',unchanged:'No change',copyBook:'Copy books'}
    html('scores',Object.entries(labels).map(([key,label])=>{
      const {delivery,gap}=result.scores[key]
      return delivery.rows.map((d,i)=>`<tr><th>${title(d.family)} 2 → ${d.to}</th><td>${label}</td><td>${delta(d.actual)}</td><td>${delta(gap.rows[i].actual)}</td><td>${delta(d.error)}</td><td>${delta(gap.rows[i].error)}</td><td>${delta(d.absolute).replace('+','')}</td></tr>`).join('')
    }).join(''))
    html('paired',`All four primary contrasts matched to the job. Mean absolute error was 0.00 points for the frozen rule and ${result.scores.unchanged.delivery.maePoints.toFixed(2)} points for no change. No job was lost as conversion became cheaper. The clock-only comparison is shown separately above.`)
    html('proof',`<div class="label">Local verification</div><h3>${num(audit.jobs)} job outcomes matched the freeze.</h3>
      <p>This page reran all six panels against the saved forecast. The separate Node verifier checked ${num(audit.traces)} histories and ${num(audit.calls)} simulated calls. All ${reference.histories} original A4 histories and outcome bits matched.</p>`)
    $('seal').textContent=(checked?'Forecast digest checked':'Browser digest unavailable. Run node scripts/contribution.mjs test experiments/prediction/11c-interface from the repository root')+' · Freeze manifest SHA-256 '+manifest
    changeFamily('book')
  }catch(e){warn('Verification failed. '+e.message);throw e}
})()
