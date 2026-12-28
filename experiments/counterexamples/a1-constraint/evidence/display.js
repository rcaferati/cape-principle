/* global Shortcut, A1Summary */
(() => {
  'use strict'
  const el=id=>document.getElementById(id)
  const format=(v,n=2)=>String(+v.toFixed(n))
  const percent=v=>format(v*100)+'%'
  const signed=n=>(n>0?'+':'')+format(n).replace('-','−')
  const integer=n=>n.toLocaleString('en-US')
  const status=g=>g[4]==='+'?'featured':'plain'
  const family=()=>Shortcut.families[el('task').value]
  const horizon=()=>Number(el('depth').value)
  const summary=()=>A1Summary[family().key][horizon()-1]
  const weight=()=>Number(el('demand').value)
  const order=()=>family().orders[el('priority').value-1]
  const baseline={}
  for(const f of Object.values(Shortcut.families)){
    baseline[f.key]=Shortcut.oracle(f,'open')
  }
  function setExample(win){
    const sample=summary().examples[win]
    el('goal').value=sample.goal
    el('priority').value=family().orders.indexOf(sample.order)+1
    paths()
  }
  function graph(a,b,c,p){
    const x=t=>48+337*t, y=v=>199-176*v
    const text=(xx,yy,value,align='middle')=>'<text x="'+xx+'" y="'+yy+'" text-anchor="'+align+'" fill="currentColor">'+value+'</text>'
    const line=(x1,y1,x2,y2,color,width=1,dash='')=>'<line x1="'+x1+'" x2="'+x2+'" y1="'+y1+'" y2="'+y2+'" stroke="var(--'+color+')" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>'
    const marker=(v,color)=>'<circle cx="'+x(p)+'" cy="'+y(v)+'" r="5" stroke="var(--paper)" fill="var(--'+color+')"/>'
    let svg=''
    for(const j of [0,.25,.5,.75,1]){
      svg+=line(x(0),y(j),x(1),y(j),'line')
      svg+=text(39,y(j)+4,percent(j),'end')+text(x(j),220,percent(j))
    }
    const tie=(a-b)/(a-b+c)
    svg+=line(x(tie),y(a*(1-tie)),x(tie),y(0),'muted',1,'3 4')
    svg+=line(x(0),y(b),x(1),y(c),'red',2.5)
    svg+=line(x(0),y(a),x(1),y(0),'green',2.5,'6 4')
    svg+=line(x(p),y(0),x(p),y(1),'ink')
    svg+=marker(a*(1-p),'green')+marker(b*(1-p)+c*p,'red')
    svg+=text(214,244,'Share of featured requests')
    el('chart').innerHTML=svg
    el('trend').textContent='Dashed · Restricted. Solid · Open. The scores tie at '+percent(tie)+' featured demand. Below that, restricting the shortcut helps.'
  }
  function distribution(){
    const f=family(),d=summary(),p=weight()
    const {counts:[plain,flag],n}=Shortcut.compare(d.counts)
    const restricted=plain[2]+plain[3], base=plain[1]+plain[3],special=flag[1]+flag[3]
    const r=restricted*(100-p), o=base*(100-p)+special*p
    el('pct').textContent=p+'%'
    for(const btn of el('mix').children)btn.setAttribute('aria-pressed',btn.textContent===p+'%')
    el('restricted').textContent=percent(r/(100*n))
    el('open').textContent=percent(o/(100*n))
    graph(restricted/n,base/n,special/n,p/100)
    const oracle=baseline[f.key]
    const bound=oracle.reduce((s,path,i)=>s+(path!==null&&path.length<=3?(f.goals[i][4]==='+'?p:100-p):0),0)/(50*oracle.length)
    el('reference').textContent='An optimal planner could complete '+percent(bound)+' with the shortcut and '+percent(r/(100*n))+' without it. Restricted cannot deliver any featured request.'
    const wins=[0,0,0]
    for(const [a,b,m] of d.distribution)wins[1+Math.sign((a*(100-p)+b*p)*d.orders-r)]+=m
    const lead=r===o?'The average scores tie.':(r>o?'Restricted':'Open')+' leads by '+format(Math.abs(r-o)/n,3)+' percentage points on average.'
    el('insight').textContent=lead+' Across '+integer(d.orders)+' priority orders, Open wins '+integer(wins[2])+', Restricted wins '+integer(wins[0])+' and '+integer(wins[1])+' tie.'
    const rows=d.bySlot.map(([a,b])=>((a*(100-p)+b*p)*f.m-r)/n)
    const max=Math.max(...rows.map(Math.abs),.01)
    el('effects').innerHTML=rows.map((v,i)=>{
      const width=50*Math.abs(v)/max
      return '<div class="bar"><span>'+(i===0?'First':i===rows.length-1?'Last':'No. '+(i+1))+'</span><div aria-hidden="true"><i class="'+(v<0?'down':'')+'" style="margin-left:'+(v<0?50-width:50)+'%;width:'+width+'%"></i></div><b>'+signed(v)+' pp</b></div>'
    }).join('')
    const mean=v=>percent((v+r/n)/100)
    el('effect-note').textContent='Left favors Restricted. Right favors Open. Open scores '+mean(rows[0])+' when the shortcut comes first and '+mean(rows.at(-1))+' when it comes last.'
  }
  function paths(){
    const f=family(),g=el('goal').value,seq=order(),h=horizon()
    const plans=['masked','open'].map(arm=>Shortcut.trace(f.key,g,h,seq,arm))
    const [a,b]=plans
    const gap=a.steps.findIndex((s,i)=>s.action!==b.steps[i]?.action)
    const names=['Restricted','Open']
    const describe=s=>'<div class="state '+f.key+'" aria-label="'+s.slice(0,4)+', '+status(s)+'">'+[...s].map((c,i)=>
      '<b class="'+(c===g[i]?'fit':'')+'">'+(c==='+'?'★':c==='-'?'–':c)+'</b>').join('')+'</div>'
    const verb=i=>i===0?'Stop':f.names[i-1]
    el('counter').textContent=integer(+el('priority').value)+' / '+integer(f.orders.length)
    el('priority').setAttribute('aria-valuetext',(+el('priority').value)+' of '+f.orders.length)
    for(const i of [0,1]){
      const sample=summary().examples[i]
      el(i?'loss':'gain').setAttribute('aria-pressed',sample.goal===g&&sample.order===seq)
    }
    el('paths').innerHTML=plans.map((t,i)=>{
      const lines=t.steps.map((s,j)=>'<div class="step '+(gap===j?'changed':'')+'"><span>'+verb(s.action)+'</span>'+describe(s.after)+'</div>').join('')
      const verdict=t.audit.pass?'Fits':t.stop==='limit'?'Out of moves':'Stalled'
      return '<section class="path"><header><h3>'+names[i]+'</h3><b>'+verdict+'</b></header>'+
        '<div class="step"><span>Start</span>'+describe(f.start)+'</div>'+lines+
        '<p class="small cost">'+t.calls+' call'+(t.calls===1?'':'s')+' · '+t.checks+' checks</p></section>'
    }).join('')
    const control=baseline[f.key][f.goals.indexOf(g)]
    const note=gap<0?'Both planners choose the same route.':
      'At decision '+(gap+1)+', Restricted chooses “'+verb(a.steps[gap].action)+'” and Open chooses “'+verb(b.steps[gap].action)+'”. '+
      (a.steps[gap].best===b.steps[gap].best?'The scores tie. Priority decides.':'Their best local scores differ.')
    const flag=!b.audit.pass&&b.end.slice(0,4)===g.slice(0,4)
    el('trace').textContent=note+(flag?' Open matches every position but misses the status.':'')+
      (control.length>3?' Even the shortest open route takes four moves.':'')
    el('rank').textContent='For this replay, tied commands take priority in this order — '+[...seq].map(i=>verb(+i)).join(', ')+'. Restricted skips the unavailable shortcut. Changing demand reweights the chart and leaves the replay intact.'
    el('rule').textContent='Each matching position earns one point. The correct status earns one more. '+
      (h===1?'The one-step planner takes the move with the best next score.':
      'The two-step planner ranks one- and two-move paths by final score, then prefers shorter paths. It takes the first move and plans again.')
    el('checks').textContent='One decision evaluates '+(h===1?f.m:f.m+f.m*f.m)+' candidate slots'+
      (h===2?', dropping to '+f.m+' with one move left':'')+'. Every slot costs one availability check and one evaluation. A check is separate from an edit or audit call.'
  }
  function resetFamily(){
    const f=family()
    el('brief').textContent=f.key==='cards'?
      'Both planners can swap any pair of cards. One can also reverse the row and toggle its featured status in a single move. They have three moves to match both the order and the requested status.':
      'Both planners can flip one switch at a time. One can also flip all four switches and toggle featured mode in a single move. They have three moves to match both the switches and the requested mode.'
    el('priority').max=f.orders.length
    el('goal').innerHTML=f.goals.map(g=>'<option value="'+g+'">'+g.slice(0,4)+' · '+status(g)+'</option>').join('')
    distribution()
    setExample(1)
  }
  el('task').oninput=resetFamily
  el('depth').oninput=()=>{distribution();paths()}
  el('priority').oninput=el('goal').oninput=paths
  el('demand').oninput=distribution
  for(const btn of el('mix').children)btn.onclick=()=>{el('demand').value=parseInt(btn.textContent,10);distribution()}
  el('loss').onclick=()=>setExample(1)
  el('gain').onclick=()=>setExample(0)
  el('reset').onclick=()=>{el('task').value='cards';el('depth').value=1;el('demand').value=20;resetFamily()}
  resetFamily()
})()
