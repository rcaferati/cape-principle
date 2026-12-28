const flip8=Uint8Array.from({length:256},(_,v)=>parseInt(v.toString(2).padStart(8,'0').split('').reverse().join(''),2))
function fromIndex(i) {
  if (scope==='poster') return i
  if (scope==='emblem') return i | (flip8[i]<<8)
  return (i&255) | (flip8[i>>8]<<8)
}
function indexOf(m) {return scope==='all' ? (m&255) | (flip8[m>>8]<<8) : m&255}
const side=()=>scope==='all'?256:16
const labels={all:'The full field',emblem:'Half-turn symmetry',poster:'Above the fold'}
const captions={
  all:'Each point is one canvas. Columns encode its upper half, rows its rotated lower half. Emblems run down the diagonal and posters along the top. The first point is blank.',
  emblem:'Every mark survives a half turn. Each tile shows the entire 4 × 4 design. The blank at the top left is excluded.',
  poster:'Every design leaves room for type below. Each tile shows the entire 4 × 4 design. The blank at the top left is excluded.'
}
const plot=$('plot'), ctx=plot.getContext('2d',{alpha:false})
const colors={
  within:['#02372f','#004a3d','#006051','#006f60','#107c6b','#188471','#248a76','#308f7c','#389480'],
  over:['#af4324','#bb5531','#c56642','#cc7755','#d88b64','#de9c79','#e4ae8c','#eac0a1','#eed0b8','#f0d9c7','#f4e3d2','#f5e6d7','#f7e9db','#f8ecdf','#f9eee3','#faf1e7']
}
function tint(d) {
  if (scope!=='all') return d<=budget?'#006653':'#c37c5b'
  return d<=budget?colors.within[Math.round(8*d/Math.max(budget,1))]:colors.over[d-budget-1]
}
// Align the field to device pixels. The galleries keep their high-resolution
// artwork, but a single pixel can be a whole pattern on the dense map.
function draw() {
  const rect=$('surface').getBoundingClientRect(), scale=window.devicePixelRatio
  const pixels=Math.round(rect.width*scale)
  const offset=x=>(Math.round(x*scale)/scale-x)+'px'
  Object.assign($('grid').style,{left:offset(rect.left),top:offset(rect.top),width:pixels/scale+'px'})
  const resolution=scope==='all'?pixels:1024
  if (plot.width!==resolution) plot.width=plot.height=resolution
  ctx.fillStyle='#fffaf1'
  ctx.fillRect(0,0,resolution,resolution)
  const costs=graphs[brush].cost
  if (scope==='all') {
    const palette=Array.from({length:17},(_,d)=>tint(d))
    // A pixel belongs to the cell containing its center. Each edge is the
    // first integer pixel whose center reaches the next cell.
    const edge=Array.from({length:257},(_,i)=>Math.ceil(i*pixels/256-.5))
    for(let i=0;i<size;i++) {
      const x=i%256, y=i>>8
      ctx.fillStyle=palette[costs[fromIndex(i)]]
      ctx.fillRect(edge[x],edge[y],edge[x+1]-edge[x],edge[y+1]-edge[y])
    }
  } else {
    for (let i=0;i<256;i++) {
      const m=fromIndex(i), x=(i%16)*64, y=(i>>4)*64
      ctx.fillStyle=i?'#f4ebde':'#e8d9c8'
      ctx.fillRect(x+2,y+2,60,60)
      if (!i) {
        ctx.fillStyle='#957463'
        for(let j=9;j<55;j++) ctx.fillRect(j,63-j,2,2)
        continue
      }
      ctx.fillStyle=tint(costs[m])
      for(let j=0;j<16;j++) if (on(m,j)) ctx.fillRect(x+9+(j%4)*12,y+9+(j>>2)*12,11,11)
    }
  }
}
function select(i) {
  const n=side()
  if (i<+(scope!=='all') || i>=n*n || !Number.isInteger(i)) return
  target=fromIndex(i)
  $('pointer').style.left=(i%n+.5)*100/n+'%'
  $('pointer').style.top=(Math.floor(i/n)+.5)*100/n+'%'
  $('pointer').classList.toggle('tileMark',scope!=='all')
  $('inspect').innerHTML=miniature(target)
  $('inspect').setAttribute('role','img')
  $('inspect').setAttribute('aria-label',bits(target))
  const id=i+ +(scope==='all')
  $('ordinal').value=id
  $('ordinal').max=curves[scope].A[16]
  $('prev').disabled=id===1
  $('next').disabled=id===+ $('ordinal').max
  $('selected').textContent='No. '+fmt(id)
  $('prices').innerHTML=brushes.map(k=>`<span class="${graphs[k].cost[target]<=budget?'green':'red'}">${k} · ${ops(graphs[k].cost[target])}</span>`).join('')
  $('inspect').className=graphs[brush].cost[target]<=budget?'green':'red'
  plot.setAttribute('aria-label','Pattern '+id+', '+bits(target)+'. '+brushes.map(k=>k+' '+ops(graphs[k].cost[target])).join(', ')+'. Use arrow keys to explore.')
  linkViews()
}
// Chromium rounds click coordinates to CSS pixels. Keep the fractional
// coordinates from the pointer release but let click decide whether to act.
let release
plot.onpointerdown=()=>{release=null}
plot.onpointerup=e=>{if(e.isPrimary && e.button===0) release=e}
plot.onclick=e=>{
  const point=release && e.detail ? release : e
  release=null
  const rect=plot.getBoundingClientRect(), n=side()
  function index(coord,len) {
    const pixel=Math.min(plot.width-1,Math.max(0,Math.floor(coord*plot.width/len)))
    return Math.floor((pixel+.5)*n/plot.width)
  }
  select(index(point.clientX-rect.left,rect.width)+n*index(point.clientY-rect.top,rect.height))
}
plot.onkeydown=e=>{
  const delta={ArrowRight:1,ArrowLeft:-1,ArrowUp:-side(),ArrowDown:side()}[e.key]
  if (delta) {e.preventDefault();select(indexOf(target)+delta)}
}
$('prev').onclick=()=>select(indexOf(target)-1)
$('next').onclick=()=>select(indexOf(target)+1)
$('seek').onclick=()=>{
  const input=$('ordinal')
  if (input.value!=='' && input.reportValidity()) select(+input.value- +(scope==='all'))
  else input.value=indexOf(target)+ +(scope==='all')
}
$('ordinal').onkeydown=e=>{if(e.key==='Enter') $('seek').click()}
each('[data-brush]',b=>b.onclick=()=>{brush=b.dataset.brush;render()})
$('onlyC').onclick=()=>{
  brush='C'
  scope='all'
  target=initial.all
  budgetChange(5)
  $('experiment').scrollIntoView()
}
function compare() {
  const row=partitions[budget]
  const left=row[1]+row[5], middle=row[3]+row[7], right=row[2]+row[6], total=left+middle+right
  $('overlapTitle').textContent=left||right?'different choices.':'same choices.'
  $('compareCopy').textContent=`At ${ops(budget)}, A and B each offer ${fmt(left+middle)} ${left+middle===1?'canvas':'canvases'}. They share ${fmt(middle)}. ${left?'Switching from A to B trades '+fmt(left)+' choices for '+fmt(right)+' others.':'Their sets coincide at this budget.'}`
  $('mixCopy').textContent=row[4]?`C reaches ${fmt(row[4])} patterns neither fixed brush can afford.`:'Every affordable C pattern at this budget also fits at least one fixed brush.'
  if (row[2]) $('mixCopy').textContent+=' The switch fee also puts '+fmt(row[2])+' of B’s patterns beyond C.'
  $('union').textContent=fmt(total)+' total'
  $('overlapBar').innerHTML=[left,middle,right].map(n=>`<i style="width:${100*n/total}%"></i>`).join('')
  $('sets').innerHTML=[left,middle,right].map((n,i)=>`<div><small>${['A without B','Both','B without A'][i]}</small><b>${fmt(n)}</b></div>`).join('')
}
function render() {
  shared()
  each('[data-brush]',b=>b.setAttribute('aria-pressed',b.dataset.brush===brush))
  $('mapTitle').textContent=labels[scope]
  $('mapUnits').textContent=scope==='all'?'256 × 256 points':'255 designs'
  $('mapHelp').textContent=captions[scope]+' Select a pattern or use the arrow keys to inspect it.'
  $('shade').textContent=scope==='all'?'Darker in each color = fewer ops':''
  const count=curves[scope][brush][budget]
  const total=curves[scope].A[16]
  $('available').textContent=names[brush]+'  /  Within '+ops(budget)
  $('count').textContent=fmt(count)
  $('outOf').textContent='of '+fmt(total)+' '+titles[scope]
  const intro={
    all:{A:'One cell costs one stroke. Sparse patterns cluster near the top left.',B:'One stroke can fill an opposite pair. The diagonal favors symmetry.',C:'One paid switch lets the same drawing combine singles and pairs.'},
    emblem:{A:'Each opposite pair takes two strokes.',B:'Each opposite pair takes just one stroke.',C:'A switch buys access to pairs. The first pair costs two operations.'},
    poster:{A:'Each upper mark takes a single stroke.',B:'Each upper mark needs a partner below, then a cleanup stroke.',C:'Individual strokes suffice. There is no benefit to switching.'}
  }
  $('message').textContent=intro[scope][brush]+' All fit at '+ops(curves[scope][brush].indexOf(total))+'.'
  draw()
  select(indexOf(target))
  compare()
}
setup()
new ResizeObserver(draw).observe($('surface'))
window.addEventListener('resize',draw)
