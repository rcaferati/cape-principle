const palette=['#1d343b','#ad4228','#356d6b','#6b6452']
const dash=['','9 4','2 4','5 5']
const values=s=>[...s.hits,s.feasible]
function chart(arr){
 const w=Math.max(280,$('plot').clientWidth),h=w<500?270:342
 const left=41,top=17,right=w-15,bottom=h-30
 const X=b=>left+(right-left)*b/40,Y=n=>bottom-(bottom-top)*n/arr[0].n
 let g='<svg role="img" aria-label="Verified share by planning allowance. Exact counts follow below." viewBox="0 0 '+w+' '+h+'">'
 for(let i=0;i<=4;i++){
  const y=Y(i*arr[0].n/4)
  g+='<path d="M'+left+' '+y+'H'+right+'" stroke="#cecdc3"/><text x="'+(left-6)+'" y="'+(y+4)+'" text-anchor="end">'+i*25+'%</text>'
 }
 for(let i=0;i<=40;i+=w>480?5:10)g+='<text x="'+X(i)+'" y="'+(bottom+20)+'" text-anchor="middle">'+i+'</text>'
 for(const k of [3,0,1,2]){
  const path=arr.map((s,b)=>(b?'H':'M')+X(b)+(b?'V':' ')+Y(values(s)[k])).join('')
  g+='<path d="'+path+'" fill="none" stroke="'+palette[k]+'" stroke-width="'+(k===3?1.4:2.6)+'" stroke-dasharray="'+dash[k]+'"/>'
 }
 const x=X(state.b)
 g+='<path d="M'+x+' '+top+'V'+bottom+'" stroke="#504f42"/><text text-anchor="middle" x="'+x+'" y="11">'+state.b+'</text>'
 values(arr[state.b]).forEach((v,k)=>{
  g+='<circle cx="'+x+'" cy="'+Y(v)+'" r="'+(6-k)+'" stroke="'+palette[k]+'" fill="#f8f5ec" stroke-width="2"/>'
 })
 $('plot').innerHTML=g+'</svg>'
 $('plot').onclick=e=>{
   const rect=$('plot').getBoundingClientRect()
   budget(Math.round(40*((e.clientX-rect.left)*w/rect.width-left)/(right-left)))
 }
}
function budget(b){
 changeBudget(Math.max(0,Math.min(40,b)))
}
function redraw(){
 filters()
 const pairs=pairsFor(),arr=Array.from({length:41},(_,i)=>tally(pairs,i)),s=arr[state.b]
 const alt=names[state.alt]
 $('caseCount').textContent=policies[state.p]+' · '+s.n+' pairs · '+state.b+' planning units · 4 execution units'
 const [leader,other]=s.net>0?[alt,names[0]]:[names[0],alt]
 $('change').textContent=s.net===0?names[0]+' and '+alt+' tie':leader+' delivers '+Math.abs(s.net)+' more than '+other
 $('less').disabled=state.b===0
 $('more').disabled=state.b===40
 chart(arr)
 $('figures').innerHTML=values(s).map((n,i)=>'<div class="figure"><span><i style="border-color:'+palette[i]+';border-top-style:'+['solid','dashed','dotted','dashed'][i]+'"></i>'+([...names,'Feasible'][i])+'</span><strong>'+pct(n,s.n)+'</strong><small>'+n+' / '+s.n+'</small></div>').join('')
 $('capText').textContent='Feasible means a legal plan fits the execution price. Finding it can take more work.'
 $('drill').href=link('ledger',{filter:'all'})
 const nonzero=arr.map((s,i)=>({v:Math.sign(s.net),i})).filter(o=>o.v)
 const crossings=nonzero.filter((o,i)=>i&&o.v!==nonzero[i-1].v).map(o=>o.i)
 const reverse=crossings.find(i=>i>state.b)??crossings[0]
 const ceiling=arr.findIndex(s=>s.hits.every(h=>h===s.feasible))
 $('turn').textContent=!nonzero.length?'The two layouts tie at every allowance':!crossings.length?'The lead never reverses':'The lead changes at '+crossings.join(', ')+' units'
 $('converge').textContent='All three layouts reach the execution ceiling at '+ceiling+' units. The lead compares '+alt.toLowerCase()+' with interleaved, skipping ties.'
 $('reverse').disabled=reverse===undefined
 $('reverse').onclick=()=>budget(reverse)
 $('ceiling').onclick=()=>budget(ceiling)
 $('examples').innerHTML=keys.map((k,i)=>{
   const x=pairs.find(x=>category(x)===i)
   return '<div class="flex"><span><span class="token '+k+'">'+glyph[i]+'</span> '+title(k)+' · '+s.outcomes[i]+'</span>'+(x?'<a href="'+jump(x)+'">'+label(x)+' ↗</a>':'<span>None</span>')+'</div>'
 }).join('')
 $('account').innerHTML=footnote(s)
 shuffleNote()
 $('counts').innerHTML='<table><caption>Verified presentations out of '+s.n+'</caption><thead><tr><th>Units</th><th>Interleaved</th><th>Grouped</th><th>Shuffled</th><th>Feasible</th></tr></thead><tbody>'+arr.map((row,i)=>'<tr><th><button data-b="'+i+'" aria-pressed="'+(i===state.b)+'">'+i+'</button></th>'+values(row).map(n=>'<td>'+n+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 sync()
}
$('counts').onclick=e=>{if(e.target.dataset.b){const b=e.target.dataset.b;budget(+b);document.querySelector('[data-b="'+b+'"]').focus({preventScroll:true})}}
$('less').onclick=()=>budget(state.b-1)
$('more').onclick=()=>budget(state.b+1)
$('narrow').onclick=()=>preset(0,12,1)
$('flip').onclick=()=>preset(0,24)
$('complete').onclick=()=>preset(2,40)
window.addEventListener('resize',()=>{const pairs=pairsFor();chart(Array.from({length:41},(_,i)=>tally(pairs,i)))})
