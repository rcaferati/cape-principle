// CAPE 08. Investment credits buy permanent upgrades. The operating allowance
// is replenished for every attempt and cannot be traded for credits.
const CapeAllocation = (function (task, interaction) {
  'use strict'
  const {size,unit,maximum} = task
  const maxPrice = 4, maxCredits = (6*6+100)*maxPrice
  function integer(value,min,max) {
    if (!Number.isInteger(value) || value<min || value>max)
      throw new RangeError('Expected an integer from '+min+' to '+max)
  }
  function validate(b,m,d) {
    integer(b,0,maximum)
    integer(m,1,maxPrice)
    integer(d,1,maxPrice)
  }

  // Invert the inspection constraint. At each search tier, how many percentage
  // points must be automatic to guarantee a packet of n titles?
  function prices(n,b,m=1,d=1) {
    validate(b,m,d)
    integer(n,0,size)
    return Array.from({length:7},(_,j)=>{
      const excess = (10-j)*n+n*n-unit*b
      const p = excess<=0 ? 0 : Math.ceil(100*excess/(n*n))
      const agent = m*j*j
      if (p>100) return {j,agent,p:null,tool:null,cost:null}
      return {j,agent,p,tool:d*p,cost:agent+d*p}
    })
  }

  function minimum(n,b,m=1,d=1) {
    const feasible = prices(n,b,m,d).filter(row=>row.cost!==null)
    if (!feasible.length) return null
    const cost = Math.min(...feasible.map(row=>row.cost))
    return {cost,plans:feasible.filter(row=>row.cost===cost)}
  }

  // For each earmarked amount, buying the highest affordable tier on both
  // sides weakly improves coverage. Some credits can remain unusable.
  function optimize(U,b,m=1,d=1) {
    integer(U,0,maxCredits)
    validate(b,m,d)
    const rows = Array.from({length:U+1},(_,x)=>{
      const y = U-x, j = Math.min(6,Math.floor(Math.sqrt(x/m)))
      const p = Math.min(100,Math.floor(y/d))
      const k = interaction.compare(b,10*j,p).joint
      return {x,y,j,p,k,unused:U-m*j*j-d*p}
    })
    const peak = Math.max(...rows.map(row=>row.k))
    const winners = rows.filter(row=>row.k===peak).map(row=>row.x)
    const cheapest = minimum(peak,b,m,d)
    const next = peak===size ? null : minimum(peak+1,b,m,d)
    if (!cheapest || cheapest.cost>U || (next && next.cost<=U))
      throw Error('Investment and coverage calculations disagree')
    const original = interaction.compare(b,0,0).original
    return {U,b,m,d,rows,peak,winners,cheapest,next,original}
  }

  // Execute the original solver on an input that forces all search strategies
  // to their worst case. It independently checks the answers and every flag.
  function trace(n,b,j,p) {
    integer(n,1,size)
    integer(b,0,maximum)
    integer(j,0,6)
    integer(p,0,100)
    const packet = Array(n).fill(10)
    const result = task.run(packet,10*j,p)
    const fits = task.run(packet,10*j,p,unit*b).complete
    if (fits!==(result.total<=unit*b)) throw Error('Solver disagrees with inspection count')
    return {...result,fits}
  }
  return {size,unit,maximum,maxCredits,maxPrice,prices,minimum,optimize,trace}
})(typeof module==='undefined' ? CapeUpgrades : require('../06-upgrades/model.js'),
   typeof module==='undefined' ? CapeInteraction : require('../07-interaction/model.js'))

if (typeof module!=='undefined') {
  module.exports = CapeAllocation
  if (require.main===module) {
    console.table([[100,50],[36,6],[36,30],[36,63],[36,134],[36,768]].map(([U,b])=>{
      const {peak,winners,cheapest,next} = CapeAllocation.optimize(U,b)
      return {credits:U,inspections:10*b,agent:winners.join(', '),sizes:peak,
        cheapest:cheapest.cost,next:next?.cost ?? 'unreachable'}
    }))
  }
}
