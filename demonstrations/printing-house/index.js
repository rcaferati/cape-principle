let year=int('set',1896,1897,target[0])
let fault=['ok','lost','omit','stale'].includes(param.get('fault'))?param.get('fault'):'ok'
let printed=int('done',0,1,0)===1,proof=printed&&int('view',0,1,1)===1,overlay=int('marks',0,1,0)===1
const special=Math.min(n,4), initial=target.slice(1).every((b,i)=>b===base.fields[i+1])&&target[0]===1897
$('seal').innerHTML=document.querySelector('.brand svg').outerHTML
$('fault').options[1].text=(target[special]?'Reset':'Change')+' border '+roman[special]
$('date').value=year
$('fault').value=fault
function prepare(){
 const goal=[year,...target.slice(1)]
 if(fault==='lost')goal[special]=target[special]?0:1
 const wire=submit(base,goal,presses[p].route)
 if(fault==='stale')wire[1]=0
 if(fault==='omit'){
  if(wire.length>2)wire.pop()
  else{fault='ok';$('fault').value='ok'}
 }
 return wire
}
function comparePresses(){
 const html=Object.entries(presses).map(([id,{route,q}])=>{
   const res=execute(base,id,submit(base,target,route))
   const cells=res.detail?'<td>'+res.detail.values+'</td><td>'+res.detail.restated+'</td>':'<td colspan="2">Unavailable</td>'
   return '<tr class="'+(id===p?'current':'')+'"><th><button class="link" data-matrix="'+id+'" aria-pressed="'+(id===p)+'">'+id+' · '+(route==='R'?'Replace':'Patch')+'</button></th><td>'+q+'</td>'+cells+'</tr>'
 }).join('')
 if($('matrix').innerHTML!==html)$('matrix').innerHTML=html
 all('[data-matrix]').forEach(b=>b.onclick=()=>{
   p=b.dataset.matrix; changePress()
   document.querySelector('[data-matrix="'+p+'"]').focus({preventScroll:true})
 })
}
function draw(){
 showPress()
 const wire=prepare(),out=execute(base,p,wire),status=judge(base,target,out)
 const accepted=!!out.detail
 const done=printed&&accepted
 if(!done)proof=false
 if(!proof)overlay=false
 const shown=proof?out.book.fields:base.fields
 const edition=proof?'Printed proof · Press '+p:'Approved edition'
 const submitted=i=>wire[0]==='R'?wire.length>i+2:wire.slice(2).some(pair=>pair[0]===i)
 const kind=i=>!accepted?'blocked':out.book.fields[i]!==target[i]?'error':!submitted(i)?'kept':base.fields[i]===out.book.fields[i]?'repeat':'edit'
 const legend={error:'Off brief',kept:'Retained',repeat:'Restated',edit:'Changed',blocked:'Rejected'}
 const note=i=>overlay?legend[kind(i)]:''
 $('brief').innerHTML=initial?'Change the year to <em>1897</em>. Leave every plate exactly as approved.':'Print the requested <em>'+target[0]+'</em> edition. Match the borders listed below.'
 $('proofLabel').textContent=edition
 $('after').disabled=!done
 $('overlay').disabled=!done
 $('overlay').textContent=overlay?'Hide marks':'Mark changes'
 selected('before',!proof);selected('after',proof);selected('overlay',overlay)
 $('year').textContent=shown[0]
 $('volume').className='volume '+(overlay?kind(0):'')
 $('yearNote').textContent=note(0)
 $('sheets').className='sheets '+(n>6?'many':n<=2?'few':'')
 $('sheets').innerHTML=seq(n,1).map(i=>'<button class="sheet '+(overlay?kind(i):'')+'" data-zoom="'+i+'" aria-label="Enlarge '+species(i)+', border '+names[shown[i]]+' '+note(i)+'">'+plate(i,shown[i])+'<span class="fieldnote">'+note(i)+'</span></button>').join('')
 all('[data-zoom]').forEach(b=>b.onclick=()=>{
   const i=Number(b.dataset.zoom)
   $('zoomTitle').textContent='Plate '+roman[i]+' · '+species(i)
   $('enlarged').innerHTML=plate(i,shown[i])
   $('zoomNote').textContent=edition+' · '+names[shown[i]]+' border. The editor requested '+names[target[i]].toLowerCase()+'.'+(proof?' '+legend[kind(i)]+'.':'')
   $('loupe').showModal()
 })
 $('fault').options[2].disabled=presses[p].route==='P'&&difference([year,...target.slice(1)],base.fields)===0
 $('inspection').textContent='Plate '+roman[special]+' · '+names[shown[special]]+' border. '+(overlay?'Marks describe the submission. ':'')+'Select a plate to enlarge.'
 $('print').firstElementChild.textContent=printed?'Print again':'Print a proof'
 $('verdict').className=printed?(status==='pass'?'success':'warning'):''
 const errors=out.book.fields.flatMap((v,i)=>v===target[i]?[]:[i?'Plate '+roman[i]:'Year'])
 const d=out.detail
 const extra=out.code==='range'?' Try C or D.':''
 $('verdict').textContent=!printed?'':status==='pass'?'Verified. '+plural(d.values,'value')+' supplied, '+d.restated+' restated, '+d.retained+' retained.':accepted?'Printed, but off brief. '+errors.join(', ')+(errors.length===1?' differs':' differ')+' from the request.':'Rejected. '+guardText(status)+' Nothing changed.'+extra
 $('requestHeading').textContent=accepted?plural(d.values,'value')+' supplied, '+d.restated+' restated':'The press would reject this request'
 $('requestBody').textContent=(initial?'':('Target borders in order are '+target.slice(1).map(v=>names[v]).join(', ')+'. '))+(accepted?(wire[0]==='R'?'Replacement requires the date and every border, even when only one value changes.':'A patch lists changed fields by index. All omitted fields retain their approved values.'):guardText(status))
 $('wire').textContent=JSON.stringify(wire)
 $('bytes').textContent=new TextEncoder().encode(JSON.stringify(wire)).length+' bytes in UTF-8. '+(wire[0]==='R'?'R replaces fields in order.':'P addresses the year at 0 and plates from 1.')+' The second entry guards the approved revision.'
 comparePresses()
 writeState({set:year,fault,done:Number(printed),view:Number(proof),marks:Number(overlay)})
}
function edit(){printed=proof=overlay=false;draw()}
function changePress(){proof=overlay=printed;draw()}
initPress(changePress)
$('date').onchange=e=>{year=+e.target.value;edit()}
$('fault').onchange=e=>{fault=e.target.value;edit()}
$('print').onclick=()=>{printed=true;proof=overlay=true;draw()}
$('reset').onclick=reset
$('after').onclick=()=>{proof=true;draw()}
$('before').onclick=()=>{proof=false;draw()}
$('overlay').onclick=()=>{overlay=!overlay;if(overlay)proof=true;draw()}
$('close').onclick=()=>$('loupe').close()
draw()
