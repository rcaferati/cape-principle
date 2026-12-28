import assert from 'node:assert/strict'
import {existsSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {local,read,compile,hash} from './toolchain.mjs'
import {catalog,fixtureJS} from './derive.mjs'
import {freeze,seal} from './lock.mjs'
import {cases,names,permutations,moduleNames,writers} from './protocol.mjs'
import {measure,witness,score} from './score.mjs'

async function load(files,language) {
  const loaded = new Map()
  for (const [key,code] of files) {
    const url='data:text/javascript;base64,'+Buffer.from(code).toString('base64')+'#'+language+'-'+key
    loaded.set(key,await import(url))
  }
  return loaded
}

export async function experiment() {
  freeze()
  assert.equal(read('fixture.mjs'),fixtureJS())
  assert.equal(read('modules.json'),catalog())
  const {original,emitted,compiler}=compile()
  const js=await load(original,'js'), ts=await load(emitted,'ts')
  for (const key of js.keys()) assert.notEqual(js.get(key),ts.get(key))
  const {node,typescript}=JSON.parse(read('compiler.json'))
  const orders=Object.fromEntries(writers.map(w=>[w,[...permutations('1234567'.slice(0,w))]]))
  const cells=[]
  for (const entry of cases()) {
    const {w,k}=entry, keys=moduleNames(entry)
    const sequence=orders[w]
    const bind = language => {
      const modules=keys.map((key,i)=>{
        const mod=language.get(key)
        assert.equal(mod.id,i+1)
        return mod
      })
      const roles=modules.map(m=>m.role).join('')
      const active=modules.filter(m=>typeof m.deliver==='function')
      assert.equal(active.length,w)
      const {run}=language.get('fixture')
      return {roles,play:policy=>sequence.map(order=>run(active,k,policy,order))}
    }
    const left=bind(js), right=bind(ts)
    const policies=names.map(name=>{
      const js=left.play(name), ts=right.play(name)
      return {name,js,ts,metrics:measure(entry,sequence,js)}
    })
    const witnesses=witness(w,sequence,policies[0].js)
    cells.push({...entry,jsRoles:left.roles,tsRoles:right.roles,witnesses,policies})
  }
  const data={seal,versions:{node,typescript},compiler,orders,cells}
  return {...data,verdicts:score(data,JSON.parse(read('predictions.json')))}
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const mode=process.argv[2] || '--check'
  assert.ok(['--write','--check'].includes(mode))
  const files=['results.json','evidence.js']
  if(mode==='--write') for(const f of files) assert.ok(!existsSync(local(f)),'Already recorded '+f)
  const data=await experiment()
  const json=JSON.stringify(data)
  const outputs=[json+'\n','window.S03='+json+';\n']
  files.forEach((f,i)=>{
    if(mode==='--write') writeFileSync(local(f),outputs[i],{flag:'wx'})
    else assert.equal(hash(read(f)),hash(outputs[i]),'Replay mismatch '+f)
  })
  console.table(data.verdicts.map(({id,match})=>({id,match})))
  console.log(JSON.stringify({mode,seal,compiler:data.compiler,misses:data.verdicts.filter(v=>!v.match),sha256:hash(outputs[0])}))
}
