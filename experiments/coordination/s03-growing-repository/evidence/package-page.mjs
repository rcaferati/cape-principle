import {read,local} from './toolchain.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {freeze} from './lock.mjs'

freeze()
const catalog=JSON.parse(read('modules.json'))
const sources={fixture:{js:read('fixture.mjs'),ts:read('fixture.ts')}}
for(const key of ['display-1','cache-7','helper-8']) sources[key]=catalog[key]
const wanted='window.S03_SOURCE='+JSON.stringify(sources)+';\n'
if(process.argv[2]==='--sources'){
  writeFileSync(local('sources.js'),wanted,{flag:'wx'})
} else {
  const output=resolve(process.argv[2]||'cape-growing-repository.html')
  assert.ok(output.endsWith('.html') && output!==local('index.html'))
  assert.equal(read('sources.js'),wanted)
  assert.equal(read('evidence.js'),'window.S03='+read('results.json').trim()+';\n')
  let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'</style>')
  for(const name of ['evidence.js','sources.js','display.js']){
    html=html.replace('<script defer src="'+name+'"></script>','')
    html=html.replace('</body>',()=>'<script>\n'+read(name)+'</script>\n</body>')
  }
  assert(!html.includes('src="'))
  writeFileSync(output,html)
  console.log('Standalone edition',output)
}
