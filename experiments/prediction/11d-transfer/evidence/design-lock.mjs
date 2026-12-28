import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const designID='67d410453d064e400eadfbc1d028846c663728f1c9647be7b857b753d25176aa'
export const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
export const digest=x=>createHash('sha256').update(x).digest('hex')
export function validate(manifest,id,source=read){
  const contents=source(manifest)
  assert.equal(digest(contents),id,'Changed '+manifest)
  for(const line of contents.trimEnd().split('\n')){
    const [hash,name]=line.split('  ')
    assert.equal(digest(source(name)),hash,'Changed '+name)
  }
}
export function checkDesign(source=read){validate('design.sha256',designID,source)}
