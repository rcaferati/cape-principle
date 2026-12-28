import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
export const seal='7848a1e27cb0c7b775c25c7e18377afcc128cbb96d18ea415be55081d88aeda9'
export const timestamp='2026-12-21T22:35:14Z'
const read=name=>readFileSync(new URL(name,import.meta.url))
const sha=buf=>createHash('sha256').update(buf).digest('hex')
export function freeze(){
  const manifest=read('freeze.sha256')
  assert.equal(sha(manifest),seal,'Manifest mismatch')
  const entries=manifest.toString().trimEnd().split('\n')
  assert.equal(entries.length,6)
  for(const line of entries){
    const [hash,file]=line.split('  ')
    assert.equal(sha(read(file)),hash,'Frozen input changed '+file)
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  freeze()
  console.log('Verified six E02 inputs',timestamp,seal)
}
