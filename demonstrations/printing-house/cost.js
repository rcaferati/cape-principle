// The chart has its own inspection cursor. A point never writes to the draft
// or changes the requested number of fields in the reference experiment.
n=plotSize
const family=['#9f3d23','#14615a','#65547b']
function atN(size){
 const source=approved(size)
 let goal,rows
 if(basis==='reference'){
   const fields=whole?size+1:Math.min(k,size+1)
   const recorded=record.sweep.find(r=>r[0]===size&&r[1]===fields)
   rows=recorded.slice(2,ext?5:4)
   goal=rows[0].final
 }else{
   goal=basis==='study'?rosette(size):draft.fields.slice(0,size+1)
   // Two-digit addresses change the byte count even at the same edit distance.
   rows=['R','P','X'].slice(0,ext?3:2).map(route=>{
     const packet=submit(source,goal,route)
     const outcome=execute(source,route==='P'?'D':'C',packet,route==='X')
     if(judge(source,goal,outcome)!=='pass')throw Error('Invalid edition')
     return outcome.detail
   })
 }
 const j=difference(goal,source.fields)
 const bill=compare(size+1,j,fee,full,ext,unit)
 const prices=[bill.r,bill.p,bill.x]
 return {goal,rows,prices,bill,j,work:rows.map((r,h)=>metric==='price'?prices[h].total:r[metric])}
}
function legend(el,labels,nums){
 $(el).innerHTML=labels.map((name,i)=>'<span style="--tone:'+family[i]+'">'+name+' <strong>'+count(nums[i])+'</strong></span>').join('')
}
function chart(id,series,cap,levels,fmt,alt){
 const node=$(id),w=Math.max(260,Math.round(node.clientWidth)),h=154,x0=46,x1=w-14
 const x=i=>x0+(x1-x0)*(i-1)/11,y=v=>h-10-v*(h-22)/cap
 const row=i=>'<line x1="'+x0+'" x2="'+x1+'" y1="'+y(i)+'" y2="'+y(i)+'" stroke="#cec7b5"/><text x="'+(x0-9)+'" y="'+(y(i)+4)+'" text-anchor="end">'+fmt(i)+'</text>'
 const plot=series.map((values,j)=>{
   const path=values.map((v,i)=>x(i+1)+','+y(v)).join(' ')
   return '<g stroke="'+family[j]+'"><polyline points="'+path+'" fill="none" stroke-width="2.2" stroke-dasharray="'+['none','8 4','2 3'][j]+'"/>'+
     values.map((v,i)=>'<circle cx="'+x(i+1)+'" cy="'+y(v)+'" r="'+(i+1===n?6-j:2.5)+'" stroke-width="1.7" fill="'+(i+1===n?family[j]:'#faf7ed')+'"/>').join('')+'</g>'
 }).join('')
 node.innerHTML='<svg role="img" aria-label="'+alt+'" viewBox="0 0 '+w+' '+h+'">'+levels.map(row).join('')+'<rect x="'+(x(n)-9)+'" y="2" width="18" height="'+(h-4)+'" fill="#ac8b4b" opacity=".16"/>'+plot+'</svg><div class="axis">'+seq(12,1).map(i=>'<button aria-label="'+i+' plates" data-num="'+i+'" style="left:'+x(i)+'px" aria-pressed="'+(n===i)+'">'+i+'</button>').join('')+'</div><div class="label">Plates</div>'
 node.onclick=e=>{
   const pt=e.target.closest('[data-num]'),graph=e.target.closest('svg')
   if(!pt&&!graph)return
   const t=pt?+pt.dataset.num:Math.min(12,Math.max(1,Math.round((e.clientX-node.getBoundingClientRect().left-x0)*11/(x1-x0))+1))
   resizeToN(t)
   if(pt)node.querySelector('[data-num="'+t+'"]').focus({preventScroll:true})
 }
}
function graphs(){
 const scope=seq(12,1).map(i=>record.scope.filter(r=>r[0]===i&&'AC'.includes(r[1])).map(r=>r[2]))
 const work=seq(12,1).map(i=>atN(i).work)
 const max=Math.max(...work.flat())
 const step=Math.ceil(max/4)
 const labels=['Replace','Patch','Copy'].slice(0,ext?3:2)
 legend('paletteLegend',['2 borders','8 borders'],scope[n-1])
 legend('priceLegend',labels,work[n-1])
 chart('rangeGraph',[0,1].map(h=>scope.map(row=>Math.log2(row[h]))),36,[0,9,18,27,36],v=>v===0?'1':['','512','262k','134M','68.7B'][v/9],'Number of editions, logarithmic scale. Use table below for exact counts.')
 chart('costGraph',labels.map((_,h)=>work.map(row=>row[h])),4*step,seq(5).map(i=>i*step),String,'Comparison in '+metric+'. Exact values follow the price description.')
 $('accessible').innerHTML='<caption>Edits by plate count · '+metric+'</caption><thead><tr><th>Plates</th><th>2 borders</th><th>8 borders</th>'+labels.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+scope.map((a,i)=>'<tr><th>'+(i+1)+'</th>'+a.concat(work[i]).map(v=>'<td>'+count(v)+'</td>').join('')+'</tr>').join('')+'</tbody>'
}
function draw(){
 const m=n+1,{rows,prices,bill,j,goal}=atN(n)
 const {p:patch,best}=bill
 target=goal
 plotSize=n
 sel=basis==='draft'?Math.min(draft.plate,n):Math.min(n,4)
 $('basis').value=basis
 $('curveTitle').textContent='02 · '+$('basis').selectedOptions[0].textContent
 $('size').value=n;$('sizeOut').textContent=n
 $('fields').disabled=basis!=='reference'
 $('fields').min=basis==='reference'?1:0
 $('fields').max=m;$('fields').value=j;$('fieldsOut').textContent=j+' / '+m
 $('fee').value=fee;$('feeOut').textContent=fee
 $('full').checked=!!full;$('ext').checked=!!ext;$('unit').checked=!!unit;$('unit').disabled=!ext
 if(basis==='draft'){
   $('brief').textContent='Draft · '+goal[0]+'. Each point uses the draft borders up to that plate count. Inspecting a point keeps your draft intact.'
 }else if(basis==='study'){
   $('brief').textContent='Keep 1896. Give Plate '+roman[Math.min(n,4)]+' a rosette and preserve every other border.'
 }else{
   $('brief').textContent=(j===1?'Change 1896 to 1897.':'Change the year and flip '+(j===2?'the first border.':'the first '+(j-1)+' borders.'))+
     (whole?' Change every field at each size.':k>m?' The plot still requests '+k+' changes at larger sizes.':k>1?' Smaller atlases stop at a full redesign.':'')
 }
 all('[data-metric]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.metric===metric))
 const gap=metric==='price'?0:rows[1][metric]-rows[0][metric]
 $('metricNote').hidden=metric==='price'
 $('metricNote').textContent=metric==='price'?'':gap===0?'Replacement and patch tie on '+metric+'.':
   (gap>0?'Replacement':'Patch')+' uses '+Math.abs(gap)+' fewer '+(Math.abs(gap)===1?metric.slice(0,-1):metric)+' than '+(gap>0?'patch':'replacement')+'.'
 const delta=best.total-patch.total
 const route=best.route==='R'?'Replacement':'Copy'
 const title=delta===0?'A tie at '+best.total+' units':(delta>0?'Patch':route)+' saves '+plural(Math.abs(delta),'unit')
 const eq=best.total-(patch.total-fee)
 $('result').innerHTML='<h3>'+title+'</h3><p>'+route+' costs '+best.total+' units and patch costs '+patch.total+'. They tie at a setup fee of '+eq+'.</p>'
 $('provenance').textContent=basis==='draft'?'Exploration · Exact draft submissions':basis==='study'?'Recorded border test · Prices calculated here':n===6?'Recorded · Six-plate price study':'Exploration · Same price rules, new size'
 const row=record.price.find(([a,b,c,d,e])=>n===6&&a===j&&b===fee&&c===full&&d===ext&&e===unit)
 if(n===6&&j>0&&(!row||best.route!==row[5]||best.total!==row[6]||patch.total!==row[7]))throw Error('Price record mismatch')
 $('costHeading').textContent=plural(m,'field')+' in the atlas, '+j+' changed'
 $('ledger').innerHTML=rows.map((d,i)=>{
   const c=prices[i]
   return '<section><h3>'+['Replacement','Patch','Copy and override'][i]+'</h3><dl>'+
    lineItem('Supplied values',d.values)+lineItem('Source references',c.reference)+lineItem('Encoded bytes',d.bytes)+
    lineItem('Checks',c.checks)+lineItem('Reads / writes',c.reads+' / '+c.writes)+lineItem('Fields copied',c.copied)+
    lineItem('Setup fee',c.setup)+lineItem('Price',plural(c.total,'unit'))+'</dl><code>'+JSON.stringify(d.wire)+'</code></section>'
 }).join('')
 graphs()
 const common=writeState()
 const wide=target.slice(1).some(v=>v>=2)
 const proofPress=wide&&presses[p].q===2?(p==='A'?'C':'D'):p
 const editLink=$('printEdit')
 editLink.textContent='Print this edit on '+proofPress+' →'
 editLink.href='index.html#'+new URLSearchParams({...common,p:proofPress})
 $('routeNote').textContent=(wide?'This edition needs the wider palette. Only C and D can print it. ':'All four presses can print this edition. ')+
   (ext?'Copy and override is an optional route on A and C. ':'')+
   'The proof uses '+(presses[proofPress].route==='P'?'patch':'replacement')+'.'
}
function resizeToN(i){n=i;draw()}
$('basis').onchange=e=>{basis=e.target.value;if(basis==='draft')n=draft.size;draw()}
$('size').oninput=e=>resizeToN(+e.target.value)
$('fields').oninput=e=>{whole=false;k=+e.target.value;draw()}
$('one').onclick=()=>{basis='reference';whole=false;k=1;draw()}
$('allFields').onclick=()=>{basis='reference';whole=true;draw()}
$('fee').oninput=e=>{fee=+e.target.value;metric='price';draw()}
$('full').onchange=e=>{full=+e.target.checked;metric='price';draw()}
$('ext').onchange=e=>{ext=+e.target.checked;metric='price';draw()}
$('unit').onchange=e=>{unit=+e.target.checked;metric='price';draw()}
all('[data-metric]').forEach(b=>b.onclick=()=>{metric=b.dataset.metric;draw()})
$('reset').onclick=reset
window.addEventListener('resize',graphs)
draw()
