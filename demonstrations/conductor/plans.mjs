import {arms,ensemble,ordered,total,score,fallback,candidates} from './conductor.mjs'

// Each reduced word maps to its target in submission order. If it contains
// exceptions to a broadcast, placing that broadcast last erases them.
export function choose(target,k,fee=0,policy='mandatory',goal='possible') {
  if (typeof target!=='string' || !/^[0-3]{6}$/.test(target)) throw TypeError('Invalid score')
  if (!arms.includes(k) || !Number.isInteger(fee) || fee<0 || fee>3 ||
      !['mandatory','optional'].includes(policy) || !['possible','reliable'].includes(goal)) throw Error('Invalid route')
  const options=[]
  const routes=ordered(k)&&policy==='optional'?[k,fallback[k]]:[k]
  for (const word of candidates(target,ensemble(k))) {
    for (const route of routes) {
      const stable=ordered(route)||word.length<2||word[0]<24
      if (goal==='reliable' && !stable) continue
      const surcharge=ordered(route)&&word.length?fee:0
      options.push({word,route,stable,surcharge,price:word.length+surcharge})
    }
  }
  // At the same price prefer a guarantee, then a smaller program.
  return options.sort((a,b)=>a.price-b.price||Number(b.stable)-Number(a.stable)||a.word.length-b.word.length)[0]
}
export function priceTable() {
  const byArm={}
  for(const k of arms) {
    const row=byArm[k]={possible:new Uint8Array(total),reliable:new Uint8Array(total)}
    for (let i=1;i<total;i++) {
      const target=score(i)
      row.possible[i]=choose(target,k).price
      row.reliable[i]=choose(target,k,0,'mandatory','reliable').price
    }
  }
  return byArm
}
// 64 percussion trios, each with one center and 9, 27, 27 melodic choices.
// Ring index counts changes in bass, piano, strings relative to the opening.
export function layout() {
  const rings=[[],[],[],[]]
  for(let i=0;i<64;i++) rings[score(i).replaceAll('0','').length].push(i)
  const points=[]
  for(let group=0;group<64;group++) {
    for(let r=0;r<4;r++) rings[r].forEach((melody,j)=>{
      const id=group*64+melody
      const a=2*Math.PI*(j/rings[r].length)-Math.PI/2+(r===2?Math.PI/27:0)
      const radius=[0,12,23,32][r]
      points[id]={x:40+80*(group%8)+Math.cos(a)*radius,y:40+80*Math.floor(group/8)+Math.sin(a)*radius}
    })
  }
  return points
}
