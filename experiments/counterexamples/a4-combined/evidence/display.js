(()=>{
  const $=id=>document.getElementById(id),m=Combined
  const code=id=>id.toString(2).padStart(3,'0')
  const num=v=>Number(v.toFixed(2)).toString()
  const pct=(n,d)=>num(100*n/d)+'%'
  const names={S:'Steady',V:'Variable',X:'Extended'}
  const fields={4:'Format',2:'Forecast',1:'Manifest'}
  const rules={
    sprint:'Sprint favors immediate progress and trusts a cached address when it can skip the manifest.',
    dispatch:'Dispatch prioritizes format and the state after settlement. It checks the current address even when the full manifest is optional.',
    optimal:'The optimal control chooses the best attainable chance of delivery given its information. It cannot see a sealed forecast.'
  }
  let panel,inputs,pair,examples
  const maskAt=i=>parseInt(panel.masks.slice(2*i,2*i+2),16)
  function update(resetPair=false){
    const family=$('family').value,agent=$('agent').value,b=+$('budget').value
    const metric=$('metric').value, guarantee=metric==='guaranteed'
    const denom=guarantee?270:1620
    panel=m.measure(family,agent,b)
    inputs=m.cases(family)
    const row=panel.ledger
    if(!$('contrast').children.length){
      $('contrast').innerHTML='<option value="12">All three · 000 vs 111</option>'+panel.pairs.slice(0,12).map(({a,b},i)=>
        '<option value="'+i+'">'+fields[a^b]+' · '+code(a)+' vs '+code(b)+'</option>').join('')
    }
    if(resetPair)$('contrast').value='12'
    pair=panel.pairs[+$('contrast').value]
    const {a,b:other}=pair
    $('rule').textContent=rules[agent]
    const values=row.map(x=>x[metric])
    $('matrix').innerHTML=values.map((v,i)=>'<div class="bar '+(i===a?'left':i===other?'right':'')+'"><span>'+code(i)+'</span><i><b style="width:'+pct(v,denom)+'"></b></i><span>'+pct(v,denom)+'</span></div>').join('')
    const across=Math.max(...values)-Math.min(...values)
    $('spread').textContent='Best to worst · '+num(across*100/denom)+' percentage points across all eight. '+(guarantee?'Each goal must survive six conditions.':'Each job is weighted by demand.')
    let [neither,one,two,both]=pair.counts
    examples=pair.first.slice()
    if(guarantee){
      const t=[0,0,0,0]
      examples=[null,null,null,null]
      for(let i=0;i<inputs.length;i+=6){
        let wins=255
        for(let j=i;j<i+6;j++)wins&=maskAt(j)
        const bucket=((wins>>a)&1)+2*((wins>>other)&1)
        t[bucket]+=inputs[i].extended?1:4
        if((bucket===1||bucket===2)&&examples[bucket]===null){
          const loser=bucket===1?other:a
          for(let j=i;j<i+6;j++)if(!(maskAt(j)&(1<<loser))){examples[bucket]=j;break}
        }
      }
      ;[neither,one,two,both]=t
    }
    $('pair').innerHTML='<strong><span class="left">'+code(a)+' · '+pct(values[a],denom)+'</span> &nbsp; vs &nbsp; <span class="right">'+code(other)+' · '+pct(values[other],denom)+'</span></strong>'+
      '<p class="small">Weighted units out of '+denom+' · '+one+' left only, '+two+' right only, '+both+' both, '+neither+' neither.</p>'
    const d=values[a]-values[other]
    const leader=d>0?a:other
    const result=d===0?'Both configurations tie.':code(leader)+' leads by '+num(Math.abs(d)*100/denom)+' percentage points.'
    const note=guarantee?'This comparison requires success across all address shifts and both batch conditions.':
      agent==='optimal'?'The richer interface can always replay the same policy.':
      (a^other)!==7?'Only the '+fields[a^other].toLowerCase()+' setting changes. Every other capability, price and test job is held fixed.':
      agent==='sprint'?'Switch to Dispatch to test whether the result survives a change in strategy.':'Compare with Sprint on the same jobs. The planner changes which features help.'
    $('answer').textContent=result+' '+note
    const action=guarantee?' alone wins all six':' alone wins'
    $('left').textContent=code(a)+action
    $('right').textContent=code(other)+action
    $('left').disabled=examples[1]===null
    $('right').disabled=examples[2]===null
    const rejection=inputs.findIndex(q=>[a,other].some(i=>m.trial(q,i,agent,b).steps.some(x=>x.action==='reject')))
    $('retry').disabled=rejection<0
    $('retry').onclick=()=>pick(rejection)
    replay()
  }
  function pick(index){if(index!==null){$('job').value=index+1;replay()}}
  function trace(q,id,side){
    const t=m.trial(q,id,panel.agent,panel.budget)
    const r=t.decision.route
    const preview=t.pre.preview===null?'Sealed':q.world?'Disrupted':'Clear'
    const scores=t.decision.scores.map((n,i)=>q.order[i]+' '+(n===null?'—':n)).join(' · ')
    const aim=q.family==='export'?'111111':'123456'
    const events=t.steps.map(s=>{
      const rack=[...s.product].map((ch,i)=>'<i class="'+(ch===aim[i]?'ok':'')+'">'+(q.family==='print'?ch:ch==='1'?'✓':'·')+'</i>').join('')
      const text=['publish','reject','audit'].includes(s.action)?'Slot '+(s.detail+1):s.action==='manifest'?'3 entries':s.format
      return '<div class="trade"><span>'+s.calls+'</span><span>'+s.action+'</span><span class="rack" aria-label="'+s.product+'">'+rack+'</span><span>'+text+'</span></div>'
    }).join('')
    return '<section class="'+side+'"><h3>'+code(id)+' · '+(r?names[r]:'Cannot produce')+'</h3><p class="explain">'+preview+' forecast · '+t.pre.prep+' routing · slot '+(t.pre.startAddress+1)+'</p>'+
      '<p class="small">Route scores &nbsp; '+scores+'</p>'+events+
      '<p class="summary">'+({delivered:'Verified delivery',budget:'Out of budget',unavailable:'Extended format unavailable','wrong format':'Incompatible format'})[t.reason]+' · '+t.cost.calls+'/'+panel.budget+' calls</p>'+
      '<p class="small">'+t.cost.inspections+' routing inspections · 6 evaluations · seal intact</p></section>'
  }
  function replay(){
    const index=+$('job').value-1
    const q=inputs[index]
    $('num').textContent=$('job').value
    $('brief').textContent='Profile '+q.profile+' · '+(q.extended?'Extended':'Plain')+' requested · '+(q.world?'Disrupted':'Clear')+' batch · old slot '+(q.target+1)+' → current slot '+(1+(q.target+q.shift)%3)+' · route order '+q.order.split('').join(', ')+'.'
    $('trace').innerHTML=trace(q,pair.a,'left')+trace(q,pair.b,'right')
    if($('metric').value==='guaranteed'){
      const base=index-index%6
      const count=id=>Array.from({length:6},(_,j)=>(maskAt(base+j)>>id)&1).reduce((a,b)=>a+b)
      $('brief').textContent+=' Over this goal’s six conditions, '+code(pair.a)+' wins '+count(pair.a)+' and '+code(pair.b)+' wins '+count(pair.b)+'.'
    }
  }
  $('left').onclick=()=>pick(examples[1])
  $('right').onclick=()=>pick(examples[2])
  $('job').oninput=replay
  for(const id of ['family','agent','budget','metric','contrast'])$(id).onchange=()=>update()
  $('reset').onclick=()=>{
    $('family').value='export';$('agent').value='sprint';$('metric').value='wins';$('budget').value=7;$('job').value=1;update(true)
  }
  update(true)
})()
