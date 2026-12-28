import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const designID='88a6870c98235c28049e7d08f0a7b340348d7ecf4846883c7e9d69e50ab699c6'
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
