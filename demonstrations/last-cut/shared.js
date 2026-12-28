const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]
const layoutNames={4:'Symmetry',2:'Contrast'}
const outlines=s=>s.join(' + ')+' m'
const pct=(a,b)=>Math.round(100*a/b)+'%'
const card=(title,value)=>`<div><dt>${title}</dt><dd>${value}</dd></div>`
const modes={4:'Balanced',2:'Reserved',0:'Continuous'}
const presets=[4,2,0]
const proof=s=>afterFirst(s,2,named)
const viable=s=>named.filter(j=>Number.isFinite(finishCost(s,j)))
const asOptions=(keys,label)=>keys.map(k=>`<option value="${k}">${label(k)}</option>`).join('')
function fit(canvas){
  const box=canvas.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,2)
  const w=Math.round(box.width*ratio),h=Math.round(box.height*ratio)
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
}
function redrawOnResize(fn){
  let frame
  window.addEventListener('resize',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(fn)})
}
function measure(selector) {
  const el=$(selector)
  el.style.setProperty('--ratio',100*(el.value-el.min)/Math.max(1,el.max-el.min)+'%')
}
function strip(stock,plain=false) {
  return `<span class="strips">${stock.map((v,i)=>`<span style="flex:${v}" class="strip ${i%2?'blue':''}">${plain?'':'<canvas aria-hidden="true"></canvas>'}<b>${v}</b></span>`).join('')}</span>`
}
function swatches(){
  for(const c of all('.strip canvas')){
    fit(c)
    if(c.width&&c.height)drawSwatch(c,c.parentElement.classList.contains('blue')?'indigo':'wine')
  }
}
