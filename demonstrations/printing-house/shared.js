const $=id=>document.getElementById(id)
const all=s=>Array.from(document.querySelectorAll(s))
const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII']
const names=['Hairline','Gilt diamond','Double rule','Scallop','Dotted','Keyline','Laurel','Rosette']
const count=v=>Number(v).toLocaleString('en-US')
const plural=(n,word)=>count(n)+' '+word+(n===1?'':'s')
const param=new URLSearchParams(location.hash.slice(1))
function int(key,lo,hi,def){
 const raw=param.get(key)
 return raw && /^\d{1,4}$/.test(raw)&&+raw>=lo&&+raw<=hi?+raw:def
}
let n=int('n',1,12,6),k=int('k',1,13,1),p=Object.hasOwn(presses,param.get('p'))?param.get('p'):'C'
let base=approved(n),target=correction(base,Math.min(k,n+1)),sel=int('i',1,n,Math.min(n,4))
let fee=int('fee',0,8,0),full=int('full',0,1,1),ext=int('ext',0,1,0),unit=int('unit',0,1,0)
const artParam=param.get('art')||''
if(artParam.length===n&&/^[0-7]+$/.test(artParam))target=[int('y',1896,1897,1897),...Array.from(artParam,Number)]
// The current proof, all twelve draft borders and the requested experiment are
// separate. A smaller proof can travel between pages without truncating either.
const saved=param.get('draft')||''
const draft={size:n,plate:sel,fields:approved(12).fields.slice()}
if(/^[0-7]{12}$/.test(saved)){
 draft.size=int('dn',1,12,n)
 draft.plate=int('di',1,draft.size,Math.min(draft.size,4))
 draft.fields=[int('dy',1896,1897,1897),...Array.from(saved,Number)]
}else draft.fields.splice(0,target.length,...target)
let studySize=int('study',0,12,0),plotSize=int('at',1,12,n)
let metric=['bytes','price'].includes(param.get('metric'))?param.get('metric'):'values'
let whole=!!int('all',0,1,0)
let basis=['reference','draft','study'].includes(param.get('basis'))?param.get('basis'):
 (difference(target,correction(base,Math.min(k,n+1)))?'draft':'reference')
function rosette(size){
 const fields=approved(size).fields.slice()
 fields[Math.min(4,size)]=7
 return fields
}
function writeState(extra={}){
 const common={n,k,p,i:sel,fee,full,ext,unit,art:target.slice(1).join(''),y:target[0],
   dn:draft.size,di:draft.plate,dy:draft.fields[0],draft:draft.fields.slice(1).join(''),
   at:plotSize,metric,all:+whole,basis,study:studySize}
 const q=new URLSearchParams({...common,...extra})
 const hash='#'+q
 if(location.hash!==hash)history.replaceState(null,'',hash)
 all('[data-page]').forEach(a=>a.setAttribute('href',a.dataset.page+'.html#'+(a.dataset.page===pageId?q:new URLSearchParams(common))))
 return common
}
function reset(){history.replaceState(null,"",location.pathname);location.reload()}
function difference(a,b){return a.reduce((v,x,i)=>v+Number(x!==b[i]),0)}
function selected(id,yes){$(id).setAttribute('aria-pressed',yes?'true':'false')}
function showPress(){
 all('[data-press]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.press===p))
 const obj=presses[p]
 $('pressName').textContent=obj.name
 $('pressRule').textContent=obj.q+' borders per plate · '+(obj.route==='R'?'Submit all fields':'Name only your edits')
}
function initPress(onSelect){
 $('pressBar').innerHTML=Object.entries(presses).map(([id,x])=>'<button data-press="'+id+'" title="'+x.name+'" aria-label="Press '+id+' · '+x.name+'">'+id+'</button>').join('')
 all('[data-press]').forEach(b=>b.onclick=()=>{p=b.dataset.press;onSelect()})
}
const frameMark=['','◆','','✣','','◇','❧','✥']
function frame(id){
 return '<div aria-hidden="true" class="frame f'+id+'">'+(frameMark[id]?('<i>'+frameMark[id]+'</i>').repeat(4):'')+'</div>'
}
function plate(i,border){
 return '<div class="engraving">'+frame(border)+'<div class="spec">'+specimen(i)+'</div><span class="caption">'+roman[i]+' &nbsp;·&nbsp; '+species(i)+'</span></div>'
}
function lineItem(label,value){return '<div><dt>'+label+'</dt><dd>'+value+'</dd></div>'}
function guardText(status){
 return ({stale:'The approved revision has changed.',incomplete:'Replacement requires every field.',range:'This press cannot print the requested border.',source:'The copy refers to an older revision.',order:'A field was submitted twice.',field:'The submission names a protected or unknown field.'})[status]||'The submission was invalid.'
}
