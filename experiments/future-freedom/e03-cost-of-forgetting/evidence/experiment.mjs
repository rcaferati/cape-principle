import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {freeze,seal} from './lock.mjs'
import {replay} from './protocol.mjs'
import {score} from './score.mjs'

const file=name=>new URL(name,import.meta.url)
const read=name=>readFileSync(file(name),'utf8')
export const browser=str=>'window.E03='+str.trimEnd()+';\n'
export function run(mode){
  assert(['--write','--check'].includes(mode),'Use --write once or --check for exact replay')
  freeze()
  if(mode==='--write')for(const f of ['results.json','evidence.js'])
    assert(!existsSync(file(f)),'Refusing to replace '+f)
  const bounds=JSON.parse(read('predictions.json'))
  const records=replay()
  const {observed,passed}=score(records,bounds)
  assert.equal(records.views.length,315)
  const json=JSON.stringify({seal,...records,observed,passed})+'\n'
  for(const [name,text] of [['results.json',json],['evidence.js',browser(json)]]){
    if(mode==='--write')writeFileSync(file(name),text,{flag:'wx'})
    else assert(read(name)===text,'Replay differs from '+name)
  }
  console.log({mode,seal,histories:records.rows.length,observed,misses:Object.keys(passed).filter(k=>!passed[k]),
    sha256:createHash('sha256').update(json).digest('hex')})
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)run(process.argv[2])
