// Make a single-file edition for sharing without a server.
import {read,local} from './toolchain.mjs'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const output=resolve(process.argv[2]||'cape-cleanup-order.html')
assert.notEqual(output,local('index.html'))
let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'</style>')
const wanted='window.S02_SOURCE='+JSON.stringify({js:read('fixture.mjs'),ts:read('fixture.ts')})+';\n'
assert.equal(read('sources.js'),wanted,'Check the frozen source excerpts')
for(const name of ['evidence.js','sources.js','display.js']){
  html=html.replace('<script defer src="'+name+'"></script>','')
  html=html.replace('</body>',()=>'<script>\n'+read(name)+'</script>\n</body>')
}
assert(!html.includes('src="'))
writeFileSync(output,html)
console.log('Standalone edition',output)
