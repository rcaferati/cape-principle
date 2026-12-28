const $=id=>document.getElementById(id)
const each=(sel,fn)=>document.querySelectorAll(sel).forEach(fn)
const num=x=>x.toLocaleString('en-US')
const signed=x=>x>0?'+'+num(x):num(x)
const ops=x=>x===1?'1 op':x+' ops'
const labels={A:'Individualist',B:'Composer',C:'Engineer',D:'Conductor'}
const tracks=['Kick','Snare','Hi-hat','Bass','Piano','Strings','Ensemble']
const baseScore='000000',example='111012'
const query=new URLSearchParams(location.search)
const safe=(name,choices,base)=>choices.includes(query.get(name))?query.get(name):base
const amount=(key,limit,init)=>/^\d+$/.test(query.get(key)) && +query.get(key)<=limit ? +query.get(key) : init
const view=document.body.className
let arm=safe('arm',arms,view==='agency'?'D':'B')
let target=/^[0-3]{6}$/.test(query.get('target'))?query.get('target'):example
let budget=amount('budget',6,3), fee=amount('fee',3,0)
let policy=safe('policy',['optional','mandatory'],'mandatory')

function viewParams(goal,delivery) {
  const params=new URLSearchParams({arm,target,budget,fee,policy,goal})
  if(delivery) params.set('delivery',delivery)
  return params
}
function links(goal,delivery) {
  const params=viewParams(goal,delivery)
  each('a[data-destination]',a=>{
    const dest=a.dataset.destination
    if(dest==='theatre.html') {
      a.href=dest+'?from='+view+'&'+params
      a.title='Fixed example · 111012 · three commands'
    } else a.href=dest+'?'+params
  })
}
function press(selector,key,value) {
  each(selector,b=>b.setAttribute('aria-pressed',b.dataset[key]===value))
}
function marks(text,reference=text) {
  return '<span class="digits" aria-label="'+text+'">'+[...text].map((v,i)=>`<b class="${v!==reference[i]?'miss':''}" title="${tracks[i]} ${v}">${v}</b>`).join('')+'</span>'
}
function cue(command) {
  return tracks[command>>2]+' '+(command&3)
}
function toggleControls() {
  const budgetEl=$('budget')
  if (!budgetEl) return
  budgetEl.value=budget
  $('allowance').textContent=ops(budget)
  $('fee').value=fee
  $('policy').value=policy
  $('decrease').disabled=budget===0
  $('increase').disabled=budget===6
  press('[data-arm]','arm',arm)
}
function initControls() {
  if (!$('budget')) return
  $('budget').oninput=e=>{budget=+e.target.value;render()}
  $('decrease').onclick=()=>{budget=Math.max(budget-1,0);render()}
  $('increase').onclick=()=>{budget=Math.min(budget+1,6);render()}
  $('fee').onchange=e=>{fee=+e.target.value;render()}
  $('policy').onchange=e=>{policy=e.target.value;render()}
  each('[data-arm]',b=>b.onclick=()=>{arm=b.dataset.arm;render()})
}
function noteRow(text,track){
  return phrase(track,+text[track]).map((level,i)=>`<i data-step="${i}" data-instrument="${track}" style="--level:${level}">${level?'<b></b>':''}</i>`).join('')
}
let currentButton=null, playingNotes=[], soundEpoch=0
const auditions={}
$('ticks').innerHTML=Array.from({length:16},(_,i)=>`<i data-step="${i}"></i>`).join('')
function clearStep() {
  each('.lit',n=>{
    n.classList.remove('lit')
    n.style.removeProperty('--strike')
  })
}
function clearPlaying(){
  if (currentButton) currentButton.classList.remove('playing')
  currentButton=null
  playingNotes=[]
  $('stop').disabled=true
  $('playing').textContent='96 BPM · 4/4'
  clearStep()
}
const player=createPlayer(step=>{
  if(step<0) {clearPlaying();return}
  clearStep()
  $('ticks').children[step].classList.add('lit')
  each('.notes16 [data-step="'+step+'"]',n=>{
    const level=playingNotes[n.dataset.instrument]?.[step]
    if(!level) return
    n.style.setProperty('--strike',level)
    n.classList.add('lit')
  })
})
function silence() {
  soundEpoch++
  player.stop()
  clearPlaying()
}
async function listen(b,text,title,solo=-1) {
  if(currentButton===b) {silence();return}
  silence()
  const epoch=soundEpoch
  currentButton=b
  // Keep the target on the page. Only audible parts drive the red overlay.
  playingNotes=[...text].map((v,t)=>solo<0 || t===solo ? phrase(t,+v) : null)
  b.classList.add('playing')
  $('stop').disabled=false
  $('playing').textContent=title
  try {await player.play(text,2,solo)}
  catch (e) {
    if (epoch===soundEpoch) {
      silence()
      $('playing').textContent='Audio unavailable'
    }
  }
}
each('[data-play]',b=>b.onclick=()=>{
  const a=auditions[b.dataset.play]
  if(a) listen(b,...a)
})
$('stop').onclick=silence
$('volume').oninput=e=>player.setVolume(+e.target.value/100)
player.setVolume(.7)
window.addEventListener('pagehide',silence)
document.addEventListener('keydown',e=>{if(e.key==='Escape')silence()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
