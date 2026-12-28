// This file does not import either evaluation family.
export function calibrate(){
  const costs=[]
  for(const [i,repair] of [[1,1],[0,3],[0,2]].entries())for(const price of repair)
    for(const manifest of [0,1])for(const retry of [0,2])for(const flatten of i===2?[0,2]:[0])
      costs.push(4+price+manifest+retry+flatten)
  const histogram=Array.from({length:Math.max(...costs)+1},(_,budget)=>costs.filter(v=>v<=budget).length)
  const budgets=[]
  for(const level of [15,40,65]){
    const cost=histogram.findIndex((count,b)=>count*100>=level*costs.length && b>(budgets.at(-1)??0))
    if(cost<0||histogram[cost]===costs.length)throw Error('No informative cutoff')
    budgets.push(cost)
  }
  return {plans:costs.length,histogram,budgets}
}
