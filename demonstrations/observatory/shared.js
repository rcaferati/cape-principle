const $=selector=>document.querySelector(selector)
const all=selector=>[...document.querySelectorAll(selector)]
const show=n=>Number(n.toFixed(2)).toString()
const armNames={A:'Blind',B:'Informed',C:'Flexible',D:'Adaptive'}
const fieldNames=['Spiral','Veil','Ring','Cluster']
const ruleNames={cycle:'Cycle',finish:'Finish',greedy:'Greedy',lookahead:'Lookahead',optimal:'Optimal'}
const reportNames={none:'No report',count:'Count only',ids:'Identities',exact:'Exact needs',history:'Full history'}
const options=(keys,labels,selected)=>keys.map(k=>`<option value="${k}" ${k===selected?'selected':''}>${labels[k]}</option>`).join('')
const digit=i=>String(i).padStart(2,'0')
const letter=i=>'ABCD'[i]
function describe(arm,report){
  const timing=report==='none'?'No report':arm==='A'||arm==='C'?'Dawn report':'Early report'
  return timing+' · '+(arm==='A'||arm==='B'?'Locked':'Open')
}
function paint(canvas,i,clarity) {
  const box=canvas.getBoundingClientRect()
  const scale=Math.min(window.devicePixelRatio||1,2)
  const w=Math.round(box.width*scale),h=Math.round(box.height*scale)
  if(!w||!h)return
  const stamp=[w,h,i,clarity].join('/')
  if (canvas.dataset.stamp===stamp)return
  canvas.width=w
  canvas.height=h
  canvas.dataset.stamp=stamp
  drawSky(canvas,i,clarity)
}
function resizePaint(fn) {
  let r=0
  window.addEventListener('resize',()=>{cancelAnimationFrame(r);r=requestAnimationFrame(fn)})
}
function gauge(selector) {
  const el=$(selector)
  el.style.setProperty('--ratio',((+el.value-Number(el.min))/(Number(el.max)-el.min)*100)+'%')
}
function effort(name,n) {
  return `<div><dt>${name}</dt><dd>${n}</dd></div>`
}
