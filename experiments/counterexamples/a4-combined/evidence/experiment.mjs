import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {verify} from './verify.mjs'
import {calibrate} from './calibrate.mjs'
import m from './model.js'
const calibration=calibrate()
assert.deepEqual(calibration.budgets,m.budgets)
const panels=m.sweep()
const checked=verify(m,panels)
const bounded=panels.filter(p=>p.agent!=='optimal')
const primary=bounded.filter(p=>p.budget===7)
const decisions={primaryReversals:primary.filter(p=>p.delta>0).length,
  practicalPasses:primary.filter(p=>p.delta>=81).length,
  spreadsAtLeastFive:bounded.filter(p=>p.spread>=81).length}
const result={calibration,checked,decisions,conventions:'See README.md. Scores per 1620 weighted cases. Conditions and guarantee per 270. Plain and extended counts per 324 each. Each hexadecimal byte gives the eight success flags for one paired job, bit 0 = 000.',panels}
const data=JSON.stringify(result,null,2).replace(/\[\s+([\d,\snull]+)\s+\]/g,(_,s)=>'['+s.trim().replace(/\s+/g,' ')+']')+'\n'
const path=new URL('results.json',import.meta.url),arg=process.argv[2]
if(arg==='--write')writeFileSync(path,data)
else if(arg==='--check')assert(readFileSync(path,'utf8')===data,'Combined snapshot drift')
else if(!arg)process.stdout.write(data)
else throw Error('Use --check or --write')
if(arg)console.log(checked,decisions)
