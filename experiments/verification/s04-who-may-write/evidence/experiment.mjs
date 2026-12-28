import assert from 'node:assert/strict'
import {existsSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {local,read,compile,hash} from './toolchain.mjs'
import {catalog,fixtureJS} from './derive.mjs'
import {freeze,seal} from './lock.mjs'
import {widths,designs,variants,key,permutations} from './protocol.mjs'
import {measure,score} from './score.mjs'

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
  const cells=widths.map(n=>{
    const orders=[...permutations('1234567'.slice(0,n))]
    const group=designs.map(name=>{
      const source=original.get(key(n,name,'fixed',0))
      const sites=source.match(/reply\.account !== 'active'/g)?.length ?? 0
      const sinks=source.match(/^ +display = /gm)?.length ?? 0
      const builds=[...variants(n,name)].map(({kind,site})=>{
        const id=key(n,name,kind,site)
        const conditions=[]
        for(let foreign=0;foreign<=(kind==='deny'?0:n);foreign++){
          const play=language=>language.get('fixture').run(language.get(id).create,orders,foreign)
          const a=play(js), b=play(ts)
          assert.deepEqual(a.costs,b.costs,'Different operation counts at '+id)
          const metrics=measure(n,orders,foreign,a.record,a.costs)
          conditions.push({foreign,js:a.record,ts:b.record,metrics})
        }
        return {kind,site,conditions}
      })
      return {name,sites,sinks,variants:builds}
    })
    return {n,orders,designs:group}
  })
  const data={seal,versions:{node,typescript},compiler,cells}
  return {...data,verdicts:score(data,JSON.parse(read('predictions.json')))}
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const mode=process.argv[2] || '--check'
  assert.ok(['--write','--check'].includes(mode))
  const files=['results.json','evidence.js']
  if(mode==='--write') for(const f of files) assert.ok(!existsSync(local(f)),'Already recorded '+f)
  const data=await experiment()
  const json=JSON.stringify(data)
  const outputs=[json+'\n','window.S04='+json+';\n']
  files.forEach((f,i)=>{
    if(mode==='--write') writeFileSync(local(f),outputs[i],{flag:'wx'})
    else assert.equal(hash(read(f)),hash(outputs[i]),'Replay mismatch '+f)
  })
  console.table(data.verdicts.map(({id,match})=>({id,match})))
  console.log(JSON.stringify({mode,seal,compiler:data.compiler,misses:data.verdicts.filter(v=>!v.match),sha256:hash(outputs[0])}))
}
