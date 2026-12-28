import {pathToFileURL} from 'node:url'
import {readFileSync, writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

export function measure(){return verify(model)}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const flag=process.argv[2]
  if(process.argv.length>3||![undefined,'--check','--write'].includes(flag))throw Error('Use --check or --write')
  const path=new URL('results.json',import.meta.url)
  const result=measure()
  const text=JSON.stringify(result,null,2).replace(/\[\s+([\d,\s]+)\s+\]/g,(_,v)=>'['+v.trim().replace(/\s+/g,'')+']')+'\n'
  if(!flag)process.stdout.write(text)
  else{
    if(flag==='--write')writeFileSync(path,text)
    else assert(readFileSync(path,'utf8')===text,'Verified sweep differs from saved ledger')
    console.log('A3 verified',result.checked)
  }
}
