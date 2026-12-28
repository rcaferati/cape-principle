import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {sizes, modes, priors, summaries, alphabet, weight, marked} from './protocol.mjs'
import {score} from './score.mjs'
import {seal,freeze} from './lock.mjs'

const local=name=>new URL(name,import.meta.url)
export const browser=data=>'window.E01='+data.trim()+';\n'
const empty=()=>({tests:0, groups:new Map(), ambiguous:0, witness:null})
const earlier=(u,v)=>!v || u.a.length<v.a.length ||
  (u.a.length===v.a.length && (u.a+u.b+u.next)<(v.a+v.b+v.next))
function observe(state,prefix,key,next,answer){
  state.tests++
  const id=prefix.length+'|'+key+'|'+next
  const g=state.groups.get(id)
  if(!g) state.groups.set(id,{a:prefix,ya:answer,split:false})
  else if(!g.split && g.ya!==answer){
    // A depth-first walk visits prefixes of each length in lexicographic order.
    g.split=true
    state.ambiguous++
    const w={a:g.a,b:prefix,next,ya:g.ya,yb:answer}
    if(earlier(w,state.witness))state.witness=w
  }
}
function probabilities(n,mode,rows,prior){
  const flag=marked(n,mode), groups=[new Map(),new Map(),new Map(),new Map()]
  let mass=0
  const weights=rows.map(s=>{
    const w=weight(n,s.indexOf(flag),prior)
    mass+=w
    return w
  })
  const key=(s,i)=>[s.at(-1),s.slice(n,-n),s.slice(-n),s.slice(0,n)][i]
  const views=groups.map((m,i)=>{
    for(const [j,s] of rows.entries()){
      const y=key(s,i)
      m.set(y,(m.get(y)||0)+weights[j])
    }
    let h=0,lost=0
    for(const w of m.values())h+=w*Math.log2(mass/w)
    for(const [j,s] of rows.entries())lost+=weights[j]*Math.log2(m.get(key(s,i))/weights[j])
    return {groups:m.size,h:h/mass,lost:lost/mass}
  })
  return {mass,views}
}
export function record(n,mode){
  const rows=[]
  const controls={silent:{final:0,history:0},regress:{final:0,history:0}}
  const probes=['arrive','withdraw'].flatMap(kind=>summaries.map(summary=>({kind,summary,...empty()})))
  function walk(prefix,left,closed,top,runnerUp,pubs,snaps,raw,unfiltered){
    const keys=[top,pubs,snaps,Number(closed)+top]
    function probe(start,next,output){
      for(let i=0;i<4;i++)observe(probes[start+i],prefix,keys[i],next,output)
      // A complete prefix and next event are already a unique key.
      probes[start+4].tests++
    }
    if(!closed&&top!=='0')probe(5,'?',runnerUp)
    if(!left.length){
      rows.push(prefix+pubs+snaps)
      controls.silent.final+=Number(top==='0')
      controls.silent.history+=Number(snaps==='0'.repeat(n))
      controls.regress.final+=Number(raw===top)
      controls.regress.history+=Number(unfiltered===snaps)
      return
    }
    for(const letter of left){
      const active=!closed && letter!=='0', publish=active && letter>top
      const best=publish?letter:top
      const second=publish?top:active&&letter>runnerUp?letter:runnerUp
      const direct=active?letter:raw
      probe(0,letter,best)
      walk(prefix+letter,left.replace(letter,''),closed||letter==='0',best,second,
           publish?pubs+letter:pubs,snaps+best,direct,unfiltered+direct)
    }
  }
  walk('',alphabet(n,mode),false,'0','0','','','0','')
  const metrics=Object.fromEntries(priors.map(p=>[p,probabilities(n,mode,rows,p)]))
  return {n,mode,rows,metrics,probes:probes.map(({kind,summary,tests,groups,ambiguous,witness})=>
    ({kind,summary,tests,buckets:summary==='all'?tests:groups.size,ambiguous,witness})),controls}
}
export function run(){
  freeze()
  const cells=sizes.flatMap(n=>modes.map(mode=>record(n,mode)))
  return {seal,cells,scores:score(cells)}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const mode=process.argv[2]||'--check'
  assert(['--check','--write'].includes(mode))
  const names=['results.json','evidence.js']
  if(mode==='--write')for(const name of names)assert(!existsSync(local(name)),name+' already exists')
  const result=run(),raw=JSON.stringify(result)+'\n'
  const outputs=[raw,browser(raw)]
  for(const [i,name] of names.entries()){
    if(mode==='--write')writeFileSync(local(name),outputs[i],{flag:'wx'})
    else assert(readFileSync(local(name),'utf8')===outputs[i],'Changed evidence: '+name)
  }
  console.log({mode,seal,rows:result.cells.reduce((s,c)=>s+c.rows.length,0),
    misses:result.scores.filter(s=>!s.pass).map(s=>s.id),sha256:createHash('sha256').update(raw).digest('hex')})
}
