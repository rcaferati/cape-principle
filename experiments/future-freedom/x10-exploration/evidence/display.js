(() => {
  'use strict'
  const el=id=>document.getElementById(id)
  const name=i=>'ABCDEFGH'[i]
  const calls=n=>n+(n===1?' call':' calls')
  const modes=[...document.querySelectorAll('[data-mode]')]
  let mode='canvas',focus=0
  const art='<svg viewBox="0 0 88 88" aria-hidden="true" fill="none" stroke="currentColor">'+
    Array.from({length:28},(_,i)=>'<ellipse cx="44" cy="25" rx="7" ry="22" transform="rotate('+i*360/28+' 44 44)"/>').join('')+
    '<circle cx="44" cy="44" r="10" fill="currentColor"/></svg>'
  function renderCovers(n) {
    el('covers').innerHTML=Array.from({length:n},(_,i)=>{
      const title='<span class="title '+(i&2?'large':'')+'">Helio<i>trope</i></span>'
      return '<button data-id="'+i+'" class="'+(i&4?'violet':'')+'"><span class="folio"><b>'+name(i)+'</b><span></span></span>'+
        '<span class="mini" aria-hidden="true">'+(i&1?art+title:title+art)+'</span><span class="state"></span></button>'
    }).join('')
    for(const btn of el('covers').children)btn.onclick=()=>{focus=+btn.dataset.id; draw()}
    el('size').innerHTML=Array.from({length:n},(_,i)=>'<option>'+(i+1)+'</option>').join('')
  }
  function draw(){
    const n=el('accent').checked?8:4
    if(el('covers').children.length!==n) {
      const keep=Math.min(n,+el('size').value||3)
      renderCovers(n)
      el('size').value=keep
      focus%=n
    }
    const setup=+el('setup').value,b=+el('budget').value
    const plans=Tours.compare(n,+el('edit').value,+el('save').value,setup)
    const p=plans[mode][+el('size').value-1], report=Tours.review(p,b)
    const {ready,left}=report
    el('price').textContent=setup
    el('total').textContent=b
    el('reserve').max=50-p.prefix
    el('reserve').disabled=left<0
    el('reserve').value=Math.max(0,left)
    el('left').textContent=left>=0?left:'—'
    for(const btn of modes){
      btn.setAttribute('aria-pressed',mode===btn.dataset.mode)
      btn.querySelector('b').textContent=Tours.affordable(plans[btn.dataset.mode],b)+' / '+n
    }
    el('note').textContent=left<0?'This tour needs '+calls(p.prefix)+' before selection. Add '+calls(-left)+' or try a smaller tour.':
      'Inspected '+p.k+(p.k===1?' cover':' covers')+' for '+calls(p.prefix)+'. '+ready.length+' can still be delivered. '+(b<p.total?
      'Add '+calls(p.total-b)+' to keep every choice open.':'Every choice fits.')+' Select a cover to see why.'
    for(const btn of el('covers').children){
      const i=+btn.dataset.id
      const step=p.steps.findIndex(st=>st.to===i)
      const seen=report.seen.includes(i)
      const r=p.deliveries.find(x=>x.to===i)
      const status= !seen?'new':left<0?'pending':ready.includes(i)?'ready':'lost'
      const text=!seen?'Unseen':left<0?'Tour unfinished':(status==='ready'?'Fits · ':'Short by ')+(status==='ready'?r.cost+2:r.cost+2-left)
      btn.dataset.status=status
      btn.setAttribute('aria-pressed',i===focus)
      btn.querySelector('.folio span').textContent=seen?(p.steps[step].save?'Saved · ':'Visit ')+(step+1):''
      btn.querySelector('.state').textContent=text
      btn.setAttribute('aria-label',[name(i),i&1?'art first':'title first',i&2?'large':'small',i&4?'violet':'rust',text].join(', '))
    }
    const r=p.deliveries.find(x=>x.to===focus)
    const path=r && left>=0
    const suffix=!r?'Outside this tour. Increase its size or select a visited cover.':left<0?
      'Finish the tour before choosing a cover.':(r.open===null?'Start on '+name(r.from):'Reopen '+name(r.open)+' (1)')+
      (r.edit?', edit for '+calls(r.edit):'')+', publish (1) and verify (1). '+(r.cost+2)+' needed, '+left+' left.'
    el('route').innerHTML='<em>Cover '+name(focus)+(path?(ready.includes(focus)?' fits.':' falls short.'):'')+'</em> '+suffix
    const sum=key=>p.steps.reduce((v,r)=>v+r[key],0)
    el('order').textContent='Start on A → '+p.steps.map(t=>(t.open===null?'':'reopen '+name(t.open)+' → ')+
      name(t.to)+(t.save?' (save)':'')+' ['+t.paid+']').join(' → ')+' · cumulative calls in brackets'
    el('ledger').textContent=p.setup+' setup + '+sum('cost')+' movement + '+sum('inspect')+' inspection + '+
      sum('compare')+' comparison + '+sum('save')+' saving = '+p.prefix+' before selection. Reserve '+p.reserve+
      ' for the costliest delivery. This tour needs '+calls(p.total)+' in total.'
    el('prices').innerHTML=plans.canvas.map((_,i)=>'<tr><th scope="row">'+(i+1)+'</th>'+
      Object.values(plans).map(row=>'<td class="'+(row[i].total<=b?'fits':'')+'">'+row[i].total+'</td>').join('')+'</tr>').join('')
  }
  for(const btn of modes)btn.onclick=()=>{mode=btn.dataset.mode;draw()}
  for(const id of ['edit','save','accent','budget','size','setup'])el(id).oninput=draw
  el('reserve').oninput=()=>{el('budget').value=50-Number(el('reserve').max)+Number(el('reserve').value);draw()}
  function example(opposite) {
    el('accent').checked=true
    if(el('covers').children.length!==8)renderCovers(8)
    el('budget').value=opposite?43:16
    el('size').value=opposite?8:3
    el('edit').value=3
    el('save').value=1
    el('setup').value=6
    mode=opposite?'drafts':'canvas'
    focus=opposite?1:0
    draw()
  }
  el('opposite').onclick=()=>example(true)
  el('reset').onclick=()=>example(false)
  example(false)
})()
