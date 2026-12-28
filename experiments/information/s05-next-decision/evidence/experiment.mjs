import assert from 'node:assert/strict'
import {existsSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {local,read,compile,hash} from './toolchain.mjs'
import {erase,fixtureJS} from './derive.mjs'
import {freeze,seal} from './lock.mjs'
import {builds,conditions,permutations,probes} from './protocol.mjs'
import {judge,measure,score} from './score.mjs'

async function load(files,language){
  const loaded=new Map()
  for(const [key,code] of files){
    const url='data:text/javascript;base64,'+Buffer.from(code).toString('base64')+'#'+language+'-'+key
    loaded.set(key,await import(url))
  }
  const programs=Object.fromEntries(Object.entries(builds).map(([id,key])=>[id,loaded.get(key).create]))
  return {api:loaded.get('fixture'),programs}
}

export async function experiment(){
  freeze()
  assert.equal(read('fixture.mjs'),fixtureJS())
  for(const pair of Object.values(JSON.parse(read('modules.json')))) assert.equal(pair.js,erase(pair.ts))
  const {original,emitted,compiler}=compile()
  const left=await load(original,'js'),right=await load(emitted,'ts')
  assert.notEqual(left.api.decide,right.api.decide)
  for(const id of Object.keys(builds)) assert.notEqual(left.programs[id],right.programs[id])
  const {node,typescript}=JSON.parse(read('compiler.json'))
  const orders=[...permutations('1234567')]
  const rankings=[...permutations('ABCDE')]

  // No validation table exists while the controllers are making decisions.
  const sessions=[...conditions()].map(config=>{
    const run=({api,programs})=>rankings.map(queue=>api.decide(programs,probes,queue,config))
    return {config,left:run(left),right:run(right)}
  })

  // Reuse exhaustive program evaluations across sessions, after every lock.
  const candidates=Object.entries(builds).map(([id,key])=>{
    function evaluate({api,programs}){
      const program=programs[id]
      const records=Array.from({length:8},(_,f)=>api.run(program,orders,f).record)
      return {records,history:api.check(program,probes,'history'),endpoint:api.check(program,probes,'endpoint')}
    }
    const a=evaluate(left), b=evaluate(right)
    assert.equal(a.history,b.history)
    assert.equal(a.endpoint,b.endpoint)
    return {id,key,js:a.records,ts:b.records,history:a.history,endpoint:a.endpoint,holdout:judge(a.records,orders)}
  })
  const cells=sessions.map(({config,left,right})=>{
    function extract(results){
      return results.map(({events,installed,scorer})=>{
        const candidate=candidates.find(c=>c.id===installed)
        assert.equal(scorer,candidate[config.scope])
        assert.equal(installed,events.match(/![A-E]/g).at(-1)[1])
        return events
      })
    }
    const js=extract(left),ts=extract(right)
    return {...config,js,ts,metrics:measure(rankings,js,candidates)}
  })
  const data={seal,versions:{node,typescript},compiler,orders,candidates,rankings,cells}
  return {...data,verdicts:score(data,JSON.parse(read('predictions.json')))}
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const mode=process.argv[2] || '--check'
  assert.ok(['--write','--check'].includes(mode))
  const files=['results.json','evidence.js']
  if(mode==='--write') for(const f of files) assert.ok(!existsSync(local(f)),'Already recorded '+f)
  const data=await experiment()
  const json=JSON.stringify(data)
  const outputs=[json+'\n','window.S05='+json+';\n']
  files.forEach((f,i)=>{
    if(mode==='--write') writeFileSync(local(f),outputs[i],{flag:'wx'})
    else assert.equal(hash(read(f)),hash(outputs[i]),'Replay mismatch '+f)
  })
  console.table(data.verdicts.map(({id,match})=>({id,match})))
  console.log(JSON.stringify({mode,seal,compiler:data.compiler,misses:data.verdicts.filter(v=>!v.match),sha256:hash(outputs[0])}))
}
