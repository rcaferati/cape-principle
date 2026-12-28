const costs=priceTable()
const points=layout()
const plot=$('plot'),paint=plot.getContext('2d',{alpha:false})
const palette=['#006653','#bd4428','#d7c7b6']
const categories=['Reliable','Order dependent','Over budget']
const scoreField=$('scoreInput')
let groups,prices,drafting=false
function surface(){
  paint.setTransform(2,0,0,2,0,0)
  paint.fillStyle='#fffaf1'
  paint.fillRect(0,0,640,640)
  for(let i=1;i<total;i++) {
    const {x,y}=points[i]
    paint.fillStyle=palette[groups[i]]
    paint.beginPath()
    paint.arc(x,y,i%64?2.17:3,0,Math.PI*2)
    paint.fill()
  }
  paint.fillStyle='#8f7765'
  paint.fillRect(36,39.5,8,1)
}
function inspect(id) {
  if (!Number.isInteger(id)||id<0||id>=total) return
  silence()
  drafting=false
  target=score(id)
  auditions.target=[target,'Score '+target]
  auditions.inspect=auditions.target
  auditions.original=[baseScore,'Opening']
  if(scoreField.value!==target) scoreField.value=target
  enableSelection(true)
  const {x,y}=points[id]
  $('halo').style.left=(x/6.4)+'%'
  $('halo').style.top=(y/6.4)+'%'
  const category=id===0?'Opening · excluded':categories[groups[id]]
  plot.setAttribute('aria-label','Score '+target+' · '+category+'. Use arrow keys to change the score.')
  $('tag').textContent=category
  $('tag').className='label '+(id===0?'':groups[id]===0?'good':'accent')
  const p=prices.possible[id],r=prices.reliable[id]
  $('selection').textContent=id===0?'The opening costs zero operations. It is excluded from all coverage counts.':
    `Minimum possible cost ${ops(p)}. A guarantee costs ${ops(r)}.`
  $('trio').innerHTML=[0,1,2,3,4,5].map(t=>`<div class="notes16">${noteRow(target,t)}</div>`).join('')
  const guaranteed=r<=budget
  $('toStudio').textContent=id===0?'Open the opening score in the Studio ↗':
    guaranteed?'Open the guaranteed route in the Studio ↗':'Open the shortest possible route in the Studio ↗'
  links(guaranteed?'reliable':'possible')
}
// Browsers can round a click to whole CSS pixels. Retain the precise release
// point, and wait for click so a cancelled touch never changes the score.
let release
plot.onpointerdown=()=>{release=null}
plot.onpointerup=e=>{if(e.isPrimary && e.button===0) release=e}
plot.onpointercancel=()=>{release=null}
plot.onclick=e=>{
  const point=release && e.detail?release:e
  release=null
  const bounds=plot.getBoundingClientRect()
  const x=640*(point.clientX-bounds.left)/bounds.width,y=640*(point.clientY-bounds.top)/bounds.height
  let best=Infinity,id=-1
  for (let j=0;j<total;j++){
    const d=(points[j].x-x)**2+(points[j].y-y)**2
    if(d<best){best=d;id=j}
  }
  inspect(id)
}
plot.onkeydown=e=>{
  const step={ArrowRight:1,ArrowLeft:-1,ArrowUp:-64,ArrowDown:64}[e.key]
  if(step) {e.preventDefault();inspect(parseInt(target,4)+step)}
}
function enableSelection(ready) {
  $('halo').hidden=!ready
  $('trio').style.visibility=ready?'':'hidden'
  each('[data-play="inspect"],[data-play="target"]',b=>b.disabled=!ready)
  each('[data-destination="index.html"]',a=>{
    if(ready) a.removeAttribute('aria-disabled')
    else {
      a.removeAttribute('href')
      a.setAttribute('aria-disabled','true')
    }
  })
}
function editScore() {
  if(scoreField.validity.valid) {
    inspect(parseInt(scoreField.value,4))
    return
  }
  silence()
  drafting=true
  enableSelection(false)
  $('tag').className='label accent'
  $('tag').textContent='Editing score'
  $('selection').textContent='Enter six digits from 0 to 3. Press Escape to restore '+target+'.'
  plot.setAttribute('aria-label','Select a score on the map or use the arrow keys.')
}
scoreField.oninput=editScore
$('seek').onclick=()=>{if(scoreField.reportValidity()) editScore()}
scoreField.onkeydown=e=>{
  if(e.key==='Enter') $('seek').click()
  if(e.key==='Escape') inspect(parseInt(target,4))
}
$('nextGap').onclick=()=>{
  const start=parseInt(target,4)
  for(let j=1;j<total;j++){
    const id=(start+j)%total
    if (id && groups[id]===1) {inspect(id);return}
  }
}
function setArm() {
  arm=arms[+$('ensemble').checked+2*+$('ordered').checked]
  render()
}
$('ensemble').onchange=$('ordered').onchange=setArm
$('reset').onclick=()=>{drafting=false;arm='D';target=example;budget=3;fee=0;policy='mandatory';render()}
$('switchPolicy').onclick=()=>{policy=policy==='optional'?'mandatory':'optional';render()}
function compare() {
  const rows=arms.map(k=>['possible','reliable'].map(m=>curve(costs,k,fee,policy,m)[budget]))
  const keepFocus=document.activeElement?.dataset?.compare
  $('comparison').innerHTML=arms.map((k,j)=>`<button class="armRow" data-compare="${k}" aria-pressed="${k===arm}"><span>${k} · ${labels[k]}</span><span>${num(rows[j][0])}</span><span>${num(rows[j][1])}</span></button>`).join('')
  each('[data-compare]',b=>b.onclick=()=>{arm=b.dataset.compare;render()})
  if(keepFocus) $('comparison').querySelector('[aria-pressed=true]').focus({preventScroll:true})
  const values=rows.map(r=>r[1]),[a,b,c,d]=values
  const gain=d-a, joint=interaction(values),single=b-a+c-a
  $('delta').innerHTML=`<em>${signed(joint)}</em> from interaction`
  $('deltaNote').textContent=`Measured separately, ensemble commands and ordering change coverage by ${signed(single)} scores in total. Together they change it by ${signed(gain)} relative to A.`
  $('equation').textContent=`D − B − C + A = ${num(d)} − ${num(b)} − ${num(c)} + ${num(a)} = ${num(joint)}`
  $('feeMode').textContent=policy
  $('switchPolicy').textContent=policy==='mandatory'?'Make ordering optional':'Require ordering'
  const bPrices=costs.B.reliable
  let won=0,lost=0
  for (let i=1;i<total;i++) {
    const x=bPrices[i]<=budget,y=quote(costs,'D',i,fee,policy)<=budget
    if(y&&!x) won++
    if(x&&!y) lost++
  }
  $('feeNote').textContent=policy==='mandatory'?'C and D must pay for ordering, even when the commands commute. A and B never pay this fee.':
    'C and D can use the free arrival-order route when it suffices. The decision is made before seeing any delivery.'
  $('trade').textContent=`At budget ${budget} with fee ${fee}, D gains ${num(won)} scores and loses ${num(lost)} compared with B, a net change of ${signed(d-b)}.`
  const base=curve(costs,'B')
  let html='<span></span>'+base.map((_,n)=>'<span>'+n+'</span>').join('')
  for(let s=0;s<=3;s++) {
    html+='<span>'+s+'</span>'
    const orderedCurve=curve(costs,'D',s,policy)
    for(let n=0;n<=6;n++) {
      const v=orderedCurve[n]-base[n]
      html+=`<button data-fee="${s}" data-budget="${n}" aria-label="Fee ${s}, budget ${n}, net ${signed(v)}" class="${v>0?'gain':v<0?'loss':''}" aria-pressed="${s===fee&&n===budget}">${v>0?'+':''}${v}</button>`
    }
  }
  $('heat').innerHTML=html
  each('[data-fee]',b=>b.onclick=()=>{
    fee=+b.dataset.fee;budget=+b.dataset.budget;arm='D';render()
    $('heat').querySelector('[aria-pressed=true]').focus({preventScroll:true})
  })
}
function render(){
  toggleControls()
  $('ensemble').checked=ensemble(arm)
  $('ordered').checked=ordered(arm)
  groups=new Uint8Array(total)
  prices={possible:new Uint8Array(total),reliable:new Uint8Array(total)}
  const counts=[0,0,0]
  for(let i=1;i<total;i++) {
    const p=prices.possible[i]=quote(costs,arm,i,fee,policy,'possible')
    const r=prices.reliable[i]=quote(costs,arm,i,fee,policy)
    groups[i]=r<=budget?0:p<=budget?1:2
    counts[groups[i]]++
  }
  $('armTitle').textContent=arm+' · '+labels[arm]
  $('terms').textContent=ordered(arm)?policy+' · fee '+fee:'Arrival order'
  $('reliable').textContent=num(counts[0])
  $('finding').textContent=counts[1]?`Of ${num(counts[0]+counts[1])} possible scores, ${num(counts[1])} require a favorable arrival order at this budget.`:
    counts[0]?'Every score that can be reached at this budget can also be guaranteed.':'No alternative score fits this budget.'
  $('legend').innerHTML=categories.map((name,j)=>`<div class="leg"><span><i style="background:${palette[j]}"></i>${name}</span><div class="rail"><b style="width:${counts[j]*100/4095}%;background:${palette[j]}"></b></div><span>${num(counts[j])}</span></div>`).join('')
  $('nextGap').disabled=!counts[1]
  surface()
  if(drafting) editScore()
  else inspect(parseInt(target,4))
  compare()
}
initControls()
render()
