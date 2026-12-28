/* global Commitment */
(() => {
  const $=id=>document.getElementById(id)
  const labels={A:'Prepare A',B:'Prepare B',start:'Wait',P1:'Prepare both'}
  const names={early:'Early commitment',shared:'Shared preparation',hybrid:'Hybrid'}
  let openings={early:'A',shared:'P1'}, show=false, goal=1
  const price=n=>n+' slot'+(n===1?'':'s')
  function diagram(key,active,focus,prep,turn) {
    const shared=key==='shared'
    const line=(x,y,x1,y1,alive,chosen=false)=>'<path class="wire'+(alive?' alive':'')+(chosen?' chosen':'')+'" d="M'+x+' '+y+' C'+(x+64)+' '+y+' '+(x1-64)+' '+y1+' '+x1+' '+y1+'"/>'
    const origin='<circle cx="25" cy="95" r="7" fill="var(--ink)"/><text x="25" y="126">Start</text>'
    let links='',nodes=''
    const group=(y,txt,on)=>'<rect x="101" y="'+(y-19)+'" width="118" height="38" rx="19" fill="'+(on?'var(--wash)':'var(--paper)')+'" stroke="'+(on?'var(--red)':'var(--line)')+'"/><text x="160" y="'+(y+5)+'">'+txt+'</text>'
    if(shared){
      links+=line(25,95,160,95,active.count>0)
      nodes+=group(95,'Prep × '+prep,active.first==='P1')
    }
    for (const i of [0,1]){
      const y=i?149:41, g='AB'[i], selected=active.first===g
      const fits=active.fits[i], chosen=focus===i
      const switched=!shared && active.first!=='start' && !selected
      if(!shared){
        links+=line(25,95,160,y,selected || (active.first==='start' && fits))
        nodes+=group(y,labels[g],selected)
      }
      if(switched && turn!==null) {
        links+='<path class="wire'+(fits?' alive':'')+'" d="M160 41V149"/>'
        nodes+='<text x="206" y="99">+'+turn+' slot'+(turn===1?'':'s')+'</text>'
      }
      links+=line(160,shared?95:y,346,y,fits,chosen&&fits)
      // Two editorial compositions, distinguished by type and order.
      const ink=chosen?'var(--red)':fits?'var(--green)':'var(--muted)'
      nodes+='<g transform="translate(301 '+(y-34)+')" opacity="'+(fits||chosen?1:.53)+'">'+
        '<rect width="88" height="68" fill="var(--paper)" stroke="'+ink+'" stroke-width="'+(chosen?2.2:1)+'"/>'+
        '<path d="M7 8H81 M7 58H81" stroke="'+ink+'"/>'+
        '<circle cx="'+(i?62:26)+'" cy="33" r="16" fill="'+ink+'" opacity=".82"/>'+
        '<text class="letter" x="'+(i?24:64)+'" y="41">'+g+'</text></g>'
    }
    return '<svg viewBox="0 0 405 192" text-anchor="middle" aria-hidden="true">'+links+nodes+origin+'</svg>'
  }
  function update() {
    const budget=+$('slots').value, reveal=+$('when').value
    const prep=+$('prep').value, turn=+$('turn').value<0?null:+$('turn').value
    const {results}=Commitment.solve(budget,reveal,prep,turn)
    const known=!reveal||show
    $('brief').textContent=known?'Deliver design '+ 'AB'[goal]+' by slot '+budget+'.':'The brief is sealed.'
    $('slotsLabel').textContent=price(budget)
    $('reveal').textContent=known?'Try the other brief':'Reveal the brief'
    const board=$('diagram')
    board.replaceChildren()
    for(const key of ['early','shared']) {
      const view=results[key]
      const pick=reveal?openings[key]:view.choices[goal]
      const active=view.moves.find(m=>m.first===pick)
      const column=document.createElement('section')
      column.className='view'
      const label=reveal?active.count+' of 2 open':(active.fits[goal]?'Fits the brief':'Out of time')
      column.innerHTML='<div class="row"><h3>'+names[key]+'</h3><span class="count">'+label+'</span></div>'+
        diagram(key,active,known?goal:null,prep,turn)+'<div class="pick"></div><div class="trace"></div>'
      const controls=column.querySelector('.pick')
      if (reveal) for(const m of view.moves) {
        const button=document.createElement('button')
        button.textContent=labels[m.first]
        button.setAttribute('aria-pressed',pick===m.first)
        button.onclick=()=>{
          openings[key]=m.first
          show=false
          update()
          board.querySelectorAll('.view')[key==='early'?0:1].querySelector('[aria-pressed=true]').focus({preventScroll:true})
        }
        controls.append(button)
      }
      else controls.innerHTML='<span class="small">Brief known · '+labels[pick]+' first</span>'
      const text=column.querySelector('.trace')
      for(const [j,path] of active.paths.entries()){
        let steps=path?.steps.map(s=>s.action.replace('Shared prep ','P')).join(' → ')
        if(path?.steps.length>4) steps=(pick==='start'?'Wait → ':'')+'Shared prep × '+prep+' → Finish '+'AB'[j]
        const cost=path?price(path.cost):'Locked'
        text.innerHTML+='<p class="'+(active.fits[j]?'hit':'miss')+'"><span>'+'AB'[j]+' · '+(path?steps:'No route')+'</span><span>'+cost+'</span></p>'
      }
      board.append(column)
    }
    const a=results.early,b=results.shared
    const best=a.count===b.count?'The best strategies tie.':a.count>b.count?'Early commitment keeps more briefs affordable.':'Shared preparation keeps more briefs affordable.'
    const reason=!reveal?'The planner can match its opening to the request.':
      budget===1?'Every design needs at least two slots.':
      budget>=3?'Waiting now leaves at least two slots for a tailored design.':
      turn===0?'A free switch makes an early choice reversible.':
      prep>1?'The shared route needs '+price(prep+1)+', including the final step.':
      'When only one slot remains, a binding choice can strand the other design.'
    $('message').textContent=best+' '+reason
    const table=$('sweep')
    table.replaceChildren()
    const budgets=Array.from({length:6},(_,i)=>Commitment.solve(i+1,reveal,prep,turn))
    const label=t=>{const node=document.createElement('span');node.textContent=t;table.append(node)}
    label('Slots')
    for (const s of budgets) {
      const btn=document.createElement('button')
      btn.textContent=s.budget
      btn.setAttribute('aria-label','Deadline of '+price(s.budget))
      btn.setAttribute('aria-pressed',s.budget===budget)
      btn.onclick=()=>{$('slots').value=s.budget;update();$('sweep').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
      table.append(btn)
    }
    for (const m of Commitment.modes){
      label(names[m].split(' ')[0])
      for (const s of budgets) {
        const c=s.results[m].count
        const tile=document.createElement('span')
        tile.className='tile c'+c+(s.budget===budget?' now':'')
        tile.textContent=c
        tile.setAttribute('aria-label',names[m]+', '+price(s.budget)+', '+c+' of 2 briefs')
        table.append(tile)
      }
    }
    $('caption').textContent=reveal?'Best first moves at this deadline · '+['early','shared'].map(m=>names[m].split(' ')[0]+' — '+results[m].choices.map(k=>labels[k]).join(' or ')).join(' · '):'With the brief known first, each request gets its own best opening.'
  }
  $('reveal').onclick=()=>{if(show||!+$('when').value)goal=1-goal;show=true;update()}
  $('reset').onclick=()=>{
    openings={early:'A',shared:'P1'}
    show=false
    goal=1
    for(const [key,val] of Object.entries({slots:2,when:1,prep:1,turn:-1})) $(key).value=val
    update()
  }
  for (const id of ['slots','when','prep','turn']) $(id).oninput=()=>{if(id==='when') show=false;update()}
  update()
})()
