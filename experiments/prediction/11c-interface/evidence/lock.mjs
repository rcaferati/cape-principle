import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

export const fingerprint='18c5c648654415883c0459fad458155d62d6a29ac9bd1c5945e21e8562cb9811'
const read=path=>readFileSync(new URL(path,import.meta.url))
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')

// Pin the manifest itself. Replacing a file AND rewriting its checksum does
// not silently establish a new prediction. Compare with the published value.
export function checkLock(source=read){
  const manifest=source('freeze.sha256')
  assert.equal(hash(manifest),fingerprint,'The original freeze manifest has changed')
  const required=new Set(['FREEZE.md','predict.mjs','predictions.json','FORECAST.md'])
  let forecast
  for(const line of manifest.toString().trim().split('\n')){
    const [expected,name]=line.split('  ')
    assert(required.delete(name),'Unexpected or duplicate freeze record')
    const contents=source(name)
    assert.equal(hash(contents),expected,'Changed frozen file '+name)
    if(name==='predictions.json')forecast=contents
  }
  assert.equal(required.size,0)
  return JSON.parse(forecast)
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===fileURLToPath(pathToFileURL(process.argv[1]))){
  const pre=checkLock()
  console.log('Verified freeze',fingerprint,pre.panels.length,'panels')
}
