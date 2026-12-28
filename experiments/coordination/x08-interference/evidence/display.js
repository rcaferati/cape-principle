(() => {
  'use strict'
  const {run,study,modes,orderings}=InkStudy
  const $=id=>document.getElementById(id)
  const titles={draft:'Draft',lock:'Lock',cas:'Conditional',patch:'Patch'}
  const rule={
    lock:'The first editor reserves the whole page until publication. The other editor spends each blocked turn waiting.',
    draft:'Each editor publishes a complete private copy. If both opened the old page, the last upload can erase the earlier change.',
    cas:'Publish only if the version still matches. A rejection means the editor must reapply the change to the new version and retry.',
    patch:'As a control, the server accepts just the edited fields. It applies them to the latest version in one turn.'
  }
  const label={publish:'Post',lock:'Lock',open:'Open',idle:'Idle',work:'Work',wait:'Wait',rebase:'Redo',stale:'Fail'}
  let panel,mode='lock',code='AABAABBBAABB'
  const fields={A:'Title',B:'Caption'}
  const buttons=[...$('method').querySelectorAll('button')]
  const cells=[]
  for(let half=0;half<2;half++){
    const block=document.createElement('div')
    block.className='block'
    block.innerHTML='<div class="key" aria-hidden="true"><span>Turn</span><i>A</i><b>B</b><em>Rev.</em></div>'
    for(let ix=0;ix<6;ix++){
      const cell=document.createElement('button'),n=6*half+ix+1
      block.append(cell)
      cells.push(cell)
      cell.onclick=()=>{$('cut').value=n;paint()}
    }
    $('track').append(block)
  }
  function updateTrack(trace,d){
    trace.forEach(({time,who,op,rev,owner},i)=>{
      const c=cells[i]
      const cls=op==='idle'?'':op==='wait'?'waiting':op==='stale'?'error':op==='publish'?'active pub':'active'
      const event='Turn '+time+' · '+who+' '+op+' · revision '+rev+(owner?' · lock held by '+owner:'')
      c.title=event
      c.setAttribute('aria-label',event+' · set deadline')
      c.className='turn'+(time>d?' future':'')
      c.setAttribute('aria-current',String(time===d))
      const action=' class="'+cls+'">'+label[op]
      c.innerHTML='<span>'+time+'</span><i'+(who==='A'?action:'>')+'</i><b'+(who==='B'?action:'>')+'</b><em class="'+(op==='publish'?'changed':'')+'">'+rev+'</em>'
    })
  }
  function report(t){
    const {doc,time,rev,erased,lost,joint,keptA,keptB,owner,recovery}=t
    $('document').className=doc[2]==='r'?'red':doc[2]==='g'?'green':''
    $('title').textContent=doc[0]==='T'?'Wild fennel':'Untitled'
    $('caption').textContent=doc[1]==='C'?'Plate IV · Seed heads':'Awaiting caption'
    $('version').textContent='V.'+rev+' / '+({r:'Red',g:'Green','-':'Ink'})[doc[2]]
    $('at').textContent='Public page after turn '+time
    $('outcome').textContent=joint?'Both edits survive.':keptA?'Only A’s edit survives.':keptB?'Only B’s edit survives.':'Neither edit has landed.'
    $('authors').innerHTML=['A','B'].map(w=>{
      const turn=t[w],kept=t['kept'+w],blocked=t['wait'+w]
      const request=fields[w]+(panel.q.edit==='disjoint'?'':panel.q.edit==='conflict'&&w==='B'?' + green':' + red')
      return '<div><h3>'+w+' · '+request+'</h3><p class="small">'+(turn?'Posted '+turn+' · '+(kept?'kept':'lost'):'Pending')+' · '+blocked+' blocked</p></div>'
    }).join('')
    const reasons=[]
    if(panel.q.edit==='conflict')reasons.push('A wants red and B wants green. No final color can satisfy both.')
    if(erased)reasons.push('The last upload replaced the earlier '+(doc[0]==='-'?'title':'caption')+' with an empty field.')
    if(owner)reasons.push(owner+' still holds the lock.')
    if(recovery)reasons.push(recovery+(recovery===1?' turn has':' turns have')+' gone to recovery.')
    if(joint)reasons.push('The title and caption are both present. The archive stamp is intact.')
    if(!reasons.length&&!lost)reasons.push('Move the deadline to see whether both edits reach publication.')
    $('effect').textContent=reasons.join(' ')
  }
  function scores(){
    const i=+$('cut').value-1
    const f=Math.round(100*Number($('bonus').value))
    $('points').textContent=(f/100).toFixed(2)
    const earned=[]
    $('breakdown').innerHTML=['lock','cas'].map(m=>{
      const [a,b,j]=panel.counts[m][i].slice(2,5)
      const sizes=[j,a-j,b-j,924-a-b+j]
      const bar=['b','i','em'].map((tag,k)=>'<'+tag+' style="width:'+100*sizes[k]/924+'%"></'+tag+'>').join('')
      earned.push(100*(a+b)+f*j)
      return '<section><span class="small">'+titles[m]+' · '+j+' both · '+sizes[1]+' A only · '+sizes[2]+' B only · '+sizes[3]+' neither</span><div aria-hidden="true">'+bar+'</div></section>'
    }).join('')
    const [l,c]=earned
    $('social').textContent='Lock earns '+l/100+' points. Conditional publication earns '+c/100+'. '+
      (l===c?'The procedures tie.':(l>c?'Locking':'Conditional publication')+' leads by '+Math.abs(l-c)/100+'.')
  }
  function totals(d){
    scores()
    const {counts,paired,q}=panel
    const [,l,c,both]=paired[d-1]
    $('one').disabled=l===0
    $('two').disabled=c===0
    $('tableNote').textContent='At turn '+d+', compare each editor’s surviving objectives with joint completion. The highlighted row follows the timeline above.'
    $('totals').innerHTML=modes.map(m=>{
      const s=counts[m],r=s[d-1]
      const bars=s.map((x,i)=>'<i class="'+(i===d-1?'now':i>=d?'ahead':'')+'" title="Turn '+(i+1)+' · '+x[4]+' joint" style="height:'+(x[4]/924*100)+'%"></i>').join('')
      return '<tr class="'+(mode===m?'current':'')+'"><th scope="row">'+titles[m]+'</th><td class="trend"><span class="mini">'+bars+'</span></td>'+
        r.slice(2,7).map(v=>'<td>'+v+'</td>').join('')+'</tr>'
    }).join('')
    if(q.edit==='conflict'){
      $('finding').textContent='All four methods score zero joint completions because the two color requests are incompatible. A missing title or caption is an additional, avoidable loss. Whole drafts erase a field in '+counts.draft[d-1][6]+' schedules by this deadline.'
      return
    }
    const reversal=paired.findIndex(x=>x[2]>x[1])
    const advantage=paired.findIndex(x=>x[1]>x[2])
    const crossing=advantage>=0&&reversal>=0?
      'Locking first leads at turn '+(advantage+1)+' and conditional publication first leads at turn '+(reversal+1)+'.':
      reversal>=0?'Conditional publication first leads at turn '+(reversal+1)+'. Locking never leads on this task.':
      advantage>=0?'Locking first leads at turn '+(advantage+1)+'. Conditional publication never leads on this task.':
      'They have equal joint counts at every deadline.'
    const L=counts.lock[d-1],C=counts.cas[d-1]
    const favored=[2,3].find(i=>L[i]>C[i]&&L[4]<C[4])
    const individual=C[2]>L[2]&&C[3]>L[3]&&C[4]<L[4]?
      'Switch from locking to conditional publication. Each writer succeeds more often, yet joint success falls from '+L[4]+' to '+C[4]+' schedules. ':
      favored?'Switching from conditional publication to a lock raises '+(favored===2?'A':'B')+'’s successful schedules from '+C[favored]+' to '+L[favored]+', while joint success falls from '+C[4]+' to '+L[4]+'. ':''
    $('finding').textContent=individual+'At this deadline, both procedures deliver both edits in '+both+' schedules. Locking alone does so in '+l+', conditional publication alone in '+c+'. '+(individual?'':crossing)
  }
  function paint(){
    const d=+$('cut').value
    $('shift').value=code.indexOf('B')
    $('shiftN').textContent=$('shift').value
    $('cutN').textContent=d+' / 12'
    $('order').value=orderings.indexOf(code)+1
    $('orderN').textContent=$('order').value+' / 924'
    $('rule').textContent=rule[mode]
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.method===mode)))
    const trace=run(panel.q,mode,code)
    updateTrack(trace,d)
    report(trace[d-1])
    totals(d)
  }
  function recalc(){
    panel=study({A:+$('a').value,B:+$('b').value,edit:$('edit').value,refresh:+$('retry').value})
    paint()
  }
  function assign(value){code=value;paint()}
  function example(winner) {
    const d=+$('cut').value-1
    const sample=orderings.find(order=>{
      const L=run(panel.q,'lock',order)[d].joint,C=run(panel.q,'cas',order)[d].joint
      return winner==='lock'?L&&!C:C&&!L
    })
    if(sample){mode=winner;assign(sample)}
  }
  function reset(){
    $('a').value=$('b').value=$('retry').value=1
    $('edit').value='disjoint'
    $('cut').value=8
    $('bonus').value=0
    mode='lock'
    code='AABAABBBAABB'
    recalc()
  }
  buttons.forEach(b=>b.onclick=()=>{mode=b.dataset.method;paint()})
  for(const id of ['a','b','retry','edit'])$(id).onchange=recalc
  $('cut').oninput=paint
  $('shift').oninput=()=>{
    const n=+$('shift').value
    let tail=code.replace('B','')
    for(let i=0;i<n;i++)tail=tail.replace('A','')
    assign('A'.repeat(n)+'B'+tail)
  }
  $('order').oninput=()=>assign(orderings[+$('order').value-1])
  $('aFirst').onclick=()=>assign('AAAAAABBBBBB')
  $('bFirst').onclick=()=>assign('BBBBBBAAAAAA')
  $('ab').onclick=()=>assign('ABABABABABAB')
  $('mirror').onclick=()=>assign(code.replace(/[AB]/g,c=>c==='A'?'B':'A'))
  $('one').onclick=()=>example('lock')
  $('two').onclick=()=>example('cas')
  $('trade').onclick=()=>{
    $('a').value=3
    $('b').value=2
    $('retry').value=1
    $('edit').value='disjoint'
    $('cut').value=12
    mode='lock'
    code='AAAABBBBAABB'
    recalc()
  }
  $('reset').onclick=reset
  function bothGain(amount){
    $('a').value=$('b').value=$('retry').value=1
    $('edit').value='disjoint'
    $('cut').value=7
    $('bonus').value=amount
    mode='cas'
    code='AABABBBAAABB'
    recalc()
  }
  $('joint').onclick=()=>bothGain(0)
  $('crossover').onclick=()=>bothGain(.55)
  $('bonus').oninput=scores
  reset()
})()
