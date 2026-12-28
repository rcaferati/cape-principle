import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

export const here=name=>new URL(name,import.meta.url)
export const raw=name=>readFileSync(here(name))
export const json=name=>JSON.parse(raw(name))
export const digest=data=>createHash('sha256').update(data).digest('hex')
export const save=(name,data)=>writeFileSync(here(name),data,{flag:'wx'})
export const run=(cmd,...args)=>execFileSync(cmd,args,{cwd:here('.'),encoding:'utf8'})
const inputs=['DESIGN.md','FORECAST.md','predictions.json','map.json','sealed.py','forecast.mjs',
  'model.mjs','score.mjs','verify.py','audit.py','lock.mjs','experiment.mjs']
const writeOrVerify=(file,names,create)=>{
  const expected=names.map(name=>digest(raw(name))+'  '+name+'\n').join('')
  if(create) save(file,expected)
  assert.equal(raw(file).toString(),expected,file+' drift')
  return digest(expected)
}
const design=create=>{
  assert.equal(digest(raw('sealed.py')),'9162227501cdfcd7cb1b9b39f97634362ffc1bbcae21eda5b1d0d317153a97ce')
  return writeOrVerify('design.sha256',inputs,create)
}
export function guard(create=false){
  design(false)
  const predicted=run(process.execPath,'forecast.mjs')
  if(create) save('bounds.json',predicted)
  assert.equal(raw('bounds.json').toString(),predicted,'forecast drift')
  return writeOrVerify('freeze.sha256',['design.sha256','bounds.json'],create)
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const op=process.argv[2]
  assert([undefined,'--design','--forecast'].includes(op))
  console.log(op==='--design'?design(true):guard(op==='--forecast'))
}
