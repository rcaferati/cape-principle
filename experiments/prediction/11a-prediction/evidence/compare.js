// The scorekeeper has no model of the courier or the timetable.
// All decisions about acceptance use integers. Round only for display.
const comparePost=(()=>{
  'use strict'
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
  const points=n=>100*n/216
  function errors(predicted,actual){
    const signed=predicted-actual
    return {signed,absolute:Math.abs(signed),signedPoints:points(signed),absolutePoints:points(Math.abs(signed))}
  }
  function summarize(panels,key){
    const series=panels.map(p=>p[key])
    const mean=k=>points(series.reduce((sum,e)=>sum+e[k],0))/series.length
    return {
      exactGaps:series.filter(e=>e.signed===0).length,
      meanSignedPoints:mean('signed'),meanAbsolutePoints:mean('absolute'),
      maxAbsolutePoints:Math.max(...series.map(e=>e.absolutePoints))
    }
  }
  return (forecast,observations)=>{
    if(forecast.length!==54||observations.length!==54)throw Error('Missing or extra conditions')
    const panels=observations.map(({display,signal,budget,totals,rows},i)=>{
      const p=forecast[i]
      if(p.display!==display||p.signal!==signal||p.budget!==budget||rows.length!==216||p.rows.length!==216)
        throw Error('Misaligned panel '+i)
      const wrongJobs=[]
      for(let j=0;j<216;j++)if(!same(p.rows[j],rows[j]))wrongJobs.push(j)
      const wrongTotals=Object.keys({...totals,...p.totals}).filter(k=>!same(totals[k],p.totals[k]))
      return {display,signal,budget,wrongJobs,wrongTotals,
        predicted:p.totals.gap,observed:totals.gap,
        forecast:errors(p.totals.gap,totals.gap),zero:errors(0,totals.gap)}
    })
    const wrongJobs=panels.reduce((a,p)=>a+p.wrongJobs.length,0)
    const wrongPanels=panels.filter(p=>p.wrongJobs.length||p.wrongTotals.length).length
    return {exact:wrongPanels===0,wrongJobs,wrongPanels,
      forecast:summarize(panels,'forecast'),zero:summarize(panels,'zero'),panels}
  }
})()
if(typeof module!=='undefined')module.exports=comparePost
