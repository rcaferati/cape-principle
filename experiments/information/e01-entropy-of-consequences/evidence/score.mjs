import {priors,toler} from './protocol.mjs'
import {readFileSync} from 'node:fs'
const limits=JSON.parse(readFileSync(new URL('predictions.json',import.meta.url)))
export function score(cells){
  const {open:o,seal:c}=Object.fromEntries(cells.filter(x=>x.n===8).map(x=>[x.mode,x]))
  const [of,op,os,oa]=o.metrics.uniform.views, [cf,cp,cs,ca]=c.metrics.uniform.views
  const a=o.controls,b=c.controls
  const checks=[
    cells.every(x=>priors.every(p=>{
      const v=x.metrics[p].views
      return v.every(({h,lost},i)=>h+toler>=(v[i-1]?.h??0)&&lost>=-toler&&Math.abs(h+lost-v[3].h)<=toler)
    })),
    cells.every(({metrics:m})=>Math.abs(m.early.views[3].h-m.late.views[3].h)<toler&&
      m.uniform.views.every(({groups},i)=>m.early.views[i].groups===groups&&m.late.views[i].groups===groups)),
    [of,op,os,oa,cf,cp,ca].every((w,i)=>w.groups===[1,128,1430,40320,8,128,40320][i]),
    a.silent.final===0&&a.silent.history===0&&a.regress.final===5040&&a.regress.history===1&&
      b.silent.final===5040&&b.silent.history===5040&&b.regress.final>b.regress.history,
    cells.filter(x=>x.n>=4).every(x=>{
      const q=(kind,summary)=>x.probes.find(p=>p.kind===kind&&p.summary===summary)
      return ['guarded','all'].every(s=>q('arrive',s).ambiguous===0)&&q('withdraw','all').ambiguous===0&&
        (x.mode==='open'||q('arrive','snapshots').witness?.a.length===2)&&q('withdraw','guarded').witness?.a.length===2
    })
  ]
  const forecasts=[op.h,cp.h-op.h,cs.groups,o.metrics.late.views[1].h-o.metrics.early.views[1].h,
    c.metrics.early.views[0].h-c.metrics.late.views[0].h,cs.h-cp.h,cp.lost/ca.h]
  return Object.keys(limits).map((id,i)=>{
    if(i<checks.length)return {id,pass:checks[i]}
    const [lo,hi]=limits[id],v=forecasts[i-checks.length]
    return {id,pass:v>=lo&&(hi===null||v<=hi)}
  })
}
