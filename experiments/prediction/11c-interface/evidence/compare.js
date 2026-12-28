// The simulator and the forecaster don't import this module. All paired outcomes
// below are derived from the executed histories, before looking at the forecast.
const compareStudy=(()=>{
  'use strict'
  const check=(ok,where)=>{if(!ok)throw Error('11C mismatch at '+where)}
  const same=(a,b,where)=>check(JSON.stringify(a)===JSON.stringify(b),where)
  const columns='route repairs required paid reason success rejected continuation w oracle v'.split(' ')
  function contrast(before,after){
    const counts=[0,0,0,0]
    let codes='',delivery=0,gap=0
    for(const [i,a] of before.traces.entries()){
      const b=after.traces[i]
      const where=before.family+' job '+i
      same(a.job,b.job,where+' pairing')
      same(a.sprint.pre,b.sprint.pre,where+' observations')
      same(a.sprint.decision,b.sprint.decision,where+' strategy')
      const mass=a.job.extended?1:4
      const code=a.sprint.success?(b.sprint.success?3:1):(b.sprint.success?2:0)
      codes+=code
      counts[code]+=mass
      const difference=b.sprint.success-a.sprint.success
      delivery+=mass*difference
      gap+=mass*(b.oracle.success-a.oracle.success-difference)
      const p=!a.job.extended&&a.sprint.decision.route==='X'
      const need=before.rows[i][2], cheaper=after.rows[i][2]
      check(need-cheaper===(p?before.price-after.price:0),where+' conversion cost')
      check(!difference||(p&&need>7&&cheaper<=7&&difference===1),where+' threshold')
    }
    return {family:before.family,from:before.price,to:after.price,codes,counts,delivery,gap}
  }
  function observe(run){
    check(run.length===6,'panel count')
    const panels=run.map(({family,price,totals,rows,traces},k)=>{
      check(family===(k<3?'book':'clock')&&price===2-k%3,'panel '+k)
      check(traces.length===648&&rows.length===648,'job count')
      return {family,price,rows,totals}
    })
    const contrasts=[]
    for(let i=0;i<run.length;i++)for(let j=i+1;j<run.length;j++)
      if(run[i].family===run[j].family)contrasts.push(contrast(run[i],run[j]))
    return {study:'CAPE 11C',columns,panels,contrasts}
  }
  // Compare in exact integer units. Only the scores for reporting use points.
  function score(forecast,observed){
    const primary=observed.contrasts.filter(c=>c.from===2)
    const clocks=primary.filter(c=>c.family==='clock')
    function evaluate(cases,method){
      function metric(name){
        const rows=cases.map(c=>{
          const value=method(c)?.[name]??0
          const error=value-c[name]
          return {family:c.family,to:c.to,predicted:value,actual:c[name],error,absolute:Math.abs(error)}
        })
        const points=100/1620
        const average=f=>rows.reduce((s,r)=>s+r[f],0)*points/rows.length
        return {rows,biasPoints:average('error'),maePoints:average('absolute'),
          maxPoints:Math.max(...rows.map(r=>r.absolute))*points}
      }
      return {delivery:metric('delivery'),gap:metric('gap')}
    }
    const predict=(c,family=c.family)=>forecast.contrasts.find(d=>d.family===family&&d.from===c.from&&d.to===c.to)
    return {mechanism:evaluate(primary,c=>predict(c)),unchanged:evaluate(primary,()=>null),
      copyBook:evaluate(clocks,c=>predict(c,'book')),unchangedClocks:evaluate(clocks,()=>null)}
  }
  function compare(forecast,run){
    const observed=observe(run)
    for(const [k,p] of observed.panels.entries()){
      const pre=forecast.panels[k],label=p.family+' price '+p.price
      for(const [i,r] of p.rows.entries())same(r,pre.rows[i],label+' job '+i)
      same(p.totals,pre.totals,label+' totals')
      same(observed.contrasts[k],forecast.contrasts[k],'contrast '+k)
    }
    same(observed,forecast,'complete record')
    return {...observed,scores:score(forecast,observed)}
  }
  return {observe,score,compare}
})()
if(typeof module!=='undefined')module.exports=compareStudy
