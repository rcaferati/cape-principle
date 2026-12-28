(()=>{
  const $=id=>document.getElementById(id),m=Forecast,rows=m.sweep(),summary=m.summarize(rows)
  let t=m.lure.slice(),masked=false
  const label=w=>w?'High':'Low'
  const colors=['#146659','#dfd3c6','#ad351d']
  const tableNumber=()=>1+(t[2]*5+t[3])*25+t[0]*5+t[1]
  const tableAt=i=>[Math.floor(i%25/5),i%5,Math.floor(i/125),Math.floor(i/25)%5]
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
  function lights(n){
    const rays=repeat(12,i=>'<path d="M0 -17V-21" transform="rotate('+i*30+')"/>')
    return '<svg viewBox="0 0 180 78" fill="none" stroke-width="1.2" aria-hidden="true">'+repeat(4,i=>{
      const on=i<n, ink=on?'var(--red)':'#958474'
      return '<g transform="translate('+(23+i*45)+' 29)" stroke="'+ink+'">'+(on?rays:'')+
        '<path d="M-6 18 Q-6 13 -10 9 A14 14 0 1 1 10 9 Q6 13 6 18Z" fill="'+(on?'#ffc574':'var(--paper)')+'"/>'+
        '<path d="M-6 21H6M-6 24H6M-4 27H4M-2 18L-6 -2L-2 2L0 -2L2 2L6 -2L2 18"/>'+
        '<path d="M-10 0Q-10 -8 -3 -10" stroke-width="2" stroke="white"/></g>'
    })+'</svg>'
  }
  $('table').innerHTML=repeat(4,i=>'<tr><th scope="row">'+(i<2?'A':'B')+'</th><td>'+label(i%2)+'</td><td>'+[2,2,0,3][i]+'</td>'+
    '<td><select aria-label="Finish '+(i<2?'A':'B')+' '+label(i%2)+'">'+repeat(5,j=>'<option>'+j+'</option>')+'</select></td></tr>')
  const inputs=[...$('table').querySelectorAll('select')]
  function draw(){
    const d=+$('depth').value,w=+$('world').value,p=+$('priority').value
    $('lure').setAttribute('aria-pressed',t.join('')==='4433')
    $('aligned').setAttribute('aria-pressed',t.join('')==='4334')
    $('mask').setAttribute('aria-pressed',masked)
    inputs.forEach((el,i)=>{el.value=t[i];el.closest('tr').classList.toggle('current',i%2===w)})
    const totals=[]
    $('choices').innerHTML=[masked?'ignore':'early','late'].map((arm,i)=>{
      const r=m.run(t,d,arm,w,p), a=r.states[1].lit, b=r.states[2].lit
      const format=n=>d===1?n+' lit':(n*100)+'%'
      const scores=r.pre.candidates.map(x=>x.name+' · '+format(x.utility)).join(' &nbsp; / &nbsp; ')
      const wins=[0,1].reduce((sum,j)=>sum+m.run(t,d,arm,j,p).success,0)
      totals.push(wins)
      return '<section><div class="row"><div class="label">'+(i?'Sealed until move 1':masked?'Preview ignored':'Preview · '+label(w))+'</div><span class="small">'+wins+' of 2 worlds won</span></div>'+
        '<h3>Take route <strong>'+r.pre.choice+'</strong></h3><p class="small">'+(d===1?'Expected now':'Chance of four')+' &nbsp; '+scores+'</p>'+
        '<div class="steps"><div><span class="small">Move 1</span>'+lights(a)+'<b>'+a+' lit</b></div><span>→</span><div><span class="small">Finish</span>'+lights(b)+'<b class="'+(b===4?'win':'loss')+'">'+b+' lit · '+(b===4?'win':'miss')+'</b></div></div></section>'
    }).join('')
    const diff=50*(totals[1]-totals[0])
    $('outcome').textContent=masked?'Ignoring the preview reproduces the sealed decision in each world.':
      diff===0?'Across both worlds the two policies tie. '+(d===2?'The planner considers the finish.':'A different route can still give the same result.'):
      (diff>0?'Sealing the forecast':'Previewing the forecast')+' raises success by '+Math.abs(diff)+' percentage points across the two worlds. '+
      (d===1?'The planner optimizes the first move. Only the finish counts.':'Knowing the world lets the agent choose the right finish.')
    const row=rows[parseInt(t.join(''),5)]
    $('optimum').textContent='Best possible across both worlds · '+row.oracle[0]*50+'% with the preview and '+row.oracle[1]*50+'% when sealed. '+(row.oracle[0]===2?'The informed planner can guarantee a win.':'At least one world cannot be won.')
    const signs=summary[d-1].signs
    $('census').textContent='Using the selected planning depth, compare a preview that is used with one that is sealed. Each square averages both worlds and both tie orders.'
    $('legend').innerHTML=signs.map((n,i)=>'<span><i style="background:'+colors[i]+'"></i>'+n+' '+['preview wins','tie','sealed wins'][i]+'</span>').join('')
    $('ordinal').value=tableNumber()
    $('grid').innerHTML=repeat(625,i=>{
      const q=tableAt(i),x=rows[parseInt(q.join(''),5)].depths[d-1].pair
      const sign=1+Math.sign(x[1]-x[2])
      return '<rect x="'+(i%25*10+.4)+'" y="'+(Math.floor(i/25)*10+.4)+'" width="9.2" height="9.2" fill="'+colors[sign]+'"><title>Table '+(i+1)+' · A '+q.slice(0,2).join('/')+' · B '+q.slice(2).join('/')+'</title></rect>'
    })+'<rect x="'+((tableNumber()-1)%25*10+1)+'" y="'+(Math.floor((tableNumber()-1)/25)*10+1)+'" width="8" height="8" fill="none" stroke="var(--ink)" stroke-width="2"/>'
  }
  $('grid').onclick=e=>{
    const rect=$('grid').getBoundingClientRect()
    const pos=(d,size)=>Math.max(0,Math.min(24,Math.floor(d/size*25)))
    t=tableAt(25*pos(e.clientY-rect.top,rect.height)+pos(e.clientX-rect.left,rect.width))
    draw()
  }
  $('ordinal').onchange=()=>{t=tableAt(Math.floor(Math.max(1,Math.min(625,+$('ordinal').value)))-1);draw()}
  inputs.forEach((el,i)=>el.onchange=()=>{t[i]=+el.value;draw()})
  for(const id of ['depth','world','priority'])$(id).onchange=draw
  $('mask').onclick=()=>{masked=!masked;draw()}
  function example(values){
    t=values.slice();masked=false;$('world').value=1;$('depth').value=1;$('priority').value=0;draw()
  }
  $('reset').onclick=$('lure').onclick=()=>example(m.lure)
  $('aligned').onclick=()=>example(m.aligned)
  draw()
})()
