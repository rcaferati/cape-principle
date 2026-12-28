const samples={
  emblem:[initial.emblem,0xf99f,0x6996,0xa5a5,0x6ff6],
  poster:[initial.poster,0x6f,0x96,0xaf,0x5b],
  all:[initial.all,0x9666,0x0a7e,0x6e88,0xd2be]
}
const instructions={
  emblem:'Fill one or more opposite pairs. Leave every other cell empty.',
  poster:'Fill at least one upper cell. Finish with the lower half clear for type.',
  all:'Toggle any cells. All 65,536 canvases count, including the blank.'
}
const explanations={
  A:'Flip one cell anywhere on the canvas.',
  B:'Flip an opposite pair or one lower cell.',
  C:'Start with A. Pay one op to switch to B.'
}
const cellName=i=>'ABCD'[i%4]+(1+Math.floor(i/4))
const cells=Array.from({length:16},(_,i)=>i)
$('target').innerHTML=cells.map(i=>`<button aria-label="Toggle ${cellName(i)}" title="${cellName(i)}" data-cell="${i}"></button>`).join('')
each('[data-cell]',b=>b.onclick=()=>{
  const i=+b.dataset.cell
  target^=1<<i
  if ($('pairEdit').checked) target^=1<<(15-i)
  render()
})
$('clear').onclick=()=>{target=0;render()}
$('paths').innerHTML=brushes.map(k=>`<article id="brush${k}">
 <h2><i>${k}</i> ${names[k]}</h2>
 <p>${explanations[k]}</p>
 <div class="mat"><div class="board" role="img"></div></div>
 <div class="stroke"></div>
 <div class="cost"></div>
 </article>`).join('')
const recipe=graphs.C.path(initial.all)
$('recipe').innerHTML=recipe.map(({action,mask},i)=>`<div><div class="tile">${miniature(mask)}</div><small>${['Single','Single','Switch','Pair','Pair'][i]}</small></div>`).join('')
$('mix').onclick=()=>{
  scope='all'
  target=initial.all
  brush='C'
  $('pairEdit').checked=false
  budgetChange(5)
  $('experiment').scrollIntoView()
}
let timer=0, paths={}, frame=0, last=0, replay=true
function stop() {
  clearInterval(timer)
  timer=0
  $('play').textContent=replay || frame===last?'▶  Replay':'▶  Play'
}
function setFrame(t) {
  frame=Math.min(last,Math.max(0,t))
  if (frame===last) stop()
  $('time').value=frame
  $('position').textContent=frame+' / '+last
  $('prev').disabled=!frame
  $('next').disabled=frame===last
  $('timing').textContent=frame>budget ? ops(frame-budget)+' past budget' : frame===budget?'Budget reached':ops(budget-frame)+' remaining'
  $('timing').classList.toggle('red',frame>budget)
  $('scopeTime').textContent='After '+ops(frame)
  for (const key of brushes) {
    const path=paths[key], cost=path.length
    const spent=Math.min(frame,cost)
    const pane=$('brush'+key), state=path[spent-1]
    const mask=state?.mask??0
    const changed=frame>cost?0:state?.action??0
    const board=pane.querySelector('.board')
    board.innerHTML=cells.map(i=>{
      const type=on(mask,i)?(on(target,i)?'solid':'extra'):(on(target,i)?'missing':'')
      return `<span class="${type}${on(changed,i)?' changed':''}"></span>`
    }).join('')
    board.setAttribute('aria-label',names[key]+' after '+ops(spent)+(spent===cost?', complete':'')+', '+bits(mask))
    board.dataset.mask=mask
    const stroke=pane.querySelector('.stroke')
    if (!cost || frame>cost) stroke.textContent='Complete'
    else if (!frame) stroke.textContent='Blank canvas'
    else if (changed===size) stroke.textContent='Switch to B'
    else {
      const marks=cells.filter(i=>on(changed,i))
      stroke.textContent=(marks.length===2?'Pair ':on(mask,marks[0])?'Fill ':'Clear ')+marks.map(cellName).join(' + ')
    }
  }
}
function scrub(t) {replay=false;setFrame(t);stop()}
$('prev').onclick=()=>scrub(frame-1)
$('next').onclick=()=>scrub(frame+1)
$('time').oninput=e=>scrub(+e.target.value)
$('atBudget').onclick=()=>{replay=true;setFrame(budget);stop()}
$('play').onclick=()=>{
  if (timer) return stop()
  if (frame===last || replay) setFrame(0)
  replay=false
  $('play').textContent='Ⅱ  Pause'
  timer=setInterval(()=>setFrame(frame+1),720)
}
function render() {
  replay=true
  stop()
  shared()
  const fits=belongs(target,scope)
  $('briefCopy').textContent=instructions[scope]
  if ($('target').dataset.scope!==scope) $('pairEdit').checked=false
  $('fit').textContent=fits?(scope==='all'?'Free drawing':'Fits brief'):'Outside brief'
  $('fit').classList.toggle('red',!fits)
  $('target').setAttribute('aria-label','Edit target '+bits(target))
  each('[data-cell]',b=>b.setAttribute('aria-pressed',on(target,+b.dataset.cell)))
  if ($('target').dataset.scope!==scope) {
    $('target').dataset.scope=scope
    document.querySelector('.presets').innerHTML=samples[scope].map((m,i)=>`<button aria-label="Load example ${i+1}, ${bits(m)}" data-sample="${m}">${miniature(m)}</button>`).join('')
    each('[data-sample]',b=>b.onclick=()=>{target=+b.dataset.sample;render()})
  }
  each('[data-sample]',b=>b.setAttribute('aria-pressed',+b.dataset.sample===target))
  last=0
  for (const key of brushes) {
    const path=paths[key]=graphs[key].path(target)
    last=Math.max(last,path.length)
    const gap=path.length-budget
    const node=$('brush'+key).querySelector('.cost')
    node.classList.toggle('red',gap>0)
    node.innerHTML=`<b>${path.length}</b> ${path.length===1?'op':'ops'} <small>${gap>0?gap+' over':gap===0?'Exact':'Fits'}</small>`
  }
  $('time').max=last
  $('time').disabled=$('play').disabled=$('atBudget').disabled=!last
  setFrame(budget)
  $('breadthLabel').textContent='At '+ops(budget)+'  /  All '+titles[scope]
  const total=curves[scope].A[16]
  $('breadth').innerHTML=`How many of the <em>${fmt(total)}?</em>`
  $('takeaway').textContent={
    emblem:'A half turn must leave the whole emblem unchanged. Each paired stroke flips one opposite pair. Adaptive spends one operation to unlock paired strokes.',
    poster:'Every upper mark made with B adds a lower mark to erase. A and C can place the upper marks directly.',
    all:'The two fixed brushes always have equal totals. Switch between briefs to see which specific choices each makes affordable.'
  }[scope]
}
setup()
