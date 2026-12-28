import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
export const seal='8b6f50944eced45ae58e4fc2c9114c929fb0f4e32921f9ad67c951c15e0f5b70'
export const timestamp='2026-12-21T22:17:27+00:00'
const digest=data=>createHash('sha256').update(data).digest('hex')
const read=f=>readFileSync(new URL(f,import.meta.url))
export function freeze(){
  const m=read('freeze.sha256')
  assert.equal(digest(m),seal,'Altered forecast manifest')
  const lines=m.toString().trimEnd().split('\n')
  assert.equal(lines.length,6)
  for(const line of lines){
    const [hash,file]=line.split('  ')
    assert.equal(digest(read(file)),hash,'Changed input '+file)
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  freeze()
  console.log('Verified six frozen E01 inputs',timestamp,seal)
}
