import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {cases,arms,generate} from './gallery.mjs'
import {features,infer,fit,forecastMasks} from './predict.mjs'
import {recommend,table,summarize,rates,shrink,gain,fixed} from './metrics.mjs'
import {checkDesign,read} from './design-lock.mjs'

export function forecast(albums,labels){
  assert.deepEqual(albums,generate())
  const train=[...cases(albums,'fit')],reserved=[...cases(albums,'test')]
  assert.equal(labels.length,train.length)
  assert(labels.every(k=>[0,1,2].includes(k)))
  const seen=new Set(train.map(x=>JSON.stringify(x.view)))
  assert(!reserved.some(x=>seen.has(JSON.stringify(x.view))))
  const model=fit(train,labels)
  const calibration=summarize(train,labels,train.map(forecastMasks))
  const headroom=rates(calibration.overall[0]).gap
  const threshold=Math.min(1,headroom/4)
  const choices=reserved.map(x=>infer(features(x.view),model.selected))
  const outcomes=reserved.map(forecastMasks)
  for(const [i,o] of outcomes.entries()){
    assert(o.every((m,j)=>(m&outcomes[i-i%4][j])===outcomes[i-i%4][j]))
  }
  const stats=summarize(reserved,choices,outcomes)
  const selected=recommend(stats.overall)
  return {model,calibration,headroom,threshold,selected,choices,outcomes,stats}
}
export function document(p){
  const {model,headroom,threshold,selected,stats}=p
  const b=stats.overall[0],t=stats.overall[selected]
  return [
    '# CAPE 11E · Before opening the reserved albums','',
    '[Design](DESIGN.md) · [Calibration positions](calibration.json) · [All forecasts](predictions.json)','',
    'Choose **'+arms[selected]+'** for the entire collection. Predicted delivery gain **'+fixed(gain(t,b))+' points**. Predicted gap reduction **'+fixed(shrink(t,b))+' points**.','',
    '## Calibration','',
    'Original gap '+fixed(headroom)+' points. Minimum material delivery gain '+fixed(threshold)+' points. The signed comparison uses unrounded counts.','',
    table(p.calibration),'',
    'Fit over '+model.count+' rules. '+model.ties+' tied for first with '+model.wrong+' errors in '+model.decisions+' choices. The first minimum wins.','',
    '`'+JSON.stringify(model.selected)+'`','',
    '## Reserved forecasts','',
    table(stats),'',
    'Won and lost count paired deliveries against Original. All four counts decisions that deliver under every press outcome. The design choice stays fixed across every slice below.','',
    '| Family | Ticks | Interface | Optimum % | Delivery % | Gap (pt) | All four % |',
    '| --- | ---: | --- | ---: | ---: | ---: | ---: |',
    ...stats.cells.map(t=>'| '+[t.family,t.budget,arms[t.arm],...Object.values(rates(t)).map(fixed)].join(' | ')+' |'),
    ''].join('\n')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  checkDesign()
  const p=forecast(JSON.parse(read('albums.json')),JSON.parse(read('calibration.json')))
  process.stdout.write(process.argv.includes('--text')?document(p):JSON.stringify(p)+'\n')
}
