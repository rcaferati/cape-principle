import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import model from './model.js'
import {verify} from './verify.mjs'

export function measure() {
  const snapshot = model.sweep()
  return {checked:verify(model,snapshot),
    convention:'Costs[prefix ID][price index][mode index] gives total calls through a verified commit. Prices are [read,edit,probe]. Examples use [4,4,1]. Winners count complete schedules per price, excluding examples.',
    ...snapshot}
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const flag = process.argv[2]
  if (process.argv.length>3 || ![undefined,'--write','--check'].includes(flag))
    throw Error('Usage: node experiment.mjs [--check | --write]')
  const file = new URL('results.json',import.meta.url)
  const result = measure()
  const text = JSON.stringify(result,null,2).replace(/\[\s+\d+,(?:\s+\d+,)+\s+\d+\s+\]/g,
    row => JSON.stringify(JSON.parse(row))) + '\n'
  if (!flag) process.stdout.write(text)
  else {
    if (flag === '--write') writeFileSync(file,text)
    else assert.ok(readFileSync(file,'utf8')===text,'Memory snapshot mismatch')
    console.log('Checked 09',result.checked)
  }
}
