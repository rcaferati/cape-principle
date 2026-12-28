import {pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

export function snapshot() {
  const data = model.sweep()
  const verified = verify(model,data)
  return JSON.stringify({verified,...data},null,2)
    .replace(/\[\s+(-?\d+(?:,\s+-?\d+)+)\s+\]/g,(_,numbers)=>'['+numbers.replace(/\s+/g,' ')+']')+'\n'
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const command = process.argv[2]
  if (process.argv.length > 3 || ![undefined,'--write','--check'].includes(command))
    throw Error('Usage: node experiment.mjs [--check | --write]')
  const file = new URL('results.json',import.meta.url)
  const output = snapshot()
  if (!command) process.stdout.write(output)
  else {
    if (command === '--write') writeFileSync(file,output)
    else assert.ok(output === readFileSync(file,'utf8'),'Snapshot differs from independent check')
    console.log('Verified',JSON.parse(output).verified)
  }
}
