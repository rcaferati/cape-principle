const descriptions=['Both delivered','Only the alternative','Only interleaved','Neither delivered']
function board(f,pairs){
  const s=tally(pairs)
  let previous=0
  const items=selectJobs(f).map(j=>{
    let includes=0
    const row=pairs.filter(x=>x.j===j).map(x=>{
      const k=category(x)
      if(state.filter!=='all'&&state.filter!==keys[k])return '<span class="blank"></span>'
      includes++
      const tip=label(x)+' · '+keys[k]+' · '+descriptions[k]
      return '<a aria-label="'+tip+'" title="'+tip+'" href="'+jump(x)+'" class="tile '+keys[k]+'">'+glyph[k]+'</a>'
    }).join('')
    if(!includes)return ''
    const heading=j.targets.length!==previous?'<div class="segment label">'+briefLabel(j.targets.length)+' · '+(j.targets.length===1?'One object':'Three objects')+'</div>':''
    previous=j.targets.length
    return heading+'<div class="tiles"><b>'+j.id+'</b>'+row+'</div>'
  })
  const ticks=Array.from({length:12},(_,i)=>'<span>'+(i+1)+'</span>').join('')
  return '<section><div class="flex"><h3>'+title(f)+'</h3><span class="num">'+delta(s.net,s.n)+'</span></div><p>'+s.hits[0]+' → '+s.hits[state.alt]+' verified out of '+s.n+'</p>'+
    '<div class="tiles ticks"><b>Job</b>'+ticks+'</div>'+(items.join('')||'<p>No matching pairs.</p>')+'</section>'
}
function redraw(){
 filters()
 const pairs=pairsFor(),s=tally(pairs)
 $('lens').textContent=policies[state.p]+' · '+state.b+' units · '+s.n+' pairs · '+s.n/12+' jobs'
 $('score').textContent='Interleaved '+s.hits[0]+'  →  '+names[state.alt]+' '+s.hits[state.alt]
 $('net').innerHTML='<strong>'+delta(s.net,s.n)+'</strong><p>'+(s.net===0?'Equal totals':Math.abs(s.net)+(s.net>0?' more':' fewer')+' verified deliveries')+'</p>'
 const selected=keys.indexOf(state.filter)
 const details=[descriptions[0],'Only '+names[state.alt].toLowerCase(),descriptions[2],descriptions[3]]
 $('summary').innerHTML=keys.map((key,k)=>'<button data-key="'+key+'" aria-pressed="'+(selected===k)+'"><span class="token '+key+'">'+glyph[k]+'</span><span>'+title(key)+'<small>'+details[k]+'</small></span><strong>'+s.outcomes[k]+'</strong></button>').join('')
 $('hint').textContent=(selected<0?'Every pair':s.outcomes[selected]+' '+state.filter+' pairs')+' shown. Columns are rounds. Select a tile to replay it. Rates use all pairs in scope.'
 $('showAll').disabled=selected<0
 $('matrix').innerHTML=families.filter(f=>state.family==='all'||state.family===f).map(f=>board(f,pairs.filter(x=>x.j.family===f))).join('')
 $('matrix').classList.toggle('single',state.family!=='all')
 $('account').innerHTML=footnote(s)
 shuffleNote()
 sync()
}
$('summary').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const key=b.dataset.key
 state.filter=state.filter===key?'all':key
 redraw()
 document.querySelector('[data-key="'+key+'"]').focus({preventScroll:true})
}
$('showAll').onclick=()=>{state.filter='all';redraw()}
$('local').onclick=()=>{preset(0,8,1);$('score').scrollIntoView({block:'center'})}
