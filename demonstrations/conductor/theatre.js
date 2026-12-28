// The Theatre always demonstrates the fixed three-cue program. Save a typed,
// local return link before switching to the example's experimental settings.
const from=safe('from',['studio','agency'],'')
const returnParams=viewParams(safe('goal',['possible','reliable'],'possible'),amount('delivery',720,0))
const returnsTo=from==='studio'?'index.html':'agency.html'
const sourcePlan=from==='studio' && target===example && choose(target,arm,fee,policy,returnParams.get('goal'))
const sameCues=sourcePlan && sourcePlan.word.length===exampleWord.length &&
  sourcePlan.word.every((command,i)=>command===exampleWord[i])
arm=ordered(sameCues?sourcePlan.route:arm)?'D':'B'
target=example
budget=3
fee=0
policy='mandatory'
let selectedRun=sameCues?(amount('delivery',6,4)||4)-1:3, finals=[]
const theatreOrders=orders(3)
function outcomeText(text){
  if (text===example) return 'Exact'
  if(text[3]==='0')return 'Strings lost'
  if(text[5]==='2')return 'Bass lost'
  return 'Both lost'
}
function showTrace(i) {
  selectedRun=i
  links('possible',i+1)
  if(from) {
    const back=document.querySelector('nav [data-destination="'+returnsTo+'"]')
    back.href=returnsTo+'?'+returnParams
    back.title='Return to score '+returnParams.get('target')
  }
  const result=finals[i]
  const restored=ordered(arm)
  const applied=restored?theatreOrders[0]:theatreOrders[i]
  $('orderLabel').textContent='Delivery 0'+(i+1)
  $('trace').innerHTML=applied.map((idx,t)=>{
    const partial=score(execute(exampleWord,applied.slice(0,t+1),false))
    return `<div class="line traceLine"><span><i>${idx+1}</i> ${cue(exampleWord[idx])}</span>${marks(partial,t===2?target:partial)}</div>`
  }).join('')
  each('[data-inspect]',b=>{
    b.setAttribute('aria-pressed',+b.dataset.inspect===i)
    b.parentElement.classList.toggle('chosen',+b.dataset.inspect===i)
  })
  $('reason').textContent=restored?'The receiver restores 1 → 2 → 3 before applying the writes. The individual changes survive every arrival order.':
    ['The ensemble arrives first. Both exceptions survive.',
    'Swapping the two exceptions is harmless. They affect different parts.',
    'The ensemble cue overwrites the bass. The strings change afterward.',
    'The ensemble arrives last and erases both exceptions.',
    'The ensemble overwrites the strings. The bass changes afterward.',
    'The strings and bass arrive first. The ensemble then overwrites both.'][i]
  auditions.selected=[result,'Delivery 0'+(i+1)]
  for(const [key,t] of [['bass',3],['strings',5]]) {
    auditions[key+'Goal']=[target,tracks[t]+' target',t]
    auditions[key+'Result']=[result,tracks[t]+' result',t]
  }
}
function render() {
  silence()
  press('[data-arm]','arm',arm)
  finals=outcomes(exampleWord,ordered(arm)).map(score)
  const n=finals.filter(v=>v===example).length
  const unique=[...new Set(finals)]
  $('system').textContent=arm+' · '+labels[arm]
  $('distinct').textContent=unique.length+(unique.length===1?' ending':' endings')
  $('exact').innerHTML=`<em>${n} of 6</em> match`
  $('performances').innerHTML=finals.map((v,i)=>`<div class="runRow">
    <button class="listenRow" data-listen="${i}" aria-label="Play delivery ${i+1}">▶</button>
    <button class="event" data-inspect="${i}" aria-label="Inspect delivery ${i+1}, ${outcomeText(v)}">
     <span class="sequence">${theatreOrders[i].map(j=>'<i>'+(j+1)+'</i>').join(' → ')}</span>
     ${marks(v,example)}<span class="${v===example?'good':'accent'}">${outcomeText(v)}</span>
    </button></div>`).join('')
  each('[data-inspect]',b=>b.onclick=()=>{silence();showTrace(+b.dataset.inspect)})
  each('[data-listen]',b=>b.onclick=()=>{
    const index=+b.dataset.listen
    showTrace(index)
    listen(b,finals[index],'Delivery 0'+(index+1))
  })
  $('endingTitle').textContent=ordered(arm)?'one guaranteed ending.':'four possible endings.'
  $('distribution').innerHTML=unique.map(v=>{
    const count=finals.filter(s=>s===v).length
    return `<div class="hist">${marks(v,example)}<span class="rail"><b style="width:${100*count/6}%"></b></span><b>${count}</b></div>`
  }).join('')
  auditions.target=[target,'Target']
  auditions.original=[baseScore,'Opening']
  showTrace(selectedRun)
}
each('[data-arm]',b=>b.onclick=()=>{arm=b.dataset.arm;render()})
render()
