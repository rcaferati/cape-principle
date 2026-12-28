const config=['timing','binding','family','level','length','fee']
$('#level').innerHTML=options(reports,reportNames,'ids')
const numbers=n=>Array.from({length:n},(_,i)=>i)
const tickLabels=n=>n+(n===1?' tick':' ticks')
$('#length').innerHTML=options(numbers(13).map(i=>i+4),numbers(17).map(tickLabels),8)
let stage='setup', game, x=zeros(), sky, pendingFee=0, night=null, practice=false
const labelAmount=n=>n===1?'1 exposure':n+' exposures'
$('#tiles').innerHTML=fields.map(i=>`<div class="target">
  <div class="plate"><canvas aria-hidden="true"></canvas><span class="plateid">${letter(i)}</span><span class="count"></span></div>
  <h3>${fieldNames[i]}</h3><p class="fact"></p>
  <div class="adder"><button class="square minus" aria-label="Remove exposure from ${fieldNames[i]}">−</button><output></output><button class="square plus" aria-label="Add exposure to ${fieldNames[i]}">+</button></div>
 </div>`).join('')
function setup(){
  stage='setup'
  practice=false
  const early=$('#timing').value==='early',locked=$('#binding').value==='lock'
  const arm=early?(locked?'B':'D'):(locked?'A':'C')
  const family=$('#family').value,report=$('#level').value,k=+$('#length').value-4
  const fees=numbers(Math.min(4,k)+1)
  const paid=early&&report!=='none'
  $('#fee').innerHTML=options(fees,fees.map(tickLabels),paid?Math.min(pendingFee,k):0)
  const info=resources(arm,report,k,+$('#fee').value)
  game={arm,locked,family,report,k,paid,...info}
  x=zeros()
  sky=null
  $('#which').textContent=arm+' · '+armNames[arm]+' observatory'+(report==='none'?' · No report':'')
  render()
}
function message() {
  const {early,report,locked,cost}=game
  const fee=report==='none'?'No survey report or fee applies.':cost?'The report costs '+tickLabels(cost)+'.':'No report fee applies.'
  if(stage==='setup')return 'Each field gets one survey exposure. '+(locked?'Choose all follow-ups before the survey. Once committed, the schedule cannot change.':'You can plan the follow-ups after the survey.')+' '+fee
  if(stage==='done')return 'Dawn check · The score counts only fully resolved objects.'
  if(stage==='plan'&&locked)return 'The survey starts after you commit. '+(practice?'Use the needs revealed last time.':'Use the known mix of exposure needs.')
  const suffix=locked?' Your plan is locked.':''
  if(report==='none')return 'No survey report was requested. The dawn check will score the schedule.'+suffix
  if(!early)return 'The survey report arrives at dawn.'+(practice?' You already know this assignment.':' All assignments remain possible.')+suffix
  const actual=sky.filter(t=>t===1).length
  if(report==='count')return 'Survey · '+actual+' of four complete. The count omits their locations.'+suffix
  if(report==='ids')return 'Survey · '+fields.filter(i=>sky[i]===1).map(letter).join(' and ')+' complete. The report identifies every unfinished field.'+suffix
  if(report==='exact')return 'Survey · Exact remaining exposures appear on each plate.'+suffix
  return 'Survey log · '+sky.map((n,i)=>'T'+(i+1)+' '+letter(i)+' '+(n===1?'complete':'open')+', '+(n-1)+' left').join(' / ')+suffix
}
function review() {
  const {slots,view,family}=game
  const group=skies(family).filter(s=>signal(s,view)===signal(sky,view))
  const m=mark(sky,x)
  const format=v=>v.join(' · ')
  function benchmark(cases,known){
    const mine=summarize(cases,x),top=best(cases,slots)
    const avg=v=>show(v/cases.length)
    const heading=known?'Informed practice · Known sky':(practice?'First-attempt benchmark':'At commitment')+' · '+cases.length+' possible '+(cases.length===1?'sky':'skies')
    const detail=known?'You knew the assignment before choosing.':practice?'This scores your repeat plan as if you had only the original evidence.':'Both plans are averaged over the skies consistent with your evidence at commitment.'
    return `<div id="${known?'informed':'original'}"><p class="kicker">${heading}</p>
      <dl class="stats">${effort(known?'Your score':'Your mean',avg(mine.sum))}${effort(known?'Best score':'Best mean',avg(top.sum))}${effort('Gap',avg(top.sum-mine.sum))}</dl>
      <p>${detail} One best plan was <strong>${format(top.x)}</strong>.</p></div>`
  }
  const result=`<div><p class="kicker">This night · Assignment ${digit(night+1)}</p><h2>${m.score} of 4 <em>resolved</em></h2>
    <p>True needs were <strong>${format(sky)}</strong>. You added <strong>${format(x)}</strong> in field order. You spent ${labelAmount(m.waste)} beyond completion and ${m.partial} on unfinished fields.</p></div>`
  $('#review').innerHTML=practice
    ?result+`<div class="explain">${benchmark([sky],true)}${benchmark(group,false)}</div>`
    :`<div class="explain">${result}${benchmark(group,false)}</div>`
}
function render() {
  const {k,paid,cost,locked,slots,early,report}=game
  const initial=stage==='setup',planning=stage==='plan',done=stage==='done',bound=stage==='bound'
  const observed=done||bound||(planning&&!locked)
  const indexed=observed&&(practice||early&&['ids','exact','history'].includes(report))
  const exact=indexed&&(practice||report!=='ids')
  const left=slots-sum(x)
  $('#prior').textContent=practice?'Informed practice · Same assignment':done?'Assignment revealed':('Hidden needs · '+(game.family==='paired'?'1, 1, 3, 3':'1, 3, 5, 7')+' exposures in some order')
  for(const name of config)$('#'+name).disabled=!initial||(name==='fee'&&!paid)
  $('#phase').textContent=initial?'01 / Prepare':planning?'02 / Allocate':bound?'03 / Committed':'04 / Dawn'
  $('#remaining').textContent=initial?tickLabels(k+4)+' before dawn':done?mark(sky,x).score+' of 4 resolved':bound?'Schedule locked':labelAmount(left)+' left'
  $('#chips').innerHTML=numbers(k+4).map(i=>`<i title="${i<4?'Survey':i<4+cost?'Fee':i<4+cost+sum(x)?'Allocated':'Available'}" class="${i<4?'base':i<4+cost?'tax':i<4+cost+sum(x)?'taken':''}"></i>`).join('')
  all('.target').forEach((tile,i)=>{
    const known=done||indexed
    const resolved=known&&(done?1+x[i]>=sky[i]:sky[i]===1)
    const clarity=done?Math.min(1,(1+x[i])/sky[i]):resolved?1:initial?.58:observed?.32:.08
    paint(tile.querySelector('canvas'),i,clarity)
    tile.querySelector('.plate').classList.toggle('resolved',resolved)
    tile.querySelector('.count').textContent=done?(1+x[i])+'/'+sky[i]:initial?'Preview':observed?'1 taken':'Before survey'
    let fact
    if(initial)fact='One survey exposure'
    else if(done)fact=(resolved?'Resolved':'Incomplete')+' · '+sky[i]+' needed'
    else if(practice&&!observed)fact=labelAmount(sky[i])+' needed'
    else if(resolved)fact='Complete'
    else if(exact)fact=(sky[i]-1)+' more needed'
    else fact=indexed?'Unfinished':'Need unknown'
    tile.querySelector('.fact').textContent=fact
    tile.querySelector('.adder').hidden=initial||done
    tile.querySelector('output').textContent='+'+x[i]
    tile.querySelector('.minus').disabled=!planning||!x[i]
    tile.querySelector('.plus').disabled=!planning||!left
  })
  $('#notice').textContent=message()
  $('#summary').textContent='4 survey + '+cost+' fee + '+slots+' follow-up'
  $('#back').textContent=done?'Repeat night':planning&&sum(x)?'Clear plan':'New setup'
  $('#back').hidden=initial
  $('#commit').disabled=planning&&!!left
  $('#commit').textContent=initial?(locked?'Plan before survey':'Run survey'):done?'New night':bound?'Run schedule':locked?'Commit & survey':'Observe until dawn'
  $('#review').hidden=!done
  if(done)review()
  else $('#review').replaceChildren()
  $('#tip').innerHTML=practice
    ?'Repeat night keeps the revealed sky and the same budget. Choose <em>New night</em> after dawn for a fresh draw.'
    :done?'The gap uses the evidence available when you chose. <em>Repeat night</em> lets you practice with the assignment revealed.':'A tick buys one exposure. Any tick used to obtain a report comes out of the same allowance. <em>Which fields need your attention?</em>'
}
function start(draw) {
  practice=!draw
  const possibilities=skies(game.family)
  if(draw)night=Math.floor(Math.random()*possibilities.length)
  sky=possibilities[night]
  x=zeros()
  stage='plan'
  render()
}
$('#commit').onclick=()=>{
  if(stage==='setup')return start(true)
  if(stage==='done')return setup()
  stage=stage==='plan'&&game.locked?'bound':'done'
  render()
}
$('#back').onclick=()=>{
  if(stage==='done')return start(false)
  if(stage==='plan'&&sum(x)){x=zeros();render()}else setup()
}
for(const name of config)$('#'+name).onchange=()=>{
  if(name==='fee')pendingFee=+$('#fee').value
  setup()
}
all('.target').forEach((tile,i)=>{
  tile.querySelector('.minus').onclick=()=>{if(stage==='plan'&&x[i]>0){x[i]--;render()}}
  tile.querySelector('.plus').onclick=()=>{if(stage==='plan'&&sum(x)<game.slots){x[i]++;render()}}
})
setup()
resizePaint(render)
