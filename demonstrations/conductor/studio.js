let goal=safe('goal',['possible','reliable'],'possible')
let orderIndex=(amount('delivery',720,4)||4)-1, activePlan, endingList
const partIDs=Array.from({length:6},(_,i)=>i)
$('instruments').innerHTML=partIDs.map(t=>`<div class="staff">
 <button class="solo" data-part="${t}" aria-label="Play target ${tracks[t]} solo">▷ ${tracks[t]}</button>
 <div class="variants" role="group" aria-label="${tracks[t]} phrase">${[0,1,2,3].map(v=>`<button data-track="${t}" data-variant="${v}" aria-label="${tracks[t]} ${v}">${v}</button>`).join('')}</div>
 <div class="notes16" id="line${t}" aria-hidden="true"></div></div>`).join('')
each('[data-part]',b=>b.onclick=()=>listen(b,target,tracks[b.dataset.part]+' solo',+b.dataset.part))
each('[data-track]',b=>b.onclick=()=>{
  const t=+b.dataset.track
  target=target.slice(0,t)+b.dataset.variant+target.slice(t+1)
  orderIndex=3
  render()
})
$('preset').onchange=e=>{target=e.target.value;orderIndex=3;render()}
each('[data-goal]',b=>b.onclick=()=>{goal=b.dataset.goal;render()})
$('prev').onclick=()=>{orderIndex=(orderIndex+endingList.length-1)%endingList.length;arrival()}
$('next').onclick=()=>{orderIndex=(orderIndex+1)%endingList.length;arrival()}
$('reset').onclick=()=>{
  arm='B';budget=3;fee=0;policy='mandatory';target=example;goal='possible';orderIndex=3;render()
}
const token=(id,cmd)=>`<span class="command"><i>${id+1}</i> ${cue(cmd)}</span>`
let replayClock=0
function pauseTrace(){
  clearInterval(replayClock)
  replayClock=0
  $('replay').textContent='Replay writes'
}
function showStep(step){
  const {word,route}=activePlan
  const applied=orders(word.length)[ordered(route)?0:orderIndex]
  const text=score(execute(word,applied.slice(0,step),false))
  const done=step===word.length
  $('step').value=step
  $('stepLabel').textContent=step+' / '+word.length
  each('#arrival .command,#word .command',token=>token.classList.remove('writing'))
  const correctRow=ordered(route)?'word':'arrival'
  if (step && !done) $(correctRow).children[step-1].classList.add('writing')
  if(done) {pauseTrace();present();return}
  $('outcome').textContent=step?'Applied · '+cue(word[applied[step-1]]):'Opening score'
  $('outcome').className=''
  $('result').innerHTML=marks(text)
  $('summary').textContent='Staged writes in '+(ordered(route)?'submission':'arrival')+' order. The audio preview plays the final score.'
}
$('step').oninput=e=>{pauseTrace();showStep(+e.target.value)}
$('replay').onclick=()=>{
  if (replayClock) {pauseTrace();return}
  const n=activePlan.word.length
  showStep(0)
  $('replay').textContent='Pause writes'
  let step=0
  replayClock=setInterval(()=>showStep(++step),750)
}
window.addEventListener('pagehide',pauseTrace)
function arrival(){
  silence()
  pauseTrace()
  orderIndex=Math.min(orderIndex,endingList.length-1)
  links(goal,orderIndex+1)
  $('step').max=activePlan.word.length
  $('replay').disabled=$('step').disabled=!activePlan.word.length
  showStep(activePlan.word.length)
}
function present() {
  const {word,route,price}=activePlan
  const permutations=orders(word.length)
  const perm=permutations[orderIndex]
  const result=endingList[orderIndex]
  $('arrival').innerHTML=perm.map(i=>token(i,word[i])).join('')||'No commands'
  $('position').textContent=`${orderIndex+1} / ${permutations.length}`
  $('prev').disabled=$('next').disabled=permutations.length===1
  const fits=price<=budget, exact=result===target
  $('outcome').textContent=(fits?'Result':'Rehearsal')+(exact?' · exact':' · changed')
  $('outcome').className=exact?'good':'accent'
  $('outputName').textContent=fits?'Result':'Rehearsal'
  $('result').innerHTML=marks(result,target)
  const n=endingList.filter(v=>v===target).length
  $('summary').textContent=(fits?'':'Over budget. Preview only. ')+
    n+' of '+endingList.length+' orders match. '+(ordered(route)?'Submission order is restored.':'Later arrivals overwrite earlier ones.')
  auditions.output=[result,fits?'Result':'Rehearsal']
}
function render(){
  toggleControls()
  press('[data-goal]','goal',goal)
  $('preset').value=[...$('preset').options].some(o=>o.value===target)?target:'custom'
  each('[data-track]',b=>b.setAttribute('aria-pressed',target[b.dataset.track]===b.dataset.variant))
  for(const t of partIDs) $('line'+t).innerHTML=noteRow(target,t)
  $('goalDigits').innerHTML=marks(target)
  auditions.target=[target,'Target']
  auditions.original=[baseScore,'Opening']
  const paths=arms.map(k=>['possible','reliable'].map(m=>choose(target,k,fee,policy,m)))
  const [p,r]=paths[arms.indexOf(arm)]
  activePlan=goal==='possible'?p:r
  const {word,price,route,surcharge}=activePlan
  endingList=outcomes(word,ordered(route)).map(score)
  $('word').innerHTML=word.map((cmd,id)=>token(id,cmd)).join('')||'No commands'
  $('mode').textContent=arm+' · '+labels[arm]
  $('verdict').textContent=price>budget?'Over budget':activePlan.stable?'Guaranteed':'Order dependent'
  $('verdict').className='label '+(price<=budget && activePlan.stable?'good':'accent')
  $('bill').textContent=word.length+(word.length===1?' cue':' cues')+' + '+surcharge+' fee'
  $('price').innerHTML=`<em>${ops(price)}</em> of ${budget} available`
  $('why').textContent=target===baseScore?'The opening score needs no commands and is excluded from coverage.':
    !activePlan.stable?'The ensemble cue can erase the exceptions. A guaranteed route costs '+ops(r.price)+'.':
    word.length===1?'One cue sets the entire target. Delivery order cannot change it.':
    word[0]>=24?'The ensemble sets a common phrase. Ordering protects the individual exceptions.':
    'Each cue changes a different track. They give the same result in every order.'
  $('feeHint').textContent=!ordered(arm)?'A and B use arrival order and pay no fee.':policy==='mandatory'?'Every nonempty ordered batch pays the fee once.':
    'The planner chose '+(ordered(route)?'submission order.':'the free arrival-order route.')
  $('compare').innerHTML='<div class="priceRow label"><span>System</span><span>Possible</span><span>Reliable</span></div>'+
   paths.map(([a,b],i)=>`<div class="priceRow${arms[i]===arm?' selected':''}"><span>${arms[i]} · ${labels[arms[i]]}</span><span>${ops(a.price)}</span><span class="${b.price<=budget?'good':'accent'}">${ops(b.price)}</span></div>`).join('')
  const cheaper=arms.filter((k,i)=>paths[i][0].price<paths[i][1].price)
  const insight=cheaper.length?'A favorable delivery lowers the minimum cost in '+cheaper.join(' and ')+'.':
    'The possible and guaranteed prices match in every system.'
  $('insight').textContent=`At ${ops(budget)}, ${paths.filter(row=>row[1].price<=budget).length} of the four systems can guarantee this score. ${insight}`
  arrival()
}
initControls()
render()
