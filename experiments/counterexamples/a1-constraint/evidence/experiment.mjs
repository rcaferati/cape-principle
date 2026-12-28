import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

export function snapshot(){
  const reports=verify(model)
  const results={pairs:['neither','open only','alternative only','both'],
    distribution:['plain successes','flagged successes','orders with these counts'],
    conditions:'All tied priority orders held constant over up to three edits. Every target and order counts once in each arm. Weighted cells use a 100-fold integer scale. See README.md.',
    reports}
  return JSON.stringify(results,null,2).replace(/\[\s+([\d,\s]+)\s+\]/g,(_,v)=>'['+v.trim().replace(/\s+/g,' ')+']')+'\n'
}
export function summary(result){
  const studies=JSON.parse(result).reports.map(({key,orders,runs})=>
    [key,runs.map(r=>({counts:r.comparison.counts,examples:r.examples.masked,
      distribution:r.distribution.open,bySlot:r.bySlot,orders}))])
  return '// Generated from the independently checked sweep by experiment.mjs.\n'+
    'const A1Summary = '+JSON.stringify(Object.fromEntries(studies))+'\n'
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const flag=process.argv[2]
  if(process.argv.length>3||![undefined,'--check','--write'].includes(flag))throw Error('Use --check or --write')
  const result=snapshot()
  const file=new URL('results.json',import.meta.url)
  const display=new URL('summary.js',import.meta.url)
  if(flag==='--check'){
    assert(readFileSync(file,'utf8')===result,'A1 snapshot differs')
    assert(readFileSync(display,'utf8')===summary(result),'A1 display summary differs')
  }else if(flag==='--write'){
    writeFileSync(file,result)
    writeFileSync(display,summary(result))
  }
  else process.stdout.write(result)
  if(flag) console.log('Verified A1',JSON.parse(result).reports.map(x=>x.checked))
}
