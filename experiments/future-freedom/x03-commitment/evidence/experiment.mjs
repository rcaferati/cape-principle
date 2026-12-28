import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import model from './model.js'
import {verify} from './verify.mjs'

export function measure() {
  const all=model.sweep()
  const checked=verify(all)
  const rows=all.map(({budget,reveal,prep,turn,results})=>
    [budget,reveal,prep,turn,...model.modes.map(k=>results[k].count)])
  const tally=[0,0,0]
  for (const row of rows) tally[1+Math.sign(row[5]-row[4])]++
  const witnesses=[[2,1,1,null],[2,1,2,null],[3,1,2,null],[2,1,1,0]].map(args=>model.solve(...args))
  return {checked, columns:['slots','reveal after','shared prep','switch cost (null = locked)','early','shared','hybrid'],
    units:'Distinct briefs retained out of two. Each row is one setting.',
    comparisons:{earlyLeads:tally[0],tie:tally[1],sharedLeads:tally[2]},rows,witnesses}
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const result=measure(), file=new URL('results.json',import.meta.url)
  const data=JSON.stringify(result,null,2).replace(/\[\s+([\d,\snull]+)\s+\]/g,(_,s)=>'['+s.trim().replace(/\s+/g,' ')+']')+'\n'
  const arg=process.argv[2]
  if(arg==='--write')writeFileSync(file,data)
  else if(arg==='--check')assert.equal(readFileSync(file,'utf8')===data,true,'snapshot drift')
  else if(!arg)process.stdout.write(data)
  else throw Error('Use --check or --write')
  if(arg)console.log(result.checked,result.comparisons)
}
