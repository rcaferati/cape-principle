const $=id=>document.getElementById(id)
const all=q=>[...document.querySelectorAll(q)]
const names=['Interleaved','Grouped','Shuffled']
const policies=['Scan','Batch','Full']
const families=['museum','ensemble','atlas']
const title=s=>s[0].toUpperCase()+s.slice(1)
const defaults={job:'M09',r:2,p:0,b:8,alt:1,t:0,swap:0,pick:'none',card:'',family:'all',size:0,filter:'all',study:'10D',model:'qwen',cap:512}
const trial=s=>[s.job,s.r,s.p,s.alt,s.b].join('.')
const setOf={family:['all',...families],filter:['all','kept','gained','lost','missed'],study:['10D','12D','13E.2'],model:['qwen','smol'],pick:['none','0','1','2','both','neither'],job:families.flatMap(f=>Array.from({length:24},(_,j)=>title(f)[0]+String(j+1).padStart(2,'0')))}
const numbers={r:[0,11],p:[0,2],b:[0,40],alt:[1,2],t:[0,40],swap:[0,1],size:[0,1,3],cap:[0,128,512]}
function parse(){
  const s={...defaults}, q=new URLSearchParams(location.hash.slice(1))
  for(const k of Object.keys(s)){
    const v=q.get(k)
    if(v===null) continue
    if(setOf[k]?.includes(v))s[k]=v
    const a=numbers[k]
    if(a && /^(0|[1-9][0-9]?)$|^128$|^512$/.test(v) && (a.length===2?+v>=a[0]&&+v<=a[1]:a.includes(+v)))s[k]=+v
  }
  s.t=Math.min(s.t,s.b)
  const card=q.get('card')
  if(/^[012][A-D][123]$/.test(card)&&(+card[0]===0||+card[0]===s.alt))s.card=card
  if(q.get('predictionFor')!==trial(s))s.pick='none'
  if(s.pick==='1'||s.pick==='2')s.pick=+s.pick===s.alt?s.pick:'none'
  return s
}
let state=parse()
function hash(patch={}){
  const s={...state,...patch}
  if(s.pick!=='none')s.predictionFor=trial(s)
  return '#'+new URLSearchParams(s)
}
function changeBudget(value){
  if(value!==state.b)state.pick='none'
  state.b=value
  state.t=Math.min(state.t,value)
  redraw()
}
function sync(){
  if(location.hash!==hash())history.replaceState(null,'',hash())
  for(const a of all('a[data-page]')){
    const patch={}
    if(a.dataset.page==='index'&&pageId!=='index'){
      const family=state.family==='all'?state.job[0]:title(state.family)[0]
      const local=Number(state.job.slice(1))<=8
      const id=family+(state.size===1&&!local?'01':state.size===3&&local?'09':state.job.slice(1))
      if(id!==state.job)Object.assign(patch,{job:id,t:0,pick:'none',card:''})
    }
    a.href=a.dataset.page+'.html'+hash(patch)
  }
}
const option=(v,label)=>'<option value="'+v+'">'+label+'</option>'
const link=(file,patch={})=>file+'.html'+hash(patch)
const briefLabel=n=>n===1?'Local':'Distributed'
function initFilters(){
  const onReplay=pageId==='index'
  $('policy').innerHTML=policies.map((v,i)=>option(i,v)).join('')
  $('family').innerHTML=(onReplay?'':option('all','All three'))+families.map(v=>option(v,title(v))).join('')
  for(const [id,k] of Object.entries({policy:'p',compare:'alt',family:'family',size:'size',budget:'b',job:'job',round:'r'})){
    if(!$(id))continue
    $(id).addEventListener(k==='b'?'input':'change',e=>{
      const v=e.target.value
      if(k==='b')return changeBudget(+v)
      const before=trial(state)
      if(onReplay&&k==='family'){
        state.job=title(v)[0]+state.job.slice(1)
        state.family=v
      }else state[k]=typeof state[k]==='number'?+v:v
      if(k==='job'&&state.size&&state.size!==jobs.find(j=>j.id===v).targets.length)state.size=0
      if(trial(state)!==before)Object.assign(state,{t:0,pick:'none',card:''})
      redraw()
    })
  }
  $('primary').onclick=()=>{
    Object.assign(state,{b:8,p:0,alt:1,t:0,pick:'none',card:'',family:'all',size:0,filter:'all'})
    redraw()
  }
}
function filters(){
  const j=jobs.find(j=>j.id===state.job)
  const replay=pageId==='index'
  $('family').value=replay?j.family:state.family
  $('compare').value=state.alt
  $('policy').value=state.p
  $('budget').value=state.b
  $('allowance').textContent=state.b
  if(replay){
    $('job').innerHTML=jobs.filter(x=>x.family===j.family).map(x=>option(x.id,x.id+' · '+briefLabel(x.targets.length))).join('')
    $('round').innerHTML=j.rounds.map((_,i)=>option(i,(i+1)+' of 12')).join('')
    $('job').value=state.job
    $('round').value=state.r
  }else $('size').value=state.size
  $('primary').textContent=state.p===0&&state.alt===1&&state.b===8&&(replay||state.size===0&&state.family==='all')?'Primary setting ✓':'Primary setting ↗'
}
function boot(){
  if(pageId!=='evidence')initFilters()
  $('reset').onclick=()=>{state={...defaults};redraw()}
  window.addEventListener('hashchange',()=>{state=parse();redraw()})
  redraw()
}
