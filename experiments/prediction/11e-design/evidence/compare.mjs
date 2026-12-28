import {bits,route} from './gallery.mjs'
import {gain,shrink,rate} from './metrics.mjs'
export function interval(rows,choices,outcomes,arm){
  const byAlbum=new Map()
  rows.forEach(({album,order,arm:a},i)=>{
    if(!byAlbum.has(album.id))byAlbum.set(album.id,0)
    const sign=Number(a===arm)-Number(a===0)
    const count=bits(outcomes[i][route(order,choices[i])])
    byAlbum.set(album.id,byAlbum.get(album.id)+sign*count)
  })
  const values=[...byAlbum.values()]
  let x=11005
  const gains=Array.from({length:2000},()=>{
    let sum=0
    for(let group=0;group<96;group+=32)for(let j=0;j<32;j++){
      x=(Math.imul(x,1664525)+1013904223)>>>0
      sum+=values[group+(x>>>27)]
    }
    return rate(sum,96*3*6*4)
  }).sort((a,b)=>a-b)
  return [gains[49],gains[1949]]
}
export function compare(rows,p,r){
  const {selected:s}=p,actual=r.stats.overall,forecast=p.stats.overall
  const [b]=actual,t=actual[s]
  const bestDelivery=actual.findIndex(d=>d.delivery===Math.max(...actual.map(a=>a.delivery)))
  const bestGap=actual.findIndex(d=>d.gap===Math.min(...actual.map(a=>a.gap)))
  const delta=gain(t,b),reduction=shrink(t,b),expectedGain=gain(forecast[s],forecast[0])
  const regret=gain(actual[bestDelivery],t),gapRegret=shrink(actual[bestGap],t)
  const ci=interval(rows,r.choices,r.outcomes,s)
  const primary=p.headroom>0&&delta>=p.threshold&&reduction>0&&t.sure>=b.sure&&ci[0]>0&&regret<=1
  const correct=r.choices.filter((k,i)=>k===p.choices[i]).length
  const errors=r.stats.cells.map((a,i)=>rate(p.stats.cells[i].gap-a.gap,4*a.n))
  return {selected:s,bestDelivery,bestGap,gain:delta,reduction,expectedGain,gainError:expectedGain-delta,
    regret,gapRegret,interval:ci,beatsMean:3*t.delivery>actual.slice(1).reduce((v,a)=>v+a.delivery,0),
    primary,numerical:Math.abs(expectedGain-delta)<=2,correct,mae:errors.reduce((sum,v)=>sum+Math.abs(v),0)/errors.length}
}
