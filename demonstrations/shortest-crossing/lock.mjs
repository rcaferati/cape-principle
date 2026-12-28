import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

export const at=name=>new URL(name,import.meta.url)
export const read=name=>readFileSync(at(name),'utf8')
export const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
export const inputs=['PLAN.md','RECORD.md','predictions.json','rail.mjs','run.mjs','lock.mjs']
const manifest=()=>inputs.map(f=>sha(readFileSync(at(f)))+'  '+f+'\n').join('')
export function verifyLock() {
  const m=manifest(), lock=JSON.parse(read('lock.json'))
  if (read('freeze.sha256')!==m || sha(m)!==lock.seal ||
      new Date(lock.utc).toISOString()!==lock.utc) throw Error('Shortest Crossing freeze mismatch')
  return lock
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if (process.argv[2]==='--freeze') {
    for (const name of ['lock.json','freeze.sha256','results.json','receipt.json','run-start.json']) {
      if (existsSync(at(name))) throw Error('Existing record '+name)
    }
    const content=manifest()
    writeFileSync(at('freeze.sha256'), content,{flag:'wx',flush:true})
    writeFileSync(at('lock.json'),JSON.stringify({utc:new Date().toISOString(),seal:sha(content)},null,2)+'\n',{flag:'wx',flush:true})
  }
  console.log(verifyLock())
}
