import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import model from './model.js'
import {verify} from './verify.mjs'

export function measure(){
  const studies=[],checks={}
  for(const f of ['development','varied','sparse']){
    const data=model.summarize(f)
    checks[f]=verify(model,data)
    studies.push(data)
  }
  return {
    coding:'Rows contain policy, LL/LR/RL/RR payoffs, priority, and six arm arrays in declared order. Each has eight turn outcomes. Convert each integer to five base-four digits including leading zeros for the four practice leaves and the final leaf.',
    arms:model.arms,leafOrder:model.labels,checks,studies
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const arg=process.argv[2]
  if(![undefined,'--check','--write'].includes(arg)||process.argv.length>3)throw Error('Expected --check or --write')
  const data=measure()
  const text=JSON.stringify(data,null,2).replace(/\[\s+(\d+(?:,\s+\d+)+)\s+\]/g,(_,s)=>'['+s.replace(/\s+/g,'')+']')+'\n'
  const file=new URL('./results.json',import.meta.url)
  if(arg==='--write')writeFileSync(file,text)
  else if(arg==='--check')assert.equal(readFileSync(file,'utf8')===text,true,'Results diverge from verified snapshot')
  else process.stdout.write(text)
  if(arg)console.log('Verified',data.checks)
}
