let committed=!!manualStop
const parts=(edges,checks,legs)=>edges+' search + '+checks+' check'+(checks===1?'':'s')+' × '+b+' + '+legs+' validation'
function quote(s){
 // A manual attempt tests once. Price the visible work without consulting the optimum.
 if(!s.route)return 'Find a complete route before stopping.'
 const checks=brief==='F'&&s.time<=deadline?0:s.open.length
 const legs=brief==='F'&&s.time>deadline?0:s.route.length-1
 const total=s.work+checks*b+legs
 return '<div class="row">Total if you stop now <strong>'+units(total)+'</strong></div><div class="parts">'+parts(s.work,checks,legs)+'</div>'
}
function draw(){
 const m=currentMap(),s=currentStep(),last=step===m.steps.length
 showControls()
 renderMap($('map'),m,s)
 $('case').textContent='Ticket '+pad(mapIds.indexOf(id)+1)
 $('edges').innerHTML=edgeList(m)
 $('twin').textContent=id==='detour'?'Switch to twin map ⇄':'Return to first map ⇄'
 $('route').textContent=routeName(s.route)
 $('journeyTime').innerHTML=fmt(s.time)+' <i>min</i>'
 $('request').textContent=brief==='F'?'“Can I reach the pier within 15 minutes for the ferry?”':'“Find the fastest journey to the pier.”'
 const digits=brief==='F'?'15':s.time===null?'––':pad(s.time)
 $('flip').innerHTML=[...digits].map(c=>'<span>'+c+'</span>').join('')
 $('clockLabel').textContent=brief==='F'?'Minutes to departure':'Minutes · best so far'
 $('clockNote').textContent=brief==='T'?'Ties are acceptable.':s.time===null?'Awaiting a route.':s.time>15?(s.time-15)+' min late so far.':(15-s.time)+' min to spare.'
 $('boundary').textContent='Step '+pad(step)+' / '+pad(m.steps.length)
 $('spent').textContent=units(s.work)+' spent on search'
 $('pending').innerHTML=s.open.map(([path,t])=>'<div class="row"><span>'+routeName(path)+'</span><b>'+t+' min so far</b></div>').join('')||'<div>All routes explored.</div>'
 $('stop').disabled=!s.route
 $('stop').textContent=brief==='F'&&s.time>15?'Report no timely route':'Commit to this route →'
 $('advance').textContent=last?'Search complete':'Explore '+stations[s.open[0][0].at(-1)]+' next'
 $('advance').disabled=last
 $('back').disabled=step<=1
 $('decision').hidden=committed
 $('verdict').hidden=!committed
 $('quote').innerHTML=committed?'':quote(s)
 $('verdict').replaceChildren()
 if(committed){
   const run=verifiedManual(m,brief,step,inspect(m.steps,brief,'manual',step))
   const [edges,checks,legs,totals]=run.costs
   $('verdict').innerHTML='<h3>'+statusNames[run.verdict]+'</h3><p>'+diagnosis(m,s,run)+'</p><p class="bill">'+parts(edges,checks,legs)+' = '+units(totals[b])+'</p><p class="truth">Hindsight · fastest trip '+m.best+' min</p><button id="again" class="primary">Reconsider this step</button>'
   $('again').onclick=()=>{committed=false;draw();$('stop').focus({preventScroll:true})}
 }
 $('hint').textContent=(id==='detour'||id==='twin')?'Switch the passenger’s request without advancing the search. Then compare the twin maps. Only the time from Alder to the pier changes.':'The map is visible to you. The planner can use only legs it has examined. Change the request without expanding another path.'
 $('hint').textContent+=' A manual stop checks bounds only at commitment. The sufficient evidence planner also pays for earlier checks.'
 sync({commit:+committed})
}
initControls(control=>{if(control!=='price')committed=false;draw()})
$('advance').onclick=()=>{step=Math.min(currentMap().steps.length,step+1);draw()}
$('stop').onclick=()=>{committed=true;draw();$('again').focus({preventScroll:true})}
$('back').onclick=()=>{step=Math.max(1,step-1);committed=false;draw()}
$('twin').onclick=()=>{id=id==='detour'?'twin':'detour';step=Math.min(currentMap().steps.length,step);committed=false;draw()}
draw()
