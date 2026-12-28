const skyList=skies('paired')
const skyNames=skyList.map(s=>s.flatMap((v,i)=>v>1?[letter(i)]:[]).join(' + '))
$('#pair').innerHTML=options(skyList.map((_,i)=>i),skyNames,skyNames.indexOf('B + D'))
$('#worker').innerHTML=options(workers,ruleNames,'cycle')
let t=8, timer=0, preview=true, sky, paths
const statusText={
 cycle:'Cycle visits fields in order and skips those it knows are complete.',
 finish:'Finish stays with the first unresolved field until it is certain to be complete.',
 greedy:'Greedy buys the exposure block with the highest expected return per tick.',
 lookahead:'Lookahead chooses what looks best within the next two exposures.',
 optimal:'Optimal compares every allocation using only the evidence available before commitment.'
}
$('#panels').innerHTML=arms.map(a=>`<article id="arm${a}" class="scope ${a==='D'?'chosen':''}">
 <div class="scope-head"><span class="code">${a}</span><h2>${armNames[a]}</h2>
 <span class="meta">${describe(a,'ids')}</span><strong></strong></div>
 <div class="plates">${fields.map(i=>`<div class="plate"><canvas aria-hidden="true"></canvas><span class="plateid">${letter(i)}</span><span class="count"></span></div>`).join('')}</div>
 <div class="trail"><div class="steps"></div><span class="waste"></span></div>
</article>`).join('')
function recompute() {
  sky=skyList[+$('#pair').value]
  const agent=$('#worker').value
  paths=arms.map(a=>{
    const {view}=resources(a,'ids',4)
    const group=skyList.filter(s=>signal(s,view)===signal(sky,view))
    return [...fields,...plan(group,4,agent).order]
  })
  $('#rule').textContent=statusText[agent]
  const means=arms.map(a=>{
    const {view}=resources(a,'ids',4)
    return split(skyList,s=>signal(s,view)).reduce((v,g)=>v+summarize(g,plan(g,4,agent).x).sum,0)/6
  })
  $('#means').innerHTML=means.map((v,i)=>`<div class="minirow"><span>${armNames[arms[i]]}</span><div class="track"><i style="width:${v*25}%"></i><b style="left:${record.primary.bestMean[i]*25}%"></b></div><strong>${show(v)}</strong></div>`).join('')
  $('#gap').textContent='The gold line marks the best attainable mean. '+(means[0]===2?'The best blind plan averages three. Early feedback and an open schedule raise that ceiling to four and close the worker’s one-object gap.':'This worker reaches the best mean in every architecture. Even the best blind schedule averages one fewer object than Adaptive.')
  render()
}
function render(){
  $('#time').value=t
  gauge('#time')
  $('#clock').textContent=t===8?(preview?'Dawn preview':'Dawn'):t===0?'Dusk':t===4?'Survey complete':t<4?'Survey':'Follow-up'
  $('#tick').textContent=t+' / 8'
  $('#prev').disabled=t===0
  $('#next').disabled=t===8
  $('#play').innerHTML=timer?'Ⅱ &nbsp; Pause':preview||!t?'▶ &nbsp; Begin observation':t===8?'▶ &nbsp; Replay night':'▶ &nbsp; Resume'
  const results=[]
  arms.forEach((arm,j)=>{
    const el=$('#arm'+arm),order=paths[j],received=zeros()
    let waste=0
    el.querySelector('.steps').innerHTML=order.map((f,k)=>{
      const extra=k<t&&++received[f]>sky[f]
      if(extra)waste++
      return `<span class="${k<t?'taken':''} ${k===t-1?'latest':''} ${extra?'excess':''}" title="Exposure ${k+1}${extra?' · redundant':''}">${k<t?letter(f):'·'}</span>`
    }).join('')
    const complete=received.filter((n,i)=>n>=sky[i]).length
    results.push(complete)
    el.querySelector('strong').innerHTML=`${complete}<small> / 4</small>`
    el.querySelector('.waste').textContent=waste+' redundant'
    el.querySelectorAll('.plate').forEach((p,i)=>{
      const n=received[i],ok=n>=sky[i]
      p.classList.toggle('resolved',ok)
      p.classList.toggle('active',t>0&&t<8&&order[t-1]===i)
      p.querySelector('.count').textContent=(ok?'✓ ':'')+n+'/'+sky[i]
      p.setAttribute('aria-label',letter(i)+' received '+n+' of '+sky[i]+(ok?' resolved':''))
      paint(p.querySelector('canvas'),i,n===0?0:ok?1:.26+.47*n/sky[i])
    })
  })
  const final='The Adaptive worker resolved <em>'+results[3]+' of 4</em>. '+(results[0]===4?'This time the blind plan happened to fit the sky. Try another pair.':'The other three each resolved '+results[0]+'. Only D could use the report to change what came next.')
  $('#caption').innerHTML=t===8?final:t===0?'Two schedules are locked. All four telescopes begin with the same survey.':t<4?'Each field gets one exposure. The scheduler has yet to receive a report.':t===4?'B and D now know that <em>'+skyNames[+$('#pair').value]+'</em> need more light. B’s schedule is already locked.':'The follow-ups are running. An exposure on a completed field cannot improve the score.'
}
function halt(){clearInterval(timer);timer=0}
function move(n){halt();preview=false;t=n;render()}
$('#play').onclick=()=>{
  if(timer)return move(t)
  if(t===8)t=0
  preview=false
  timer=setInterval(()=>{t++;if(t===8)halt();render()},1050)
  render()
}
$('#time').oninput=e=>move(+e.target.value)
$('#prev').onclick=()=>move(t-1)
$('#next').onclick=()=>move(t+1)
$('#reset').onclick=()=>move(0)
for(const id of ['#pair','#worker'])$(id).onchange=()=>{halt();recompute()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)move(t)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&timer)move(t)})
recompute()
resizePaint(render)
