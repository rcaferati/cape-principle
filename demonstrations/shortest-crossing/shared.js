const $=id=>document.getElementById(id)
const all=sel=>Array.from(document.querySelectorAll(sel))
const params=new URLSearchParams(location.hash.slice(1))
const choose=(key,list,def)=>list.includes(params.get(key))?params.get(key):def
function number(key,lo,hi,def){
 const val=params.get(key)
 return val&&/^\d{1,3}$/.test(val)&&+val>=lo&&+val<=hi?+val:def
}
const pad=v=>String(v).padStart(2,'0')
const units=n=>n+' unit'+(n===1?'':'s')
const maps=record.maps
const mapIds=maps.map(m=>m.id)
const names=['Alder line','Alder line · Twin','High ground','East junction','Night express','Outer loop','South connection','Two transfers']
const titleOf=id=>names[mapIds.indexOf(id)]
const stations={S:'Central',P:'Pier',A:'Alder',B:'Birch',C:'Cedar',D:'Dock'}
const ruleNames={first:'First candidate',fixed:'Two expansions',all:'Exhaustive',enough:'Sufficient evidence'}
const briefs={F:'Catch the ferry',T:'Fastest journey'}
const statusNames={verified:'Verified',unproved:'Correct, unproved',wrong:'Wrong',unfinished:'Unfinished'}
const routeName=path=>path==='NONE'?'No qualifying trip':path?Array.from(path,v=>stations[v]).join(' → '):'No route found yet'
const lower=s=>s.open.length?Math.min(...s.open.map(x=>x[1])):Infinity
const fmt=x=>x===Infinity?'∞':x===null?'—':String(x)
const currentMap=()=>maps.find(m=>m.id===id)
const currentJob=()=>record.jobs.find(j=>j.id===id+'-'+brief)
const currentStep=()=>currentMap().steps[step-1]
const selectedRun=()=>currentJob().runs[rules.indexOf(rule)]
const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on))
let id=choose('map',mapIds,'detour'),brief=choose('brief',['F','T'],pageId==='proof'?'T':'F')
let b=number('b',0,3,1),rule=choose('rule',rules,'enough')
let step=number('step',1,currentMap().steps.length,currentJob().first)
let budget=number('budget',0,192,60),order=choose('order',orders,'forward')
// A manual decision belongs to one passenger at one search boundary.
// A change in the price can reprice the same evidence.
const manualStop=number('commit',0,1,0)&&currentStep().route?{id,brief,step}:null
function sync(extra={}){
 const sameStop=manualStop?.id===id&&manualStop.brief===brief&&manualStop.step===step
 const state={map:id,brief,step,b,rule,budget,order,commit:+sameStop,...extra}
 const hash='#'+new URLSearchParams(state)
 if(location.hash!==hash)history.replaceState(null,'',hash)
 all('[data-page]').forEach(a=>{
   // Only an explicit request for the full job jumps to the rule's stopping point.
   const target=a.hasAttribute('data-full-job')?selectedRun().stop:step
   const suffix=target===step?hash:'#'+new URLSearchParams({...state,step:target,commit:0})
   a.setAttribute('href',a.dataset.page+'.html'+suffix)
 })
}
function reset(){history.replaceState(null,'',location.pathname);location.reload()}
function initControls(change){
 if($('network')){
   $('network').innerHTML=mapIds.map((key,i)=>'<option value="'+key+'">'+pad(i+1)+' · '+names[i]+'</option>').join('')
   $('network').onchange=e=>{id=e.target.value;step=currentJob().first;change('network')}
 }
 if($('brief')){
   $('brief').innerHTML=Object.entries(briefs).map(([v,name])=>'<button data-brief="'+v+'">'+name+'</button>').join('')
   all('[data-brief]').forEach(t=>t.onclick=()=>{brief=t.dataset.brief;change('brief')})
 }
 if($('price')){
   $('price').innerHTML=prices.map(v=>'<button data-price="'+v+'">'+v+'</button>').join('')
   all('[data-price]').forEach(t=>t.onclick=()=>{b=+t.dataset.price;change('price')})
 }
 $('reset').onclick=reset
}
function showControls(){
 if($('network'))$('network').value=id
 all('[data-brief]').forEach(t=>pressed(t,t.dataset.brief===brief))
 all('[data-price]').forEach(t=>pressed(t,+t.dataset.price===b))
}
function diagnosis(m,s,run){
 if(run.verdict==='wrong')return run.answer==='NONE'?'A timely train was still possible.':'A faster train was still possible.'
 if(run.verdict==='unproved')return 'The answer happens to be correct. The open paths still left room for a different answer.'
 if(brief==='F'&&s.time!==null&&s.time<=deadline)return 'The checked route arrives within 15 minutes. Finding a shorter one is optional.'
 if(!s.open.length)return 'Every possible journey has been examined.'
 if(brief==='F')return 'Every complete route is late, and all open paths already exceed 15 minutes.'
 return 'No open path can beat the best journey. A tie would also satisfy the request.'
}
