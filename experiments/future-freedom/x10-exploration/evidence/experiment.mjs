import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

export function measure(){
  const rows=[]
  let paths=0, cheaper=0, equal=0
  for(const n of [4,8])for(const e of [1,2,3])for(const s of [1,2,3])for(let u=0;u<=12;u++){
    const table=model.compare(n,e,s,u)
    paths+=verify(n,e,s,u,table)
    const [canvas,drafts,parts]=Object.values(table).map(plans=>plans.map(p=>p.total))
    rows.push({n,e,s,u,canvas,drafts,parts})
    if(u===0)canvas.forEach((c,i)=>{
      assert(c>=drafts[i])
      if(c>drafts[i])cheaper++
      else equal++
    })
  }
  return {settings:rows.length,verifiedDeliveryPaths:paths,uniqueCanvasVsDrafts:{cheaperWithDrafts:cheaper,equal},
    units:'n distinct designs, e per canvas change, s per saved copy, u component setup. Arrays give minimum calls including delivery for k=1 through n.',
    rows,example:{n:8,e:3,s:1,u:6,plans:model.compare()}}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const report=measure(), file=new URL('results.json',import.meta.url)
  const data=JSON.stringify(report,null,2).replace(/\[\s+([\d,\s]+)\s+\]/g,(_,s)=>'['+s.trim().replace(/\s+/g,' ')+']')+'\n'
  const flag=process.argv[2]
  if(flag==='--write')writeFileSync(file,data)
  else if(flag==='--check')assert(readFileSync(file,'utf8')===data,'snapshot drift')
  else if(!flag)process.stdout.write(data)
  else throw Error('Use --check or --write')
  if(flag)console.log(report.settings,report.verifiedDeliveryPaths,report.uniqueCanvasVsDrafts)
}
