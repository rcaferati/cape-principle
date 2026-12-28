// The sole pre-forecast path to the committed controller. No reserved views here.
import {readFileSync} from 'node:fs'
import {Script,createContext} from 'node:vm'
import assert from 'node:assert/strict'
import {checkDesign} from './design-lock.mjs'
import {publicCases} from './predict.mjs'
checkDesign()
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const rows=publicCases(JSON.parse(read('sites.json')),true)
const script=new Script(read('controller.js')+'\n;dispatch(view)',{filename:'opaque-controller'})
const choices=[]
for(const r of rows){
  assert(r.family<2&&r.design<2)
  const view=Object.freeze({budget:r.view.budget,offers:Object.freeze(r.view.offers.map(o=>Object.freeze({...o})))})
  let label
  try{label=script.runInContext(createContext({view}))}catch{throw Error('Calibration call failed')}
  assert(Number.isInteger(label)&&label>=0&&label<=2)
  choices.push(label)
}
assert.equal(choices.length,1728)
process.stdout.write(JSON.stringify(choices)+'\n')
