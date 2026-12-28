// Compare exact job identities, measurements, rankings and aggregates.
// Errors in this module are forecast minus observed. They do not measure
// the agent's own errors in estimating the quality of the three alternatives.
const scorePress=(()=>{
  'use strict'
  const identical=(x,y)=>JSON.stringify(x)===JSON.stringify(y)
  function stats(){
    return {n:0,wrongChoices:0,wrongGaps:0,signed:0,absolute:0,maximum:0}
  }
  function update(stat,choice,gap,actual){
    const e=gap-actual[13]
    stat.n++
    stat.wrongChoices+=Number(choice!==actual[0][0])
    stat.wrongGaps+=Number(e!==0)
    stat.signed+=e
    stat.absolute+=Math.abs(e)
    stat.maximum=Math.max(stat.maximum,Math.abs(e))
  }
  const report=s=>({...s,bias:s.signed/s.n,mae:s.absolute/s.n})
  function landmarks(panels,key){
    const minimum=Math.min(...panels.map(p=>p.totals[key]))
    return panels.filter(p=>p.totals[key]===minimum).map(p=>p.weight)
  }
  function contrast(panels){
    const before=panels[0],after=panels[50]
    const x=before.rows[0],y=after.rows[0],control=after.rows[6]
    const a=before.totals,b=after.totals
    return {
      deltaValuationMAE:(b.abs100-a.abs100)/16200,deltaInferior:b.inferior-a.inferior,
      deltaLoss:b.gap-a.gap,deltaMeanGap:(b.gap-a.gap)/54,
      allThreeImprove:y[4].every((v,i)=>Math.abs(v)<Math.abs(x[4][i])),
      chosenValueFalls:y[11]<x[11],control:control[4].every(e=>e!==0)&&control[0]===control[1],
      minimumValuationWeights:landmarks(panels,'abs100'),minimumGapWeights:landmarks(panels,'gap'),
      fewestInversionWeights:landmarks(panels,'inversions')
    }
  }
  return function compare(prior,panels){
    if(panels.length!==101||prior.length!==101)throw Error('Incomplete experiment')
    const allPred=stats(),allFresh=stats()
    let wrongRows=0,wrongPanels=0
    const comparisons=panels.map((p,w)=>{
      const f=prior[w]
      if(f.weight!==w||p.weight!==w||f.rows.length!==54||p.rows.length!==54)
        throw Error('Misaligned weight '+w)
      const pred=stats(),fresh=stats(),mismatches=[]
      const errors=p.rows.map((observed,i)=>{
        const forecast=f.rows[i],base=prior[0].rows[i]
        if(!identical(forecast,observed))mismatches.push(i)
        for(const s of [pred,allPred])update(s,forecast[0][0],forecast[13],observed)
        for(const s of [fresh,allFresh])update(s,base[0][0],base[13],observed)
        const a=forecast[13]-observed[13],b=base[13]-observed[13]
        return [a,Math.abs(a),b,Math.abs(b)]
      })
      const wrongTotals=Object.keys({...p.totals,...f.totals}).filter(k=>f.totals[k]!==p.totals[k])
      wrongRows+=mismatches.length
      if(mismatches.length||wrongTotals.length)wrongPanels++
      const t=p.totals
      return {weight:w,mismatches,wrongTotals,errors,forecast:report(pred),fresh:report(fresh),
        valuationMAE:t.abs100/16200,inferiorRate:t.inferior/54,
        lossWhenInferior:t.inferior?t.gap/t.inferior:null,meanGap:t.gap/54}
    })
    const primary=contrast(panels)
    return {exact:wrongPanels===0,wrongRows,wrongPanels,primary,
      counterexample:primary.allThreeImprove&&primary.chosenValueFalls,
      forecast:report(allPred),fresh:report(allFresh),
      errorColumns:['forecastSigned','forecastAbsolute','freshSigned','freshAbsolute'],comparisons}
  }
})()
if(typeof module!=='undefined')module.exports=scorePress
