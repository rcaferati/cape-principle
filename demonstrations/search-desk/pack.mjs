// Inline the exact frozen component and verified data for file:// and offline use.
import {writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {at,read,sha,verifyLock} from './lock.mjs'

const lock=verifyLock()
const receipt=JSON.parse(read('receipt.json'))
const raw=read('results.json')
if (receipt.errors.length || sha(raw)!==receipt.results) throw Error('Check receipt')
execFileSync('python3',['-B','verify.py'],{cwd:at('.'),stdio:'inherit'})
const archive={results:JSON.parse(raw),lock,receipt,columns:JSON.parse(read('predictions.json')).fields.length}
const fragments={
  STYLES:read('viewer.css'),
  COMPONENT:read('desk.mjs').replace(/^export /gm,''),
  ARCHIVE:'const archive='+JSON.stringify(archive).replaceAll('<','\\u003c'),
  CONTROLS:read('viewer.js')
}
let html=read('viewer.html.in')
for (const [k,v] of Object.entries(fragments)) {
  const marker='/* '+k+' */'
  if (html.split(marker).length!==2) throw Error('Invalid template marker '+marker)
  html=html.replace(marker,()=>v)
}
if (process.argv[2]==='--check') {
  if (html!==read('index.html')) throw Error('Viewer differs from archive or source')
  console.log('Offline viewer reproduced.')
} else {
  writeFileSync(at('index.html'),html)
  console.log('Offline viewer written.')
}
