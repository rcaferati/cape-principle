/* global ChoiceLab */
(() => {
  const $ = id => document.getElementById(id)
  const {modes,targets,letters,orders,catalogs,tally,trial} = ChoiceLab
  const titles={lookup:'Known commands',index:'Indexed search',scan:'Menu scan',mandatory:'Required review'}
  const notes={
    lookup:'The planner knows every command. Reading the menu costs nothing.',
    index:'The index hides commands with unwanted tags and puts larger matches first. A repeated tag can still crowd out a useful command.',
    scan:'The planner can use only the first entries it reads. A shortcut can push a required command out of sight.',
    mandatory:'The planner must read every entry before acting. A catalog longer than the allowance blocks all seven briefs.'
  }
  const count = (n,what) => n + ' ' + what + (n===1?'':'s')
  const decimal = n=>String(Number(n.toFixed(2)))
  const baseMenu=menu=>menu.filter(id=>catalogs.base.includes(id))
  const pairBars = (a,b) => '<span class="twobars" aria-hidden="true"><i style="width:'+100*a+'%"></i><i style="width:'+100*b+'%"></i></span>'
  let mode='scan', kind='shortcut', read=3, calls=2, goal=5
  let rank = orders.shortcut.findIndex(list=>list.join('/')==='AB/B/C/A')
  let all, base, loss, win

  const summaries = new Map()
  function stats(name,policy){
    const key=[name,policy,read,calls].join('/')
    if(!summaries.has(key)){
      const row=tally(name,policy,read,calls)
      const n=orders[name].length
      summaries.set(key,{n,...row, mean:row.successes.reduce((a,b)=>a+b)/n})
    }
    return summaries.get(key)
  }
  for(const name of modes){
    const button=document.createElement('button')
    button.id='policy-'+name
    button.onclick=()=>{mode=name; paint()}
    $('policies').append(button)
  }
  for(const target of targets) {
    const button=document.createElement('button')
    button.id='brief-'+target
    button.onclick=()=>{goal=target; paintWitness()}
    $('briefs').append(button)
  }

  function chosenPath(menu, label) {
    const t=trial(menu,goal,mode,read,calls)
    const step = t.path ? '∅' + t.path.map(a=>' → '+letters(a.after)).join('') : ''
    const cost = count(t.inspected,'read')
    const stateText={
      success: cost+' · '+count(t.path?.length,'call')+' · '+step,
      blocked:cost+' · Full review needs '+count(menu.length,'read')+'.',
      over:cost+' · Plan needs '+count(t.path?.length,'call')+' · '+step,
      undiscovered:cost+' · No exact plan in these entries.'
    }
    const entries=t.listing.map((id,i)=>{
      const seen=i<t.visible.length
      const used=t.status==='success' && t.path.some(a=>a.id===id)
      const hint=used?'used':seen?'available':'beyond limit'
      return '<span class="entry '+(used?'used':seen?'seen':'hidden-entry')+'">'+id+
        '<span>'+hint+'</span></span>'
    }).join('')
    return '<div class="case"><div class="row"><h3>'+label+'</h3><span class="label '+
      (t.status==='success'?'complete':'')+'">'+(t.status==='success'?'Fits':'Misses')+
      '</span></div><div class="entries">'+entries+'</div><p>'+stateText[t.status]+'</p></div>'
  }

  function paintWitness(){
    const menu=orders[kind][rank]
    for(const target of targets) $('brief-'+target).setAttribute('aria-pressed',target===goal)
    $('witness').textContent='Trace the brief '+letters(goal)
    $('rank').textContent='Menu '+(rank+1)+' of '+all.n
    $('ordering').textContent='Menu order · '+menu.join(' / ')
    $('last').disabled=menu.slice(0,3).every(id=>catalogs.base.includes(id))
    $('paths').innerHTML=chosenPath(baseMenu(menu),'Original')+chosenPath(menu,kind==='base'?'Control':'Expanded')
    const known=trial(menu,goal,'lookup',read,calls)
    $('reference').textContent='Best plan with the full catalog · '+
      known.path.map(a=>a.id).join(' then ')+' · '+count(known.path.length,'call')+
      '. The original menu keeps the same relative order after removing additions.'
  }

  function counterexample(direction) {
    const menus=orders[kind]
    for (const t of [goal,...targets.filter(x=>x!==goal)]) {
      for (const [i,menu] of menus.entries()) {
        const ok=m=>Number(trial(m,t,mode,read,calls).status==='success')
        if(ok(menu)-ok(baseMenu(menu))===direction) return {i,t}
      }
    }
  }

  function paint(){
    $('read-count').textContent=read
    $('call-count').textContent=calls
    $('comparison-label').textContent=kind==='base'?'Control':'Expanded'
    for(const name of modes){
      const a=stats('base',name).mean, b=stats(kind,name).mean
      const button=$('policy-'+name)
      button.setAttribute('aria-pressed',name===mode)
      button.setAttribute('aria-label',titles[name]+', original '+decimal(a)+', selected '+decimal(b))
      button.innerHTML='<span>'+titles[name]+'</span>'+pairBars(a/7,b/7)+
        '<span class="values">'+decimal(a)+' → '+decimal(b)+'</span>'
    }
    all=stats(kind,mode)
    base=stats('base',mode)
    $('goal-title').textContent=titles[mode]
    $('read-detail').textContent='Select a brief · menus that succeed out of '+all.n
    targets.forEach((t,i)=>{
      const button=$('brief-'+t)
      const n=all.successes[i]
      button.innerHTML='<span>'+letters(t)+'</span><span class="fraction"><i style="height:'+100*n/all.n+'%"></i></span><span>'+n+'</span>'
      button.setAttribute('aria-label',letters(t)+', '+n+' of '+all.n+' menus')
    })
    const low=all.histogram.findIndex(x=>x>0), high=all.histogram.findLastIndex(x=>x>0)
    const guaranteed=targets.filter((t,i)=>all.successes[i]===all.n).map(letters)
    $('guarantee').textContent='Coverage by menu · '+(low===high?low:low+'–'+high)+' of 7. Always reachable · '+(guaranteed.join(', ')||'none')+'.'
    const gap=all.mean-base.mean
    const difference=gap===0?'The average is unchanged.':
      'The average '+(gap>0?'rises':'falls')+' from '+decimal(base.mean)+' to '+decimal(all.mean)+' of 7 briefs.'
    $('finding').textContent=difference+' '+notes[mode]
    win=counterexample(1)
    loss=counterexample(-1)
    $('win').disabled=!win
    $('loss').disabled=!loss
    paintWitness()
  }
  $('previous').onclick=()=>{ rank=(rank+all.n-1)%all.n; paintWitness() }
  $('next').onclick=()=>{ rank=(rank+1)%all.n; paintWitness() }
  $('last').onclick=()=>{
    const menu=orders[kind][rank]
    const sorted=[...baseMenu(menu),...menu.filter(id=>!catalogs.base.includes(id))]
    rank=orders[kind].findIndex(list=>list.join('/')===sorted.join('/'))
    paintWitness()
  }
  $('win').onclick=()=>{goal=win.t;rank=win.i;paintWitness()}
  $('loss').onclick=()=>{goal=loss.t;rank=loss.i;paintWitness()}
  $('kind').onchange=e=>{kind=e.target.value; rank=0; paint()}
  $('reads').oninput=e=>{read=Number(e.target.value); paint()}
  $('calls').oninput=e=>{calls=Number(e.target.value); paint()}
  $('kind').value=kind
  $('reads').value=read
  $('calls').value=calls
  paint()
})()
