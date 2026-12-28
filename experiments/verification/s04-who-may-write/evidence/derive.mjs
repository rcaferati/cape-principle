import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
import {widths,designs,variants,key} from './protocol.mjs'

export function erase(source) {
  return stripTypeScriptTypes(source,{mode:'strip'})
    .replace(/[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n')
    .replace(/ {2,}(?=[,()])/g,'').replace(/ {2,}(?==)/g,' ')
}
export const fixtureJS=()=>erase(readFileSync(new URL('fixture.ts',import.meta.url),'utf8'))

// Each build has its own literal policy bodies. There is no runtime selector.
function rule(kind,site,index){
  if(kind==='prior' || (kind==='miss' && index===site)) return 'old'
  if(kind==='deny' && index===site) return 'deny'
  return 'current'
}

function imperative(fn,version) {
  const start=`  function ${fn}(reply:Reply) {
    meter.decisions++
`
  if(version==='deny') return start+'    return\n  }\n'
  const check=version==='current'?`    meter.permissions++
    if (reply.account !== 'active') return
`:''
  return start+check+`    meter.comparisons++
    if (reply.revision <= display) return
    display = reply.revision
    publish(display)
  }
`
}

function pure(version) {
  const permissions=version==='current'?1:0
  const check=permissions?`  if (reply.account !== 'active')
    return {next:state,effect:null,permissions:1,comparisons:0}
`:''
  const body=version==='deny'?'  return {next:state,effect:null,permissions:0,comparisons:0}\n':
    check+`  if (reply.revision <= state)
    return {next:state,effect:null,permissions:${permissions},comparisons:1}
  return {next:reply.revision,effect:{revision:reply.revision},permissions:${permissions},comparisons:1}
`
  return `type Effect = {revision:number}
type Plan = {next:number,effect:Effect|null,permissions:number,comparisons:number}

export function transition(state:number, reply:Reply):Plan {
${body}}

`
}

const dispatch=`  let state = 0
  function execute(effect:Effect) {
    display = effect.revision
    publish(display)
  }
  function dispatch(reply:Reply) {
    meter.decisions++
    meter.transitions++
    const plan = transition(state,reply)
    meter.permissions += plan.permissions
    meter.comparisons += plan.comparisons
    state = plan.next
    if (plan.effect) {
      meter.effects++
      execute(plan.effect)
    }
  }
`
function source(n,name,kind,site){
  const ids=Array.from({length:n},(_,i)=>i+1)
  const central=rule(kind,site,1)
  let output=`type Reply = {revision:number,account:'active'|'previous'}
type Meter = {decisions:number,permissions:number,comparisons:number,transitions:number,effects:number}
`
  if(name==='pure') output+=pure(central)
  output+=`export function create(meter:Meter,publish:(revision:number)=>void) {
  let display = 0
`
  if(name==='guard') output+=imperative('commit',central)
  if(name==='pure') output+=dispatch
  for(const i of ids){
    const fn='writer'+i
    if(name==='local') output+=imperative(fn,rule(kind,site,i))
    else output+=`  function ${fn}(reply:Reply) {
    ${name==='guard'?'commit':'dispatch'}(reply)
  }
`
  }
  return output+`  return {writers:[${ids.map(i=>'writer'+i).join(',')}],read:()=>display}
}
`
}

export function catalog(){
  const files={}
  for(const n of widths) for(const name of designs) for(const {kind,site} of variants(n,name)) {
    const ts=source(n,name,kind,site)
    files[key(n,name,kind,site)]={ts,js:erase(ts)}
  }
  return JSON.stringify(files,null,2)+'\n'
}
