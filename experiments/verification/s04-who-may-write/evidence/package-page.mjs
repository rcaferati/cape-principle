import {read,local} from './toolchain.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {freeze} from './lock.mjs'

freeze()
const sources={fixture:{js:read('fixture.mjs'),ts:read('fixture.ts')},...JSON.parse(read('modules.json'))}
const wanted='window.S04_SOURCE='+JSON.stringify(sources)+';\n'
if(process.argv[2]==='--sources'){
  writeFileSync(local('sources.js'),wanted,{flag:'wx'})
} else {
  const output=resolve(process.argv[2]||'cape-who-may-write.html')
  assert.ok(output.endsWith('.html') && output!==local('index.html'))
  assert.equal(read('sources.js'),wanted)
  const text=read('results.json').trim()
  assert.equal(read('evidence.js'),'window.S04='+text+';\n')
  // Deduplicate identical strings only. Rebuild the exact archived JSON on opening.
  const streams=[],indices=new Map(),payload=JSON.parse(text)
  for(const cell of payload.cells)for(const design of cell.designs)
    for(const build of design.variants)for(const test of build.conditions)
      for(const lang of ['js','ts']){
        const stream=test[lang]
        if(!indices.has(stream)){indices.set(stream,streams.length);streams.push(stream)}
        test[lang]=indices.get(stream)
      }
  const embedded='window.S04='+JSON.stringify(payload)+';\n'+
    '((streams)=>{for(const c of window.S04.cells)for(const d of c.designs)for(const v of d.variants)'+
    'for(const r of v.conditions)for(const lang of ["js","ts"])r[lang]=streams[r[lang]]})('+JSON.stringify(streams)+');\n'
  let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'</style>')
  for(const name of ['evidence.js','sources.js','display.js']){
    const script=name==='evidence.js'?embedded:read(name)
    html=html.replace('<script defer src="'+name+'"></script>','')
    html=html.replace('</body>',()=>'<script>\n'+script+'</script>\n</body>')
  }
  assert(!html.includes('src="'))
  writeFileSync(output,html)
  console.log('Standalone edition',output)
}
