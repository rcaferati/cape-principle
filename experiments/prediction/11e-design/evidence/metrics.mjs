import {arms,route,bits,families,budgets} from './gallery.mjs'
export const fixed=n=>n.toFixed(2)
export const rate=(n,d)=>100*n/d
export function total(){
  return {n:0,optimal:0,delivery:0,gap:0,sure:0,possibleSure:0,impossible:0,badDefault:0,won:0,lost:0,wonSure:0,lostSure:0}
}
export function add(t,options,actual,original){
  const v=Math.max(...options.map(bits)),s=bits(actual)
  t.n++
  t.optimal+=v
  t.delivery+=s
  t.gap+=v-s
  t.sure+=Number(actual===15)
  t.possibleSure+=Number(v===4)
  t.impossible+=Number(v===0)
  t.badDefault+=Number(bits(options[0])<v)
  t.won+=bits(actual&~original)
  t.lost+=bits(original&~actual)
  t.wonSure+=Number(actual===15&&original!==15)
  t.lostSure+=Number(original===15&&actual!==15)
}
export function rates(t){
  return {optimal:rate(t.optimal,4*t.n),delivery:rate(t.delivery,4*t.n),gap:rate(t.gap,4*t.n),sure:rate(t.sure,t.n)}
}
export function summarize(rows,choices,outcomes){
  const overall=arms.map(total)
  const cells=families.flatMap(family=>budgets.flatMap(budget=>arms.map((name,arm)=>({family,budget,arm,...total()}))))
  let original
  rows.forEach(({order,arm,budget,album},i)=>{
    const m=outcomes[i][route(order,choices[i])]
    if(arm===0)original=m
    const j=(families.indexOf(album.family)*3+budgets.indexOf(budget))*4+arm
    add(overall[arm],outcomes[i],m,original)
    add(cells[j],outcomes[i],m,original)
  })
  return {overall,cells}
}
export function recommend(overall){
  // Old ceiling must be preserved per case. A forecast loss of delivery is ineligible.
  return overall.map((_,i)=>i).filter(i=>overall[i].delivery>=overall[0].delivery)
    .sort((a,b)=>overall[a].gap-overall[b].gap||overall[b].delivery-overall[a].delivery||a-b)[0]
}
export function gain(t,b){return rate(t.delivery-b.delivery,4*b.n)}
export function shrink(t,b){return rate(b.gap-t.gap,4*b.n)}
export function table(stats){
  return ['| Interface | Optimum % | Delivery % | Gap (pt) | All four % | Gain (pt) | Won | Lost |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ...stats.overall.map((t,i)=>'| '+[arms[i],...Object.values(rates(t)).map(fixed),fixed(gain(t,stats.overall[0])),t.won,t.lost].join(' | ')+' |')].join('\n')
}
