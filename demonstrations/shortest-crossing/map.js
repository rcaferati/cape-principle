// The city is decorative. Every track, time label and station is generated
// from the same recorded network used by the planner.
function renderMap(target,m,s,winning=''){
 const extra=m.edges.some(e=>e[1]==='C')
 const pts={S:[85,195],P:[625,195],A:[extra?260:355,extra?86:82],B:[extra?260:355,extra?304:308],C:[483,58],D:[483,332]}
 const lines={
   SP:['M85 195H625',356,195,0],
   SA:['M85 195L184 96Q'+(extra?'194 86 212 86H260':'198 82 219 82H355'),151,129,-45],
   SB:['M85 195L184 294Q'+(extra?'194 304 212 304H260':'198 308 219 308H355'),151,261,45],
   AP:extra?['M260 86L304 130Q313 139 327 139H554Q569 139 579 149L625 195',430,139,0]:
    ['M355 82H490Q512 82 526 96L625 195',556,126,45],
   BP:extra?['M260 304L304 260Q313 251 327 251H554Q569 251 579 241L625 195',430,251,0]:
    ['M355 308H490Q512 308 526 294L625 195',556,264,-45],
   AC:['M260 86L280 66Q288 58 303 58H483',364,58,0],
   BD:['M260 304L280 324Q288 332 303 332H483',364,332,0],
   CP:['M483 58L531 58Q545 58 555 68L615 128Q625 138 625 152V195',590,103,45],
   DP:['M483 332H531Q545 332 555 322L615 262Q625 252 625 238V195',590,287,-45]
 }
 const open=s.open.map(t=>t[0]),nodes=new Set(),labels=[],tracks=[]
 const seen=m.steps.slice(0,m.steps.indexOf(s)+1).map(t=>t.expanded.at(-1))
 const hot=winning||s.route||''
 for(const token of m.edges){
  const [u,v,length]=parseEdge(token),leg=u+v
  nodes.add(u);nodes.add(v)
  const [d,x,y,a]=lines[leg]
  const type=hot.includes(leg)?'hot':open.some(path=>path.includes(leg))?'open':seen.includes(u)?'done':'cold'
  const path='<path d="'+d+'"/>'
  tracks.push('<g class="line '+type+'"><g class="underlay">'+path+'</g>'+path+'</g>')
  labels.push('<g class="time '+type+'" transform="translate('+x+' '+y+')"><rect x="-19" y="-15" width="38" height="30" rx="6"/><text y="7">'+length+'</text><path transform="rotate('+a+')" d="M27 -6L36 0L27 6Z"/></g>')
 }
 const stops=[...nodes].map(v=>{
   const [x,y]=pts[v],major=v==='P'||v==='S'
   const dy=major?42:y<195?-22:35
   return '<g class="station" transform="translate('+x+' '+y+')"><circle r="'+(major?14:10)+'"/>'+(major?'<circle r="6" class="core"/>':'')+'<text y="'+dy+'">'+stations[v]+'</text></g>'
 }).join('')
 const label=m.edges.map(e=>{const [u,v,len]=parseEdge(e);return stations[u]+' to '+stations[v]+', '+len+' min'}).join('. ')
 if(!target.firstElementChild)target.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 800 390"><g aria-hidden="true">'+harborScene()+'</g><g class="routes"></g></svg>'
 target.firstElementChild.setAttribute('aria-label',label)
 target.querySelector('.routes').innerHTML=tracks.join('')+labels.join('')+stops
}
function edgeList(m){
 return m.edges.map(e=>{const [u,v,len]=parseEdge(e);return '<span>'+stations[u]+' → '+stations[v]+' <b>'+len+' min</b></span>'}).join('')
}
