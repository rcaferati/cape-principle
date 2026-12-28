// One read opens the next two records. A–H always identify the same eight documents.
const CoverageLab = (() => {
  'use strict'
  const original='ABCDEFGH'
  const docs=[...original]
  const budgets=[0,1,2,3,4]
  const workloads=[...Array.from({length:101},(_,i)=>i),...docs]

  function pairings(remaining) {
    if (!remaining.length) return ['']
    const out=[]
    for (const [i,left] of remaining.entries()) for (const right of remaining.slice(i+1)) {
      const rest=remaining.filter(d=>d!==left && d!==right)
      for (const tail of pairings(rest)) out.push(left+right+tail)
    }
    return out
  }
  const layouts=pairings(docs)
  const choices=new Set(layouts)
  const cost=(layout,d)=>1+Math.floor(layout.indexOf(d)/2)
  const prices=layout=>docs.map(d=>cost(layout,d))
  function compare(layout,b) {
    if(!choices.has(layout) || !budgets.includes(b)) throw RangeError('Invalid layout or budget')
    const first=original.slice(0,2*b)
    const second=layout.slice(0,2*b)
    const sets={both:'', first:'', second:'', neither:''}
    for(const d of docs) {
      const label=first.includes(d) ? (second.includes(d)?'both':'first') :
        (second.includes(d)?'second':'neither')
      sets[label]+=d
    }
    return {first,second,sets}
  }

  // Costs and weights are integers. One workload tick is 0.25 percentage points.
  function weight(d,w) {
    if(!docs.includes(d)) throw RangeError('Unknown document')
    if(typeof w==='string' && docs.includes(w)) return d===w?400:0
    if(!Number.isInteger(w)||w<0||w>100) throw RangeError('Unknown workload')
    return d<='D' ? w : 100-w
  }
  const score=(reached,w)=>[...reached].reduce((s,d)=>s+weight(d,w),0)
  const rowsFor=b=>workloads.map(w=>({
    b,w,baseline:score(original.slice(0,2*b),w),min:400,max:0,ahead:0,tied:0,behind:0
  }))
  function sweep() {
    const rows=[], overlap=[]
    for(const b of budgets) {
      const summaries=rowsFor(b)
      const shared=Array(9).fill(0)
      for(const layout of layouts) {
        const {second,sets}=compare(layout,b)
        shared[sets.both.length]++
        for (const row of summaries) {
          const value=score(second,row.w)
          row.min=Math.min(row.min,value)
          row.max=Math.max(row.max,value)
          if(value===row.baseline) row.tied++
          else if(value>row.baseline) row.ahead++
          else row.behind++
        }
      }
      rows.push(...summaries)
      overlap.push(shared)
    }
    return {original,layouts,overlap,rows}
  }
  return {original,docs,budgets,workloads,layouts,compare,prices,weight,score,sweep}
})()

if(typeof module!=='undefined' && module.exports) module.exports=CoverageLab
