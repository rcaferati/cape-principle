import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import m from './model.js'
import {verify} from './verify.mjs'
const rows=m.sweep()
const checked=verify(m,rows)
const rest=rows.filter(r=>!['4433','4334'].includes(r.table.join('')))
assert.equal(rest.length,623)
const summary=m.summarize(rows),reserved=m.summarize(rest)
const result={checked,summary,reserved,units:'depths 1,2. signs = early leads, tie, late leads. pair = neither, late only, early only, both. guaranteed = early, late, ignore, out of 4 orders and namings. oracle = early, late out of 2 worlds. firstDifference = priority, rotation, world.',
  perTrial:m.run(m.lure,1,'late',0).costs,rows}
const bytes=JSON.stringify(result,null,2).replace(/\[\s+([\d,\s]+)\s+\]/g,(_,s)=>'['+s.trim().replace(/\s+/g,' ')+']')+'\n'
const file=new URL('results.json',import.meta.url),flag=process.argv[2]
if(!flag)process.stdout.write(bytes)
else if(flag==='--check')assert(readFileSync(file,'utf8')===bytes,'Forecast snapshot drift')
else if(flag==='--write')writeFileSync(file,bytes)
else throw Error('Use --check or --write')
if(flag)console.log(checked,summary,reserved)
