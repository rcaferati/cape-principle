let stock=[12],pick=0,x=4,history=[],scored=false,decision=null
const cloth=$('#cloth'),slider=$('#start')
function orient(){
  const top=$('.desk').getBoundingClientRect().top
  if(top<0)$('.desk').scrollIntoView({block:'start'})
}
function begin(mode){
  stock=[12];pick=0;x=4;history=[];scored=mode;decision=null
  draw()
  orient()
}
function commit(){
  if(history.length===2)return begin(true)
  const m=extract(stock,pick,x,2)
  history.push({from:stock,pick,x,...m})
  stock=m.stock
  pick=stock.findIndex(n=>n>=2)
  x=0
  draw()
  orient()
}
function paintTable(){
  if(history.length<2){
    fit(cloth)
    renderCloth(cloth,stock[pick],x,2,pick%2?'indigo':'wine')
  }
  swatches()
}
function showCloth(){
  const n=stock[pick],m=extract(stock,pick,x,2),d=history.length
  slider.max=n-2
  slider.value=x
  slider.disabled=n===2
  measure('#start')
  $('#left').disabled=x===0
  $('#right').disabled=x===n-2
  $('#span').textContent=n===2?'Whole piece':x+' – '+(x+2)+' m'
  all('#presets button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.x===x))
  $('#remaining').innerHTML=strip(m.stock)
  $('#tally').innerHTML=card('Silk left',total(m.stock)+' m')+card('Cuts this delivery',m.cuts)+card('Total cuts',m.cuts+total(history.map(z=>z.cuts)))
  $('#deliver').textContent=m.cuts?'Cut & deliver 2 m  →':'Deliver whole piece  →'
  if(scored){
    const n=d===0?proof(m.stock).joint:viable(m.stock).length
    $('#commitment').textContent=d===0?'Best common second delivery keeps '+n+' of 2 options.':'This delivery keeps '+n+' of 2 options.'
  }
  $('#help').textContent=n===2?'This piece already fits. No cut is needed.':'Drag the selection or use the slider. The red bracket marks the banner. Each dashed line marks one cut.'
  paintTable()
}
function moveTo(value){
  if(history.length===2)return
  x=Math.min(stock[pick]-2,Math.max(0,value))
  showCloth()
}
function selectPiece(i){
  pick=i;x=0
  draw()
  $('#pieces [aria-pressed=true]')?.focus({preventScroll:true})
}
function gallery(){
  const ok=viable(stock),prior=proof(history[0].stock)
  const can=decision!==null&&ok.includes(decision)
  const link=`tree.html?x=${history[0].x}&end=${stock.join('-')}`
  const path=document.createElement('a')
  path.href=link
  path.textContent='Trace these cuts →'
  $('#pieces').replaceChildren(path)
  $('#gallery').innerHTML=named.map(j=>`<button data-goal="${j}" aria-pressed="${decision===j}"><span class="hanging"><span style="height:${j*14}%"></span><span style="height:${(8-j)*14}%"></span></span><span class="name">${layoutNames[j]}</span><small>${j} m + ${8-j} m</small></button>`).join('')
  for(const btn of all('[data-goal]'))btn.onclick=()=>{
    decision=+btn.dataset.goal;draw()
    $('#gallery [aria-pressed=true]').focus({preventScroll:true})
  }
  const before=prior.joint===2?'After the first delivery you could still protect both choices.'
    :prior.union.length===2?'After the first delivery either exhibition was possible, but each needed a different second delivery.'
    :prior.union.length===1?'The first delivery left a path only to '+layoutNames[prior.union[0]]+'.'
    :'The first delivery ruled out both exhibitions.'
  const after=ok.length===2?'The second delivery left one unbroken length. The client can still choose either exhibition.'
    :ok.length===1?'After the second delivery only '+layoutNames[ok[0]]+' remains possible.'
    :'After the second delivery neither exhibition is possible.'
  $('#answer').innerHTML=decision===null?'Take the client’s seat. Choose an exhibition to check the order.':`<strong>${layoutNames[decision]} ${can?'can be delivered.':'is impossible.'}</strong> ${can?(stock.length===1?'One final cut makes both banners.':'Both banners already fit.'):('The remaining '+outlines(stock)+' cannot make this pair without joining silk.')}`
  $('#remaining').innerHTML=strip(stock)
  $('#tally').innerHTML=card('Cuts already made',total(history.map(z=>z.cuts)))+card('Choices retained',ok.length+' of 2')+named.map(j=>card(layoutNames[j],ok.includes(j)?'Available':'Lost')).join('')
  $('#commitment').textContent=before+' '+after
  $('#brief').textContent=decision===null?'The client had reserved two possible arrangements. Check both from the same pieces.':'Each check starts with the same eight metres. Changing the preview cannot restore a lost option.'
  $('#order').textContent='The final pair'
  $('#deliver').textContent=scored?'Try a different plan  →':'Replay with the promise  →'
  $('#second').textContent='Compare every branch'
  $('#help').textContent='Your deliveries left '+outlines(history[0].stock)+' and then '+outlines(stock)+'. The checks above are alternative futures.'
  swatches()
}
function draw(){
  const d=history.length,done=d===2
  $('#day').textContent=['Day one','Day two','Day three'][d]
  $('#phase').textContent=scored?'Promised choice':'Discovery'
  $('#promise').hidden=!scored||done
  $('#promise').textContent=scored&&!done?'Keep both options open until day three. Symmetry needs 4 + 4 m. Contrast needs 2 + 6 m.':''
  $('#atelier').hidden=done;$('#salon').hidden=!done
  $('#plateTitle').textContent=done?'The exhibition':d===0?'Silk roll 01  /  12 m':'Available pieces'
  $('#stockLabel').textContent=done?'Silk at handoff':'After this delivery · metres'
  $('#commitment').textContent=''
  if(done)return gallery()
  $('#order').textContent=d?'Another 2 m banner':'One 2 m banner'
  $('#brief').textContent=d?'Deliver a second continuous banner today. You cannot reclaim the first or join offcuts.':'Cut one continuous piece for the exhibition. The client will give you the next order tomorrow.'
  if(scored&&!d)$('#brief').textContent='Deliver 2 m today and another 2 m tomorrow. Both must be continuous.'
  $('#pieces').innerHTML=d===0?'<span class="tag">Whole metres</span>':stock.map((n,i)=>`<button data-piece="${i}" ${n<2?'disabled':''} aria-pressed="${i===pick}">${letter(i)} · ${n} m</button>`).join('')
  all('[data-piece]').forEach(btn=>btn.onclick=()=>selectPiece(+btn.dataset.piece))
  $('#presets').innerHTML=d===0?presets.map(k=>`<button data-x="${k}">${modes[k]} <span>${outlines(extract([12],0,k,2).stock)}</span></button>`).join(''):''
  all('[data-x]').forEach(btn=>btn.onclick=()=>moveTo(+btn.dataset.x))
  $('#second').textContent=scored?'Restart scored round':'Reveal the brief & restart'
  showCloth()
}
const letter=i=>String.fromCharCode(65+i)
slider.oninput=()=>moveTo(+slider.value)
$('#left').onclick=()=>moveTo(x-1)
$('#right').onclick=()=>moveTo(x+1)
$('#deliver').onclick=commit
$('#reset').onclick=()=>begin(false)
$('#second').onclick=()=>{
  if(history.length===2)location.href=$('#pieces a').href
  else begin(true)
}
function point(e) {
  const box=cloth.getBoundingClientRect()
  return ((e.clientX-box.left)/box.width-.105)*stock[pick]/.84
}
let offset=0
cloth.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  const pos=point(e)
  offset=pos>=x&&pos<=x+2?pos-x:1
  cloth.setPointerCapture(e.pointerId)
  moveTo(Math.round(pos-offset))
}
cloth.onpointermove=e=>{if(cloth.hasPointerCapture(e.pointerId))moveTo(Math.round(point(e)-offset))}
redrawOnResize(paintTable)
draw()
