let old=Boolean(int('old',0,1,0))
n=studySize||draft.size
sel=studySize?Math.min(sel,n):draft.plate
$('swatch').innerHTML=names.map((name,b)=>'<button data-border="'+b+'"><span class="sample">'+frame(b)+'</span>'+name+'</button>').join('')
function draw(){
 base=approved(n)
 target=studySize?rosette(n):draft.fields.slice(0,n+1)
 $('size').value=n
 $('editionYear').value=target[0]
 $('editionYear').disabled=!!studySize
 $('restore').textContent=studySize?'Return to draft':'Restore plate'
 $('unusual').hidden=!!studySize
 $('modeNote').textContent=studySize?
   'Frozen example · Only Plate '+roman[Math.min(4,n)]+' changes. Your draft is saved separately.':
   'Your draft · The study keeps 1896 and changes one border.'
 showPress()
 const {q,route}=presses[p]
 const unsupported=target.flatMap((v,i)=>i&&v>=q?[roman[i]]:[])
 const res=execute(base,p,submit(base,target,route))
 const ok=judge(base,target,res)==='pass'
 $('sizeOut').textContent=n
 $('pick').textContent='Border for plate '+roman[sel]
 $('currentPlate').textContent='Plate '+roman[sel]+' · '+species(sel)
 $('display').innerHTML=plate(sel,(old?base.fields:target)[sel])
 $('changeNote').textContent='Approved · '+names[base.fields[sel]]+'   /   Requested · '+names[target[sel]]
 selected('old',old);selected('new',!old)
 $('prev').disabled=sel===1;$('next').disabled=sel===n
 if($('strip').childElementCount!==n){
   $('strip').innerHTML=seq(n,1).map(i=>'<button data-select="'+i+'"><span class="thumb">'+specimen(i)+'</span>'+roman[i]+'</button>').join('')
   all('[data-select]').forEach(b=>b.onclick=()=>choose(+b.dataset.select))
 }
 all('[data-select]').forEach(b=>{
   const i=+b.dataset.select
   b.setAttribute('aria-label',species(i)+' · '+names[target[i]]+(target[i]>=q?' · unavailable':''))
   b.setAttribute('aria-pressed',sel===i)
   b.className=target[i]>=q?'unavailable':target[i]!==base.fields[i]?'altered':''
 })
 all('[data-border]').forEach(b=>{
   const i=+b.dataset.border
   b.setAttribute('aria-pressed',i===target[sel])
   b.disabled=!!studySize
   b.className=i>=q?'outside':''
   b.title=names[i]+(i>=q?' · unavailable on this press':'')
   b.setAttribute('aria-label',b.title)
 })
 $('canPrint').className=ok?'success':'warning'
 $('canPrint').textContent=ok?'Printable. This edition requires '+plural(res.detail.values,'value')+' on press '+p+'.':'Unavailable on '+p+'. '+(unsupported.length>1?'Plates ':'Plate ')+unsupported.join(', ')+(unsupported.length>1?' need':' needs')+' a wider palette. The request is preserved.'
 $('ranges').innerHTML=[2,8].map((v,j)=>'<div class="'+(v===q?'chosen':'')+'"><span class="label">Presses '+(j?'C &amp; D':'A &amp; B')+' · '+v+' borders</span><strong>'+count(v**n)+'</strong><span>'+v+'<sup>'+n+'</sup> editions at a fixed year</span></div>').join('')
 $('ratio').textContent=count(4**n)+'× as many editions with eight borders'
 $('caption').textContent='A wider palette multiplies the choices on every plate. A date-only correction still needs '+plural(n+1,'value')+' on A or C, and one on B or D.'
 writeState({old:+old})
}
function choose(i){sel=i;if(!studySize)draft.plate=i;old=false;draw()}
function changed(){basis=studySize?'study':'draft';plotSize=n;old=false;draw()}
function setBorder(i){draft.fields[sel]=i;changed()}
initPress(draw)
$('old').onclick=()=>{old=true;draw()}
$('new').onclick=()=>{old=false;draw()}
$('prev').onclick=()=>choose(Math.max(sel-1,1))
$('next').onclick=()=>choose(Math.min(sel+1,n))
$('reset').onclick=reset
$('editionYear').onchange=e=>{draft.fields[0]=+e.target.value;changed()}
$('unusual').onclick=()=>{studySize=n;sel=Math.min(n,4);changed();$('restore').focus({preventScroll:true})}
$('restore').onclick=()=>{
 if(!studySize)return setBorder(base.fields[sel])
 studySize=0;n=draft.size;sel=draft.plate;changed()
}
$('size').oninput=e=>{
 n=+e.target.value
 if(studySize){studySize=n;sel=Math.min(n,4)}
 else{draft.size=n;draft.plate=sel=Math.min(n,sel)}
 changed()
}
all('[data-border]').forEach(b=>b.onclick=()=>setBorder(+b.dataset.border))
draw()
