$('strategy').innerHTML=rules.map(r=>'<option value="'+r+'">'+ruleNames[r]+'</option>').join('')
function bar(name,t,style,max){
 const width=t===null||!Number.isFinite(t)?0:100*t/max
 return '<div class="bar '+style+'"><div class="row"><span>'+name+'</span><b>'+fmt(t)+(Number.isFinite(t)?' min':'')+'</b></div><div class="track"><div style="width:'+width+'%"></div></div></div>'
}
function draw(){
 showControls()
 const m=currentMap(),s=currentStep(),job=currentJob(),run=selectedRun()
 const check=evidence(s,brief),l=lower(s),ferry=brief==='F'
 const [edges,bounds,legs,cost]=run.costs
 $('strategy').value=rule
 $('which').textContent='Step '+step+' of '+m.steps.length
 $('scrub').max=m.steps.length;$('scrub').value=step
 $('prev').disabled=step===1;$('next').disabled=step===m.steps.length
 const points=[['First route',job.first],['Sufficient evidence',job.sufficient],['Actual stop',run.stop]]
 $('milestones').innerHTML=points.map(([name,i],z)=>'<button id="milestone'+z+'" data-go="'+i+'" aria-pressed="'+(step===i)+'"><span>'+name+'</span><strong>Step '+i+'</strong></button>').join('')
 all('[data-go]').forEach(t=>t.onclick=()=>{const focus=t.id;step=+t.dataset.go;draw();$(focus).focus({preventScroll:true})})
 $('point').textContent=s.route===null?'No route yet':check.sufficient?'Enough evidence':'Still unresolved'
 $('phase').textContent=step>run.stop?'After stop · replay':step===run.stop?'Planner stops here':'Before stop'
 const bars=[['Best complete route · U',s.time,'candidate'],['Lowest open bound · L',l,'bound']]
 if(ferry)bars.push(['Ferry deadline',15,'deadline'])
 $('limitChart').innerHTML=bars.map(v=>bar(...v,20)).join('')
 $('testText').textContent=!s.route?'The planner needs a complete journey to make a claim.':ferry&&s.time<=15?
   s.time+' ≤ 15. Validating this journey is enough. Unfinished paths cannot make this train arrive late.':
   (!s.open.length?'No open paths remain. ':ferry?'The best train is late. Ruling out the ferry requires L > 15. ':'A fastest journey requires U ≤ L. Here '+s.time+(check.sufficient?' ≤ ':' > ')+fmt(l)+'. ')+
   (check.sufficient?(ferry?'The ferry cannot be reached on time.':'No remaining route can beat the candidate.'):'At least one path still needs attention.')
 $('branches').innerHTML=s.open.map(([path,t])=>{
   const blocking=check.blocks.some(([candidate])=>candidate===path)
   const reason=!s.route?'Await a route':ferry&&s.time<=15?'No check needed':blocking?(ferry?'Could qualify':'Could be faster'):(ferry?'Too late':'Cannot improve')
   return '<div class="branch row"><span>'+routeName(path)+'</span><span class="'+(blocking?'red':'teal')+'">'+reason+'</span><b>'+t+' min</b></div>'
 }).join('')||'<div class="branch">All paths explored. The remaining bound is infinite.</div>'
 const test=run.tests.find(([i])=>i===step)
 const reused=check.needed.length-(test?.[1].length||0)
 $('checked').textContent='Search so far · '+s.work+' legs inspected. '+(step>run.stop?'This step is outside the selected run.':!test?'The selected planner does not test here.':!check.needed.length?'No bounds to check.':test[1].length+' new bound checks, '+reused+' reused at this step.')
 renderMap($('map'),m,s)
 $('pathName').textContent=routeName(s.route)
 $('costs').innerHTML='<span class="label">Whole job · '+ruleNames[rule]+'</span><h2>'+units(cost[b])+'</h2><p>'+edges+' search + '+bounds+' × '+b+' checks + '+legs+' validation</p>'
 const answer=run.answer==='NONE'?'No timely journey':routeName(run.answer)+' · '+m.steps[run.stop-1].time+' min'
 $('runResult').innerHTML='<strong>'+statusNames[run.verdict]+' at step '+run.stop+'.</strong> '+diagnosis(m,m.steps[run.stop-1],run)+'<p class="small">Submitted · '+answer+'</p>'
 $('compare').innerHTML='<span class="label">Total work per rule</span>'+job.runs.map(r=>'<button data-rule="'+r.rule+'" aria-pressed="'+(r.rule===rule)+'"><span>'+ruleNames[r.rule]+'</span><span class="track"><i style="width:'+100*r.costs[3][b]/Math.max(...job.runs.map(v=>v.costs[3][b]))+'%"></i></span><strong>'+r.costs[3][b]+'</strong><small>'+statusNames[r.verdict]+'</small></button>').join('')
 all('[data-rule]').forEach(t=>t.onclick=()=>{rule=t.dataset.rule;step=selectedRun().stop;draw();document.querySelector('[data-rule="'+rule+'"]').focus({preventScroll:true})})
 sync()
}
initControls(draw)
$('strategy').onchange=e=>{rule=e.target.value;draw()}
$('prev').onclick=()=>{step--;draw()}
$('next').onclick=()=>{step++;draw()}
$('scrub').oninput=e=>{step=+e.target.value;draw()}
function example(key){id=key;brief='T';rule='enough';step=selectedRun().stop;draw()}
$('easy').onclick=()=>example('clear')
$('hard').onclick=()=>example('weak')
draw()
