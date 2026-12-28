import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import model from './model.js'
import {verify} from './verify.mjs'

export function measure() {
  const checked = verify(model)
  return {checked,
    convention:'One row per page size, then per setup fee, in listed order. Entries follow methods. Null means no guaranteed verdict. Ambiguous counts worlds left undecided.',
    ...model.sweep()}
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const flag = process.argv[2]
  if (process.argv.length>3 || ![undefined,'--write','--check'].includes(flag))
    throw Error('Usage: node experiment.mjs [--check | --write]')
  const file = new URL('results.json',import.meta.url)
  const result = measure()
  const text = JSON.stringify(result,null,2).replace(/\[\s+(?:null|\d+),(?:\s+(?:null|\d+),)+\s+(?:null|\d+)\s+\]/g,
    row => JSON.stringify(JSON.parse(row))) + '\n'
  if (!flag) process.stdout.write(text)
  else {
    if (flag === '--write') writeFileSync(file,text)
    else assert.ok(readFileSync(file,'utf8')===text,'Observation snapshot mismatch')
    console.log('Checked 05',result.checked)
  }
}
