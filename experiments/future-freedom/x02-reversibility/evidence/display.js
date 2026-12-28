/* global UndoStudy */
(() => {
  const $=id=>document.getElementById(id)
  const methods={manual:'Manual inverse',checkpoints:'Checkpoints',history:'Limited undo'}
  for(let i=1;i<=8;i++) $('depth').add(new Option(i,i))
  $('writer').add(new Option('Never',0))
  for(let i=1;i<=8;i++) $('writer').add(new Option('After edit '+i,i))
  let mode='checkpoints', study

  function showRoute() {
    const {n,writer,scoped}=study.q
    const r=Number($('target').value)
    const method=study.solutions[mode], plan=method.plans[r]
    const budget=Number($('budget').value)
    $('dest').textContent=r
    $('method').textContent=methods[mode]+' · '+plan.total+' calls'
    document.querySelectorAll('#matrix button').forEach(button=>{
      button.setAttribute('aria-pressed',Number(button.dataset.t)===r&&mode===button.dataset.mode)
    })
    $('rail').replaceChildren()
    $('branch').replaceChildren()
    const from=plan.source
    for(let i=0; i<=n; i++) {
      const first=document.createElement('span'), second=document.createElement('span')
      first.textContent=i
      first.className='dot'+(i===n?' now':'')
      if(mode==='checkpoints') {
        const s=study.saved.find(s=>s.i===i)
        if(s)first.classList.add(s.safe?'saved':'stale')
      }
      if(mode==='history'&&i>=n-study.q.depth&&i<n)first.classList.add('saved')
      if(i===writer && i>0)first.classList.add('writer')
      $('rail').append(first)
      if(i>=Math.min(r,from)&&i<=Math.max(r,from)) {
        second.className='dot'+(i===r?' now':' turn')
        second.textContent=i
      }
      $('branch').append(second)
    }
    const x=i=>100*(i+.5)/(n+1)
    const line='M'+x(n)+' 0 C'+x(n)+' 17 '+x(from)+' 10 '+x(from)+' 28'
    $('curve').innerHTML='<path d="'+line+'"/>'
    let s = mode==='manual'?'Reverse each edit, one by one.':
      mode==='history'?'Green rings mark retained history. A jump can reach any of these revisions.':
      'Green rings mark usable saves. '+ (study.saved.some(s=>!s.safe)?'Crossed saves would erase the new note.':'')
    if(writer)s+=writer>n?' The other writer has yet to act.':' The red mark shows when the note arrived.'
    $('saves').textContent=s
    const work=plan.steps.length-1
    const delta=budget-plan.total
    const first=mode==='history'?'enrollment':mode==='checkpoints'?'saving':'setup'
    $('receipt').textContent=n+(n===1?' edit + ':' edits + ')+(method.spent-n)+' for '+first+' + '+work+' for recovery + 1 verification = '+plan.total+' calls · '+
      (delta<0?-delta+' over budget':delta+' left')
    $('trace').replaceChildren()
    const initial={action:'At interruption',state:UndoStudy.state(n),note:study.note}
    for(const e of [initial,...plan.steps]) {
      const box=document.createElement('div')
      box.innerHTML='<span class="small">'+e.action+'</span><code>'+e.state+'</code><span class="small">'+(e.note?'New note':'Original note')+'</span>'
      $('trace').append(box)
    }
  }
  function refresh() {
    const q={scoped:$('scoped').checked}
    for(const id of ['n','every','price','depth','writer']) q[id]=Number($(id).value)
    study=UndoStudy.study(q)
    const {n}=q, budget=Number($('budget').value)
    $('target').max=n
    $('count').textContent=n+(n===1?' edit':' edits')
    $('amount').textContent=budget
    $('timeline').style.setProperty('--cols',n+1)
    const matrix=$('matrix')
    matrix.style.setProperty('--cols',n+1)
    matrix.innerHTML='<div class="hdr small">Revision</div>'+
      Array.from({length:n+1},(_,i)=>'<span class="small">'+i+'</span>').join('')+'<span class="small">Fit</span>'
    const max={}
    for(const key of UndoStudy.modes) {
      const {plans}=study.solutions[key]
      const label=document.createElement('div')
      label.textContent=methods[key]
      label.className='hdr'
      matrix.append(label)
      for(const plan of plans) {
        const btn=document.createElement('button')
        btn.dataset.t=plan.target
        btn.dataset.mode=key
        btn.setAttribute('aria-label',methods[key]+', revision '+plan.target+', '+plan.total+' calls, '+(plan.total>budget?'over budget':'fits'))
        btn.className=plan.total<=budget?'fit':'excess'
        btn.textContent=plan.total
        btn.onclick=()=>{mode=key;$('target').value=plan.target;showRoute()}
        matrix.append(btn)
      }
      const count=document.createElement('strong')
      count.textContent=plans.filter(p=>p.total<=budget).length+'/'+(n+1)
      matrix.append(count)
      max[key]=Math.max(...plans.map(p=>p.total))
    }
    const best=Math.min(...Object.values(max))
    const winners=Object.keys(max).filter(k=>max[k]===best).map(k=>methods[k]).join(' and ')
    $('finding').textContent='To cover every possible request, the minimum is '+best+' calls ('+winners+'). Manual inverse needs '+max.manual+
      ', checkpoints '+max.checkpoints+' and limited undo '+max.history+'. '+(best<=budget?'At least one method covers the entire history.':'The budget falls short by '+(best-budget)+'.')
    showRoute()
  }
  function reset() {
    for(const [key,v] of Object.entries(UndoStudy.defaults)) {
      if(key==='scoped')$(key).checked=v
      else $(key).value=v
    }
    $('budget').value=14
    $('target').value=0
    mode='checkpoints'
    refresh()
  }
  for(const id of ['n','every','price','depth','writer','scoped','budget'])
    $(id).addEventListener($(id).type==='range'?'input':'change',refresh)
  $('target').oninput=showRoute
  $('reset').onclick=reset
  reset()
})()
