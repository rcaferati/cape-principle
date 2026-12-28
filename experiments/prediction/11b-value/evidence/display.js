;(function printRoomView(){
  'use strict'
  const $=id=>document.getElementById(id)
  const html=(id,v)=>{$(id).innerHTML=v}
  const text=(id,v)=>{$(id).textContent=v}
  const warn=v=>{text('warning',v);$('warning').hidden=false}
  if(!window.pressPlate||typeof printEvidence==='undefined'||typeof scorePress==='undefined'||typeof PrintRoom==='undefined'){
    warn('Missing local files. Keep the experiment folder together and run node scripts/contribution.mjs test experiments/prediction/11b-value from the repository root.')
    return
  }
  const {papers,orders,presses,conditions}=PrintRoom
  // The forecast is read by the comparison only after all presses have run.
  const panels=PrintRoom.sweep()
  const {forecast,audit,manifest}=printEvidence
  const score=scorePress(forecast.panels,panels)
  let weight=50,paper=0,priority=0
  const index=()=>paper*6+priority
  const current=()=>panels[weight].rows[index()]
  const fixed=(x,d=2)=>x.toFixed(d).replace('-','−')
  const short=x=>Number(x.toFixed(2)).toString().replace('-','−')
  const fmt=n=>n.toLocaleString('en-US')
  const signed=n=>(n>0?'+':'')+short(n)
  const pad=x=>x.split('').join(' › ')
  const table=(headers,rows)=>'<table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(cells=>'<tr>'+cells.map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
  const colors=['#ae361f','#096454','#393643']
  const svg=(w,h,description,content)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${description}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`
  const label=(x,y,s,anchor='start',size=13,color='var(--ink)',font='var(--mono)')=>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${font}" font-size="${size}" fill="${color}">${s}</text>`

  function rankGraphic(row){
    const [rank,truth,,est,,means]=row
    const w=Math.max(270,$('ranking').clientWidth),h=w>400?183:165
    const margin=w>380?101:79,step=(h-49)/2
    const y=i=>38+i*step
    const f=w>380?14:12
    const col=id=>colors[presses.indexOf(id)]
    let s=label(0,12,'Perceived','start',12,'var(--muted)')+label(w,12,'Actual mean','end',12,'var(--muted)')
    for(let i=0;i<3;i++){
      const a=rank[i],b=truth[i],ai=presses.indexOf(a),bi=presses.indexOf(b)
      const first=est[ai]/100,second=means[bi]
      s+=`<path d="M${margin},${y(i)} H${w-margin}" stroke="var(--line)" stroke-dasharray="2 4"/>`
      s+=label(0,y(i)+5,a+' '+short(first),'start',f,col(a))
      s+=label(w,y(i)+5,second+' '+b,'end',f,col(b))
    }
    for(const p of [...rank].reverse()){
      const left=y(rank.indexOf(p)),right=y(truth.indexOf(p))
      const route=`M${margin} ${left} C${w*.5} ${left} ${w*.5} ${right} ${w-margin} ${right}`
      s+=`<path d="${route}" fill="none" stroke="var(--paper)" stroke-width="8"/>
          <path d="${route}" fill="none" stroke="${col(p)}" stroke-width="${rank[0]===p?3.8:1.9}"/>
          <circle cx="${margin}" cy="${left}" r="4" fill="${col(p)}"/><circle cx="${w-margin}" cy="${right}" r="4" fill="${col(p)}"/>`
    }
    html('ranking',svg(w,h,'Rank positions. Estimated '+pad(rank)+'. Actual '+pad(truth)+'. Equal values sorted by priority.',s))
    text('pairCount',row[7]+' / '+row[8]+' pairs reversed')
  }

  function oneBrief(){
    const row=current(),[rank,truth,fresh,est,errs,means]=row
    const t=panels[weight].traces[index()]
    const chosen=rank[0],pos=presses.indexOf(chosen)
    const offers=presses.map(id=>t.offers.find(a=>a[0]===id))
    const cells=(fn)=>'<tr>'+presses.map((id,i)=>fn(id,i)).join('')+'</tr>'
    const line=(value,name,cls='')=>`<td class="${cls}"><b>${name}</b>${value}</td>`
    html('values','<table aria-label="Press estimates and actual yields"><thead><tr>'+
      presses.map((id,i)=>`<th scope="col" aria-label="Press ${id}, Fresh ${offers[i][1]}, Rub ${offers[i][2]}">Fresh ${offers[i][1]} · Rub ${offers[i][2]}</th>`).join('')+'</tr></thead><tbody>'+
      cells((id,i)=>line(short(est[i]/100),id===chosen?'Estimate ✓':'Estimate',id===chosen?'pick':''))+
      cells((id,i)=>line(means[i],means[i]===row[12]?'Best mean':'Actual mean',means[i]===row[12]?'best':''))+
      cells((id,i)=>line(signed(errs[i]/100),'Error','error'))+'</tbody></table>')
    text('calculation',`Press ${chosen} ranks first at ${100-weight}% × ${offers[pos][1]} + ${weight}% × ${offers[pos][2]} = ${short(est[pos]/100)}.`)
    rankGraphic(row)
    const metric=(key,v,cls='')=>`<div><span>${key}</span><strong class="${cls}">${v}</strong></div>`
    html('decision',metric('Chosen',chosen+' · '+row[11])+metric('Best',truth[0]+' · '+row[12],'g')+
      metric('Gap',row[13],row[13]?'r':'g'))
    const tied=est.filter(e=>e===est[pos]).length>1
    const bottom=means.filter(e=>e===row[12]).length>1
    const delta=row[13]-row[14]
    const before=panels[0].rows[index()]
    const every=errs.every((e,i)=>Math.abs(e)<Math.abs(before[4][i]))
    let why
    if(tied)why=`The top estimates tie. ${chosen} has priority among them in ${pad(orders[priority])}. `+
      (!row[13]?'The tie order selects a best press.':est[presses.indexOf(truth[0])]===est[pos]?
        `Giving ${truth[0]} priority would recover ${row[13]} stamps.`:
        `The best press, ${truth[0]}, ranks third. Changing the tie order alone cannot recover the full gap.`)
    else if(bottom&&!row[13])why=`B and C both average ${row[12]}. Choosing ${chosen} costs nothing against the best mean. Their worst cures yield ${row[6][1][0]} and ${row[6][2][0]} respectively.`
    else if(paper===0&&weight===50)why='Each estimate is half as far from the truth as it was with Fresh alone. The agent now picks B over A and loses 10 stamps per sheet.'
    else if(paper===0&&(weight===34||weight===35))why=`A’s estimate minus B’s is ${signed((est[0]-est[1])/100)}. The true advantage stays +10. ${weight===34?'Add one point of Rub weight to reverse the choice.':'One step back to 34% recovers ten stamps.'}`
    else if(every&&delta>0)why=`Each estimate is closer than with Fresh alone, yet changing from ${fresh} to ${chosen} costs ${delta} stamps.`
    else if(row[13]===0&&row[7]===0)why=errs.every(e=>e!==0)?'Every estimate is wrong. The order is right, so the agent still selects a press with the highest mean.':'The ranking preserves the best choice. The agent realizes all the available value.'
    else if(row[13]===0)why='The two lower presses trade places. The top press stays correct, so this ranking error costs zero stamps.'
    else why=`${chosen} leads the estimates but ${truth[0]} delivers ${row[13]} more stamps on average. `+
      (delta===0?'The Fresh baseline has the same gap.':`The gap is ${Math.abs(delta)} ${delta>0?'larger':'smaller'} than with Fresh alone.`)
    text('why',why)
  }

  function ledger(){
    const row=current(),prior=forecast.panels[weight].rows[index()]
    html('receipts',table(['Press','Cool','Normal','Warm','Mean'],presses.map((id,i)=>[id,...row[6][i],row[5][i]])))
    text('floor',`Worst cure for the chosen press, ${row[15]}. The best guaranteed yield is ${row[16]}. Estimated and actual ties follow ${pad(orders[priority])}.`)
    const items=[['Ranking',r=>pad(r[0])],['True order',r=>pad(r[1])],['Chosen',r=>r[0][0]],
      ['Value',r=>r[11]],['Gap',r=>r[13]]]
    html('pred',table(['This brief','Frozen','Observed'],items.map(([label,v])=>[label,v(prior),v(row)])))
    text('identity',`Fresh alone picks ${row[2]} with gap ${row[14]}. Its signed error predicting this gap is ${signed(row[14]-row[13])}.`)
    const id=$('inspect').selectedIndex?$('inspect').value:row[0][0]
    const run=panels[weight].traces[index()].runs[presses.indexOf(id)*3+$('cure').selectedIndex]
    const sheet=(name,mask)=>`<span class="small">${name} · ${mask.split('1').length-1} / 100</span><figure aria-hidden="true">`+
      [...mask].map(x=>`<i class="${x==='1'?'mark':''}"></i>`).join('')+'</figure>'
    html('wetSheet',sheet('Fresh',run.fresh))
    html('drySheet',sheet('Cured',run.cured))
    text('receiptText',`${run.id} · ${run.ticks.join(' → ')}. The receipt confirms ${run.receipt.count} stamps. The reference is ${run.reference}.`)
  }

  const sweep=score.comparisons
  function curve(){
    const w=Math.max(265,$('curve').clientWidth),h=w>640?247:215
    const l=31,r=w-16,t=12,b=h-30
    const x=i=>l+(r-l)*i/100,y=v=>b-(b-t)*v/25
    let s=''
    for(let i=0;i<=25;i+=5){
      s+=label(l-8,y(i)+4,i,'end',11,'var(--muted)')
      s+=`<path d="M${l} ${y(i)}H${r}" stroke="var(--line)" fill="none"/>`
    }
    for(let i=0;i<=100;i+=w<520?25:10)s+=label(x(i),h-8,i+'%','middle',11,'var(--muted)')
    s+=`<path d="M${x(weight)} ${t}V${b}" stroke="var(--ink)" stroke-width="1.3"/>`
    for(const [prop,color,dash] of [['valuationMAE','var(--green)',''],['meanGap','var(--red)','7 4']]){
      const path=sweep.map((v,i)=>(i===0?'M':'L')+x(i)+' '+y(v[prop])).join(' ')
      s+=`<path d="${path}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-dasharray="${dash}"/>
        <circle cx="${x(weight)}" cy="${y(sweep[weight][prop])}" r="5" fill="${color}" stroke="var(--paper)" stroke-width="2"/>`
    }
    html('curve',svg(w,h,'Rub weight from 0 to 100 percent. Mean absolute valuation error is smallest at 85 percent. Mean realization gap is smallest from 51 through 53 percent.',s))
  }

  function population(){
    const selected=panels[weight].totals,base=panels[0].totals,stats=sweep[weight]
    const format=t=>[fixed(t.abs100/16200),t.inversions+' / '+t.comparable,t.disagree+' / 54',t.inferior+' / 54',
      t.inferior?fixed(t.gap/t.inferior):'—',fixed(t.s/54),fixed(t.gap/54),fixed(t.floor/54)]
    const a=format(base),b=format(selected)
    const labels=['Mean absolute error','Reversed pairs','Different first press¹','Inferior choices','Loss per inferior choice','Mean yield','Mean gap','Mean guaranteed yield']
    html('aggregate',table(['54 briefs','Fresh',weight+'% Rub'],labels.map((title,i)=>[title,a[i],b[i]]))+
      `<p class="small">¹ Against the first optimal press in tie order. A different optimal press costs zero. Best attainable mean ${fixed(selected.v/54)}. Best guaranteed yield averaged across briefs ${fixed(selected.bestFloor/54)}.</p>`)
    text('mae',fixed(stats.valuationMAE))
    text('gap',fixed(stats.meanGap))
    text('loss',`${selected.inferior} of 54 decisions choose an inferior press. Each costs ${fixed(stats.lossWhenInferior)} stamps on average. The mean gap across all briefs is ${fixed(stats.meanGap)}.`)
    text('tradeoff','The smallest gap occurs at 51–53% Rub. At 85%, the estimates are closest and fewer pairs are reversed than at 52%. But Mulberry switches from B to C, losing 16 stamps per order. Those six decisions explain the entire increase in loss.')
    text('mulberry',`Replay Mulberry at ${weight===85?52:85}% Rub ↑`)
    const paperRows=papers.map((name,i)=>{
      const row=panels[weight].rows[6*i+priority]
      return [`<button class="link" data-i="${i}">${name}</button>`,pad(row[0]),pad(row[1]),row[7],row[11],row[13]]
    })
    html('papers',table(['Stock','Estimate','Actual','Flips','Yield','Gap'],paperRows))
    $('papers').querySelectorAll('tr')[paper+1].classList.add('selected')
    curve()
  }

  function paint(){
    $('paper').selectedIndex=paper
    $('priority').selectedIndex=priority
    $('weight').value=$('sweepWeight').value=weight
    text('swLabel','Rub weight · '+weight+'%')
    text('rubLabel','Rub '+weight+'%')
    text('freshLabel','Fresh '+(100-weight)+'%')
    document.querySelectorAll('[data-w]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.w===weight)))
    for(const id of ['weight','sweepWeight'])$(id).setAttribute('aria-valuetext',weight+' percent Rub')
    oneBrief();ledger();population()
  }
  function focusCase(i,w,order=0){
    paper=i;weight=w;priority=order;paint()
    $('bench').scrollIntoView()
  }
  function controls(){
    for(const name of papers)$('paper').add(new Option(name))
    for(const order of orders)$('priority').add(new Option(pad(order)))
    html('plates',presses.map((p,i)=>`<div>${window.pressPlate(i)}<span>Press ${p}</span></div>`).join(''))
    $('paper').onchange=$('priority').onchange=()=>{
      paper=$('paper').selectedIndex
      priority=$('priority').selectedIndex
      paint()
    }
    for(const id of ['weight','sweepWeight'])$(id).oninput=e=>{weight=+e.target.value;paint()}
    document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{weight=+b.dataset.w;paint()})
    const examples=[[0,34],[1,50],[4,50],[5,100]]
    document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>focusCase(...examples[+b.dataset.case]))
    $('reset').onclick=()=>{$('inspect').selectedIndex=0;$('cure').selectedIndex=1;focusCase(0,50)}
    $('inspect').onchange=$('cure').onchange=ledger
    $('mulberry').onclick=()=>focusCase(8,weight===85?52:85)
    $('papers').onclick=e=>{
      const b=e.target.closest('[data-i]')
      if(b)focusCase(+b.dataset.i,weight,priority)
    }
    const seek=e=>{
      const rect=$('curve').getBoundingClientRect()
      weight=Math.max(0,Math.min(100,Math.round(100*(e.clientX-rect.left-31)/(rect.width-47))))
      paint()
    }
    $('curve').onpointerdown=e=>{if(e.button===0){$('curve').setPointerCapture(e.pointerId);seek(e)}}
    $('curve').onpointermove=e=>{if($('curve').hasPointerCapture(e.pointerId))seek(e)}
    window.addEventListener('resize',()=>{rankGraphic(current());curve()})
  }
  async function verifyForecast(){
    const message=score.exact?`All ${fmt(audit.decisions)} decisions matched the forecast.`:`Exact prediction rejected in ${score.wrongPanels} settings.`
    text('verdict',message)
    if(!score.exact||!score.counterexample||!score.primary.control)warn('Reproduction failed. Check the commitment and simulator before interpreting this page.')
    const line=(title,s)=>[title,fmt(s.wrongChoices),fixed(s.bias),fixed(s.mae),s.maximum]
    html('comparison',table(['Predictor','Wrong press','Bias','MAE','Max.'],[line('Frozen',score.forecast),line('Fresh',score.fresh)]))
    text('checked',`The independent verifier inspected ${fmt(audit.runs)} runs and ${fmt(audit.cells)} stamp positions before and after curing. It checked every ranking, charge and receipt, including runs for both presses the agent passed over.`)
    text('fingerprint',manifest)
    if(!globalThis.crypto?.subtle){text('integrity','Use node lock.mjs to verify the frozen files.');return}
    const bytes=new TextEncoder().encode(JSON.stringify(forecast)+'\n')
    const hash=await crypto.subtle.digest('SHA-256',bytes)
    const digest=Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
    if(digest!=='cf786a82f01bd8cf2f94c188510c366228621391358cd6c3f99c09ef91f54649'||
      manifest!=='08a74da1b0ff346cefcbd3a0e62b9dee83b8720cc95ca47ac0e29951485402be'){
      warn('The browser forecast failed its integrity check. Run node scripts/contribution.mjs test experiments/prediction/11b-value from the repository root.')
      text('verdict','Forecast integrity check failed.')
    }else text('integrity','The browser copy of predictions.json matches the frozen SHA-256 digest.')
  }
  controls()
  paint()
  verifyForecast().catch(error=>warn('Cannot verify the browser forecast. '+error.message))
})()
