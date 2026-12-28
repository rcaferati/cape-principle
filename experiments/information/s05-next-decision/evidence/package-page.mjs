import {read,local} from './toolchain.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {freeze} from './lock.mjs'

freeze()
const sources={fixture:{js:read('fixture.mjs'),ts:read('fixture.ts')},...JSON.parse(read('modules.json'))}
const wanted='window.S05_SOURCE='+JSON.stringify(sources)+';\n'
if(process.argv[2]==='--sources'){
  writeFileSync(local('sources.js'),wanted,{flag:'wx'})
} else {
  const output=resolve(process.argv[2]||'cape-the-next-decision.html')
  assert.ok(output.endsWith('.html') && output!==local('index.html'))
  assert.equal(read('sources.js'),wanted)
  const text=read('results.json').trim()
  assert.equal(read('evidence.js'),'window.S05='+text+';\n')
  // Intern identical arrays without sacrificing either recording in the export.
  const arrays=[],indices=new Map(),payload=JSON.parse(text)
  for(const r of [...payload.candidates,...payload.cells])for(const lang of ['js','ts']){
    const key=JSON.stringify(r[lang])
    if(!indices.has(key)){indices.set(key,arrays.length);arrays.push(r[lang])}
    r[lang]=indices.get(key)
  }
  const embedded='window.S05='+JSON.stringify(payload)+';\n'+
    '((arrays)=>{for(const r of [...window.S05.candidates,...window.S05.cells])'+
    'for(const lang of ["js","ts"])r[lang]=arrays[r[lang]]})('+JSON.stringify(arrays)+');\n'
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
