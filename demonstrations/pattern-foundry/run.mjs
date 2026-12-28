import {existsSync,writeFileSync} from 'node:fs'
import {at,read,verifyLock,sha} from './lock.mjs'
import {size,brushes,scopes,examples,parseRows,traverse,measure} from './foundry.mjs'
import {strict as assert} from 'node:assert'
const rows=fn=>Object.fromEntries(brushes.map(k=>[k,fn(k)]))
const encode=x=>JSON.stringify(x,null,2)+'\n'
const save=(name,obj)=>writeFileSync(at(name),encode(obj),{flag:'wx',flush:true})
const load=name=>JSON.parse(read(name))
const utc=()=>new Date().toISOString()

// Only observation uses the graph. No forecast enters the search.
function observe(seal) {
  const graphs=rows(traverse)
  const result={seal,curves:measure(graphs),costs:rows(k=>sha(graphs[k].cost)),examples:{}}
  for (const e of examples) result.examples[e]=brushes.map(k=>graphs[k].cost[parseRows(e)])
  return {graphs,result}
}

function compare(forecast,result,graphs) {
  const errors=[]
  function check(item,actual,expected) {
    if (JSON.stringify(actual)!==JSON.stringify(expected)) errors.push({item,actual,expected})
  }
  check('examples',result.examples,forecast.examples)
  check('laws',forecast.laws,{A:'n',B:'u+x',C:'min(n,1+m)'})
  for (const scope of scopes) {
    const group=result.curves[scope]
    check(scope,brushes.map(k=>group[k][forecast.budget]),forecast.atBudget[scope])
    check(scope+' ceilings',brushes.map(k=>group[k].indexOf(forecast.sizes[scope])),forecast.ceilings[scope])
    for (const k of brushes) check(scope+k,group[k][16],forecast.sizes[scope])
  }
  for (let mask=0;mask<size;mask++) {
    let n=0,u=0,x=0,m=0
    for (let i=0;i<8;i++) {
      const top=(mask>>i)&1,lower=(mask>>(15-i))&1
      n+=top+lower
      u+=top
      x+=top^lower
      m+=top|lower
    }
    check(mask,brushes.map(k=>graphs[k].cost[mask]),[n,u+x,Math.min(n,1+m)])
  }
  return errors
}

const mode=process.argv[2]
assert.ok(['--record','--check'].includes(mode),'Use --record once or --check for replay')
const first=mode==='--record'
const {seal,utc:frozen}=verifyLock()
if (first) {
  for (const file of ['run-start.json','results.json','receipt.json']) assert.ok(!existsSync(at(file)),'Existing '+file)
  const start={utc:utc(),seal}
  assert.ok(start.utc>frozen)
  save('run-start.json',start)
}
const start=load('run-start.json')
assert.ok(start.seal===seal && start.utc>frozen)
const {graphs,result}=observe(seal)
assert.equal(verifyLock().seal,seal)
if (first) save('results.json',result)
assert.equal(read('results.json'),encode(result))
const errors=compare(load('predictions.json'),result,graphs)
const receipt={seal,started:start.utc,ended:utc(),results:sha(encode(result)),errors}
if (first) save('receipt.json',receipt)
const recorded=load('receipt.json')
assert.ok(recorded.ended>=start.utc)
assert.deepEqual(recorded,{...receipt,ended:recorded.ended})
console.log('Pattern Foundry · four operations',Object.fromEntries(scopes.map(s=>[s,brushes.map(k=>result.curves[s][k][4])])))
console.log('Forecast errors',errors.length,'across',size*3,'distances and summary checks')
if (errors.length) { console.error(errors.slice(0,5)); process.exitCode=1 }
