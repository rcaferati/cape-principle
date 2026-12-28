import {readFileSync, writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

const flag=process.argv[2]
if(process.argv.length>3 || ![undefined,'--check','--write'].includes(flag))
  throw Error('Use node experiment.mjs [--check | --write]')
const snapshot=model.sweep()
const checks=verify(model,snapshot)
const file=new URL('results.json',import.meta.url)
const text=JSON.stringify({...snapshot,checks},null,2).replace(/\[\s+(-?\d+(?:,\s+-?\d+)+)\s+\]/g, (_,a)=>'['+a.replace(/\s+/g,'')+']')+'\n'
if (!flag) process.stdout.write(text)
else {
  if(flag==='--write') writeFileSync(file,text)
  else assert.equal(readFileSync(file,'utf8')===text,true,'Stored results differ from verified sweep')
  console.log('Independent checks passed',checks)
}
