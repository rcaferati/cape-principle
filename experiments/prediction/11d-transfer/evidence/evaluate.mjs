import assert from 'node:assert/strict'
import {jobs,simulate,outcome} from './model.mjs'
import {makeAudit} from './verify.mjs'
import {dispatch} from './reveal.mjs'

export function evaluate(sites,labels){
  const conditions=[],audit=makeAudit(sites)
  let fitted=0,calibrationGap=0
  const counters={fit:[0,0,0],reserved:[0,0,0]}
  for(const job of jobs(sites)){
    const row=simulate(job,sites,dispatch)
    const {masks,...score}=outcome(row)
    assert.deepEqual(score,audit.check(row))
    const {family,design,site,order,slack,position}=row
    const isFit=family<2&&design<2
    const count=counters[isFit?'fit':'reserved']
    count[0]++;count[1]+=12
    for(const steps of row.runs.flat())count[2]+=steps.length
    if(isFit){
      assert.equal(position,labels[fitted++],'Calibration drift')
      calibrationGap+=score.g
      continue
    }
    if(site===1&&order==='ABC')conditions.push({family,design,slack,rows:[]})
    conditions.at(-1).rows.push([site,order,position,score.chosen,...masks,score.v,score.s,score.g,score.safe])
  }
  assert.equal(fitted,1728)
  const totals=audit.finish()
  assert.equal(totals.ticks,counters.fit[2]+counters.reserved[2])
  return {conditions,calibrationGap,audit:{...totals,counters}}
}
