import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {freeze} from './lock.mjs'
import {browser} from './experiment.mjs'
import assert from 'node:assert/strict'
const local=file=>fileURLToPath(new URL(file,import.meta.url))
const read=file=>readFileSync(local(file),'utf8')
freeze()
assert(browser(read('results.json'))===read('evidence.js'),'Browser data mismatch')
const file=resolve(process.argv[2]||'cape-cost-of-forgetting.html')
assert(file.endsWith('.html')&&file!==local('index.html'))
let html=read('index.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+read('style.css')+'</style>')
for(const name of ['evidence.js','observations.js','display.js']){
  html=html.replace('<script defer src="'+name+'"></script>','')
  html=html.replace('</body>',()=>'<script>\n'+read(name)+'</script>\n</body>')
}
assert(!html.includes('src="'))
writeFileSync(file,html)
console.log('Packaged',file)
