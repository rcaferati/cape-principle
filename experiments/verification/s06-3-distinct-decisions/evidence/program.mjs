import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {sites,channels,labels} from './design.mjs'
import {local,diagnose,emit,hash} from './toolchain.mjs'
import {erase} from './erase.mjs'

const checks=['r.epoch === v.epoch','r.ok','r.rev > v.rev']
const suffix=letter=>[...channels[letter]].map(c=>'r.mode === "'+c+'"').join(' || ')
const common=skip=>checks.filter((_,i)=>skip!==i).join(' && ')
export const term=(letter,layout,skip=-1)=>layout==='guarded'?suffix(letter):
  common(skip)+' && ('+suffix(letter)+')'

export function payload(id,layout,grouped){
  const frequency=l=>[...id].filter(k=>l===k).length
  const first=labels.reduce((a,b)=>frequency(a)>=frequency(b)?a:b)
  const edit=grouped?{all:term(first,layout)}:{}
  for(const i of sites)if(!grouped||first!==id[i])edit['w'+(i+1)]=term(id[i],layout)
  return JSON.stringify(edit)
}
export function expand(raw){
  const obj=JSON.parse(raw)
  return sites.map(i=>obj['w'+(i+1)]??obj.all)
}
export function tokenizer(){
  const require=createRequire(import.meta.url)
  const path=local('../../../09a-tokens/node_modules/tiktoken/')
  assert.equal(require(path+'package.json').version,'1.0.22')
  return require(path).get_encoding('o200k_base')
}

// Compile a bank of concrete callbacks once. The runner assigns five callbacks
// by their expanded expressions. Each fault alters only the requested site.
// The guarded variant selects one shared commit per installation.
export function source(){
  const blocks=[`type Reply={w:number,mode:string,epoch:number,ok:boolean,rev:number}
type View={epoch:number,rev:number,writer:number}
type Handler=(r:Reply,v:View)=>boolean
function publish(r:Reply,v:View){
  v.rev=r.rev
  v.writer=r.w+1
  return true
}`]
  for(let variant=0;variant<4;variant++){
    blocks.push(`function commit${variant}(allow:boolean,r:Reply,v:View){
  return allow && ${common(variant-1)} && publish(r,v)
}`)
    const distributed=labels.map(l=>'  (r,v)=>('+term(l,'distributed',variant-1)+') && publish(r,v)')
    const shared=labels.map(l=>'  (r,v)=>commit'+variant+'('+term(l,'guarded')+',r,v)')
    for(const [kind,callbacks] of [['d',distributed],['g',shared]])
      blocks.push('export const '+kind+variant+':Handler[]=[\n'+callbacks.join(',\n')+'\n]')
  }
  return blocks.join('\n')+'\n'
}
export async function compile(){
  const typed=source(),js=erase(typed),compiled=emit(typed)
  assert.deepEqual(diagnose(typed),[])
  assert.equal(compiled,emit(js,true))
  const sentinel=diagnose('export const revision: number = "7"')
  assert(sentinel.some(d=>d.startsWith('TS2322 ')))
  const load=(src,tag)=>import('data:text/javascript;base64,'+Buffer.from(src).toString('base64')+'#'+tag)
  const a=await load(js,'js'),b=await load(compiled,'ts')
  return {a,b,build:{typescript:hash(typed),javascript:hash(js),emit:hash(compiled),sentinel}}
}
export function encoding(id,layout,enc){
  const raw=payload(id,layout,true),five=payload(id,layout,false)
  const expanded=expand(raw)
  assert.deepEqual(expanded,expand(five))
  const bank=labels.map(l=>term(l,layout))
  const plan=expanded.map(e=>bank.indexOf(e))
  assert.equal(plan.map(i=>labels[i]).join(''),id)
  return {plan,entries:Object.keys(JSON.parse(raw)).length,
    counts:{grouped:enc.encode_ordinary(raw).length,explicit:enc.encode_ordinary(five).length}}
}
