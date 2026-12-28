import {Script,createContext} from 'node:vm'
import assert from 'node:assert/strict'
import {checkDesign,read} from './design-lock.mjs'
import {cases} from './gallery.mjs'
checkDesign()
const albums=JSON.parse(read('albums.json')).filter(a=>a.split==='fit')
assert.equal(albums.length,48)
const fn=new Script(read('controller.js')+'\n;choose(view)',{filename:'sealed'})
const labels=[]
for(const {album,view} of cases(albums,'fit')){
  assert.equal(album.split,'fit')
  let k
  try{k=fn.runInContext(createContext({view:structuredClone(view)}))}
  catch{throw Error('Calibration choice failed')}
  assert([0,1,2].includes(k))
  labels.push(k)
}
assert.equal(labels.length,3456)
process.stdout.write(JSON.stringify(labels)+'\n')
