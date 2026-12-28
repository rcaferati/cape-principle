// Create a self-contained second view without touching Visualization 01.
import {readFileSync,writeFileSync} from 'node:fs'
import {at,read,sha,verifyLock} from './lock.mjs'
import {execFileSync} from 'node:child_process'
verifyLock()
for (const line of read('evidence.sha256').trim().split('\n')){
  const [expected,name]=line.split('  ')
  if(sha(readFileSync(at(name)))!==expected)throw Error('Original archive changed: '+name)
}
execFileSync(process.execPath,['--test','atlas.test.mjs'],{cwd:at('.'),stdio:'inherit'})
let html=read('atlas.html.in')
for(const [key,name] of Object.entries({STYLE:'atlas.css',MODEL:'desk.mjs',PROJECTIONS:'atlas-data.mjs',INSPECTOR:'atlas.js'})){
  const token='/* '+key+' */'
  if(html.split(token).length!==2)throw Error('Template changed: '+key)
  const body=read(name).replace(/^import .* from '\.\/desk\.mjs'\s*$/m,'').replace(/^export /gm,'')
  html=html.replace(token,()=>body)
}
if(process.argv[2]==='--check'){
  if(html!==read('atlas.html'))throw Error('Unreproducible atlas')
  console.log('Atlas matches the verified standalone source.')
}else{
  writeFileSync(at('atlas.html'),html)
  console.log('Wrote atlas.html.')
}
