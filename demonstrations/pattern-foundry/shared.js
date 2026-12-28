const $=id=>document.getElementById(id)
const each=(sel,fn)=>document.querySelectorAll(sel).forEach(fn)
const fmt=n=>n.toLocaleString('en-US')
const ops=n=>n+(n===1?' op':' ops')
const on=(m,i)=>!!(m&(1<<i))
const names={A:'Individual',B:'Symmetry',C:'Adaptive'}
const titles={all:'canvases',emblem:'emblems',poster:'posters'}
const initial={emblem:parseRows(examples[0]),poster:parseRows(examples[1]),all:parseRows(examples[5])}
const graphs=Object.fromEntries(brushes.map(k=>[k,traverse(k)]))
const curves=measure(graphs)
const params=new URLSearchParams(location.search)
const isMap=document.body.classList.contains('universe')
const defaultBrief=isMap?'all':'emblem'
const defaultBrush=isMap?'B':'A'
let scope=scopes.includes(params.get('brief'))?params.get('brief'):defaultBrief
let brush=brushes.includes(params.get('brush'))?params.get('brush'):defaultBrush
function param(key,max,init) {
  const n=params.get(key)
  return n!==null && /^\d+$/.test(n) && +n<=max ? +n : init
}
let budget=param('budget',16,4)
let target=param('target',65535,isMap && scope==='all'?initial.emblem:initial[scope])
if (isMap && !belongs(target,scope)) scope='all'

function linkViews() {
  const query=new URLSearchParams({budget,brush,brief:belongs(target,scope)?scope:'all',target})
  each('a.other',a=>{a.href=(isMap?'index.html':'universe.html')+'?'+query})
}

function budgetChange(value) {
  budget=Math.max(0,Math.min(16,value))
  render()
}
function setup() {
  each('[data-brief]',b=>b.onclick=()=>{
    if (scope===b.dataset.brief) return
    scope=b.dataset.brief
    if (!isMap || !belongs(target,scope)) target=initial[scope]
    render()
  })
  $('less').onclick=()=>budgetChange(budget-1)
  $('more').onclick=()=>budgetChange(budget+1)
  $('budget').oninput=e=>budgetChange(+e.target.value)
  $('reset').onclick=()=>{
    scope=defaultBrief
    target=initial.emblem
    brush=defaultBrush
    if (!isMap) $('pairEdit').checked=false
    budgetChange(4)
  }
  render()
}
function shared() {
  each('[data-brief]',b=>b.setAttribute('aria-pressed',b.dataset.brief===scope))
  $('budgetText').textContent=ops(budget)
  $('budget').value=budget
  $('less').disabled=budget===0
  $('more').disabled=budget===16
  linkViews()
  const group=curves[scope], total=group.A[16]
  $('choices').innerHTML=brushes.map(k=>{
    const n=group[k][budget], share=100*n/total
    return `<div class="row${isMap&&k===brush?' active':''}" data-count="${n}">
     <span><i>${k}</i> ${names[k]}</span>
     <div class="rail"><b style="width:${share}%"></b></div>
     <span>${fmt(n)}</span><small>${n===total?'100':n===0?'0':share<.05?'&lt;0.1':share>99.95?'&gt;99.9':share.toFixed(1)}%</small>
    </div>`
  }).join('')
}
function bits(m) {
  return Array.from({length:16},(_,i)=>+on(m,i)).join('').match(/..../g).join('/')
}
function miniature(m) {
  let s=''
  for(let i=0;i<16;i++) if(on(m,i)) s+=`<rect x="${(i%4)*10}" y="${Math.floor(i/4)*10}" width="9" height="9"/>`
  return `<svg viewBox="0 0 39 39" aria-hidden="true" fill="currentColor">${s}</svg>`
}
