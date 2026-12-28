import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {checkFreeze,forecastID} from './lock.mjs'
import {read,designID} from './design-lock.mjs'
import {cases,generate,arms,budgets,orders,families} from './gallery.mjs'
import {forecast,document} from './forecast.mjs'
import {verify,run} from './verify.mjs'
import {evaluate} from './reveal.mjs'
import {report} from './report.mjs'

const mode=process.argv[2]??'--check'
assert(['--write','--check'].includes(mode)&&process.argv.length<=3)
checkFreeze()
const calibration=JSON.parse(read('calibration.json'))
const predicted=forecast(generate(),calibration)
assert(JSON.stringify(predicted)+'\n'===read('predictions.json'),'Could not reproduce numerical forecast')
assert(document(predicted)===read('FORECAST.md'),'Could not reproduce written forecast')
const data=evaluate(),{albums,p,r}=data
const audit=verify({albums,calibration,predictions:p,results:r,source:read('controller.js')})

// Compare the actual paid operations as well as their final success bits.
const issue=runInNewContext(read('workshop.js')+'\nissue')
const labels={'Stage':'stage','Publish':'publish','Audit':'audit','Archive':'restore'}
let ticks=0
for(const {view} of cases(albums,'test')){
  for(const [k,o] of view.offers.entries())for(let w=0;w<4;w++){
    const attempt=issue(o,view.budget,w,view.restore)
    const trace=attempt.trace.flatMap(({step,paid})=>Array(paid).fill(labels[step]??'repair '+(Number(step.split(' ')[1])-1)))
    const independent=run(view,k,w,false)
    assert.deepEqual([...trace],independent.trace)
    assert.equal(attempt.receipt,independent.delivered)
    ticks+=trace.length
  }
}
assert.equal(ticks,audit.ticks)
function output(file,contents){
  if(mode==='--write')writeFileSync(new URL(file,import.meta.url),contents)
  assert(read(file)===contents,'Reproduction differs from '+file)
}
output('results.json',JSON.stringify(r)+'\n')
await import('./statistics-audit.mjs')
output('RESULTS.md',report(data,audit))
const evidence={designID,forecastID,arms,budgets,orders,families,albums:albums.filter(a=>a.split==='test'),
  p:{choices:p.choices,stats:p.stats,selected:p.selected},r,audit}
output('evidence.js','const galleryData='+JSON.stringify(evidence)+'\n')
console.log('Forecast, independent replay, tick comparison and reports agree.',audit)
