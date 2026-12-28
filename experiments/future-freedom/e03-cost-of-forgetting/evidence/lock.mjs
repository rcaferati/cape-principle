import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
export const seal='6ca13f36ce23560f9d9bc341207b541bb28090c8edbe5ae94e2b629f22aac4c6'
export const timestamp='2026-12-21T22:51:31Z'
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
  console.log('Verified six E03 inputs',timestamp,seal)
}
