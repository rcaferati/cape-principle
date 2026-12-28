const params=new URLSearchParams(location.search)
let x=Math.min(10,Math.max(0,Math.trunc(Number(params.get('x')??4))||0))
const startStock=n=>extract([12],0,n,2).stock
const key=s=>s.join('-')
const available=[...new Set([...presets,Math.min(x,10-x)])]
let branch=params.get('end')||'',saved=null,replay=null,view
$('#budget').innerHTML=asOptions(range(5),n=>n+(n===1?' cut':' cuts'))
$('#budget').value='3'
function makeView(){
  const stock=startStock(x),data=proof(stock)
  const ends=data.ends.slice().sort((a,b)=>b.menu.length-a.menu.length||compare(a.stock,b.stock))
  if(!ends.some(e=>key(e.stock)===branch))branch=key(ends[0].stock)
  const selected=ends.find(e=>key(e.stock)===branch)
  const budget=+$('#budget').value
  const ok=budget>=3
  return {...data,ends,selected,budget,ok,usable:ok?selected.menu:[],x,hypothetical:!!replay}
}
function paths(){
  swatches()
  const box=$('.treeBody').getBoundingClientRect(),svg=$('#lines')
  const a=$('#trunk').getBoundingClientRect()
  const narrow=window.innerWidth<=700
  const sx=narrow?12:a.right-box.left,sy=narrow?a.bottom-box.top:a.top+a.height/2-box.top
  svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height)
  svg.innerHTML=all('.twig').map(row=>{
    const r=row.getBoundingClientRect(),tx=r.left-box.left,ty=r.top+r.height/2-box.top
    const path=narrow?`M${sx} ${sy} V${ty-9} Q${sx} ${ty} ${sx+9} ${ty} H${tx}`:`M${sx} ${sy} C${sx+(tx-sx)*.59} ${sy} ${sx+(tx-sx)*.43} ${ty} ${tx} ${ty}`
    return `<path d="${path}" class="${row.getAttribute('aria-pressed')==='true'?'selected':''}"/>`
  }).join('')
}
function summary(v,title){
  return `<div><div class="eyebrow">${title}${v.hypothetical?' · hypothetical':''} · ${v.budget} ${v.budget===1?'cut':'cuts'} allowed</div><h3>${outlines(v.stock)} → ${outlines(v.selected.stock)}</h3><p>${v.usable.map(j=>layoutNames[j]).join(' and ')||'No affordable exhibition'} · ${v.usable.length} / 2</p></div>`
}
function render(){
  view=makeView()
  const v=view,sel=v.selected
  const permitted=(j,e)=>!e.menu.includes(j)?'lost':v.ok?'good':'over'
  const title={lost:'Impossible',good:'Available',over:'Over budget'}
  $('#prep').innerHTML=available.map(n=>`<button data-x="${n}" aria-pressed="${n===Math.min(x,10-x)}">${modes[n]||'Custom'} <span>${outlines(startStock(n))}</span></button>`).join('')
  $('#trunk').innerHTML=`<span class="tag">After 2 m</span><h3>${outlines(v.stock)}</h3>${strip(v.stock)}<small>${v.stock.length} ${v.stock.length===1?'cut':'cuts'} made</small>`
  $('#buds').innerHTML=v.ends.map(e=>`<button class="twig" data-end="${key(e.stock)}" aria-pressed="${e===sel}">
   <span class="leftstock"><span>${outlines(e.stock)}</span>${strip(e.stock)}</span>
   <span class="links">${named.map(j=>`<span class="outcome ${permitted(j,e)}"><b>${layoutNames[j]} <span>${j} + ${8-j}</span></b><small>${title[permitted(j,e)]}</small></span>`).join('')}</span></button>`).join('')
  const cut=1+sel.stock.length
  $('#trace').innerHTML=`<b>${outlines(sel.stock)}</b> · ${cut} cuts through day two. ${cut>v.budget?'Already over budget.':sel.menu.length===0?'No remaining pair fits.':!v.ok?'One more cut is beyond the budget.':v.usable.length+' of 2 choices retained.'}`
  $('#counts').innerHTML=card('Selected delivery',v.usable.length+' / 2')+card('Choice before delivery', (v.ok?v.union.length:0)+' / 2')+card('Best shared delivery',(v.ok?v.joint:0)+' / 2')
  $('#insight').textContent=!v.ok?'The full commission needs three cuts. A branch can be physically possible while unaffordable. Raise the budget to see the difference.':v.joint===2?'There is a way to preserve both exhibitions. Keeping eight metres intact lets the last cut wait until the client chooses.':v.union.length===2?'Each exhibition has a working path. But the artisan must pick a path before hearing the client’s choice. No second delivery keeps both options open.':'This first delivery already ruled out both exhibitions. More cutting cannot put the pieces back together.'
  const depth=+$('#replay').value
  const reachable=!v.ok?[]:depth===2?named:depth===1?v.union:v.usable
  $('#replayNote').textContent=depth===0?'The two exhibitions are alternatives. Only one has to be delivered. A finished commission always needs three physical cuts.':'Replay only · '+(reachable.map(j=>layoutNames[j]).join(' and ')||'Neither exhibition')+'. Each target may use a different past. These hypothetical routes do not restore the client’s original choice.'
  $('#forks').innerHTML=depth?reachable.map(j=>{
    const local=v.ends.find(e=>e.menu.includes(j))
    const first=local?v.x:0
    const stock=local?local.stock:[8]
    return '<button data-first="'+first+'" data-stock="'+key(stock)+'" data-target="'+j+'">Replay '+layoutNames[j]+' <span>'+outlines(startStock(first))+' → '+outlines(stock)+'</span></button>'
  }).join(''):''
  $('#provenance').hidden=!replay
  $('#provenance').textContent=replay
    ?'Hypothetical replay for '+layoutNames[replay.target]+' from '+outlines(replay.origin.stock)+' → '+outlines(replay.origin.selected.stock)+'. '+
      (replay.depth===1?'Only the second delivery could change.':'Both deliveries could change.')+' The original cuts still stand.'
    :''
  const comparison=saved||replay?.origin
  $('#save').textContent=saved?'Replace saved branch':'Save comparison'
  $('#compare').hidden=!comparison
  $('#compare').innerHTML=comparison?summary(comparison,saved?'Saved branch':'Replay source')+summary(v,'Current branch')+
    (saved?'<button id="forget">Clear saved branch</button>':''):''
  paths()
}
$('#prep').onclick=e=>{
  const target=e.target.closest('button')
  if(!target)return
  replay=null;x=+target.dataset.x;branch='';render()
  $('#prep [aria-pressed=true]').focus({preventScroll:true})
}
$('#buds').onclick=e=>{
  const row=e.target.closest('button')
  if(!row)return
  replay=null;branch=row.dataset.end;render()
  $('#buds [aria-pressed=true]').focus({preventScroll:true})
}
$('#forks').onclick=e=>{
  const choice=e.target.closest('[data-first]')
  if(!choice)return
  replay={origin:view,depth:+$('#replay').value,target:+choice.dataset.target}
  x=+choice.dataset.first;branch=choice.dataset.stock
  render()
  $('#buds [aria-pressed=true]').focus()
}
$('#save').onclick=()=>{saved=view;render()}
$('#compare').onclick=e=>{if(e.target.id==='forget'){saved=null;render();$('#save').focus()}}
$('#budget').onchange=$('#replay').onchange=render
redrawOnResize(paths)
render()
