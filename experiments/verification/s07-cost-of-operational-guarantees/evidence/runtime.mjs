import {readFileSync,writeFileSync,mkdtempSync,mkdirSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {erase} from '../S06.3-the-cost-of-distinct-decisions/erase.mjs'
import {pin,hash,diagnose,emit} from '../S06.3-the-cost-of-distinct-decisions/toolchain.mjs'
import {probes} from './probes.mjs'

const file=path=>fileURLToPath(new URL(path,import.meta.url))
const read=path=>readFileSync(file(path),'utf8')
assert(process.env.KOKA, 'Set KOKA to the Koka 3.2.9 executable')
const koka=resolve(process.env.KOKA)
const tool=JSON.parse(read('compiler.json'))

function call(command,args,cwd){
  const result=spawnSync(command,args,{encoding:'utf8',cwd,timeout:120000,maxBuffer:32*1024*1024})
  if(result.error)throw result.error
  if(result.signal)throw Error('Tool stopped by '+result.signal)
  return result
}
function ok(r){
  assert.equal(r.status,0,r.stderr+'\n'+r.stdout.slice(-1500))
  return r.stdout
}
function compile(folder,mod,source){
  writeFileSync(join(folder,mod+'.kk'),source)
  const exe=join(folder,mod)
  const proc=call(koka,['--console=raw','-v0','-c','-o',exe,mod+'.kk'],folder)
  const log=[proc.stdout,proc.stderr].join('\n').replaceAll(folder,'<build>').replaceAll('\r','').trim()
  return {proc,exe,log}
}
function runNode(folder,name,source,syntax=false){
  writeFileSync(join(folder,name+'.mjs'),source)
  return ok(call(process.execPath,[...(syntax?['--check']:[]),name+'.mjs'],folder))
}
function boundary(folder){
  const records=[],files={}
  for(const {lang,name,boundary,source,mod} of probes()){
    const key=[lang,boundary,name].join('-')
    files['probes/'+key+'.'+lang]=source
    let accepted,diagnostic='',output=''
    if(lang==='kk'){
      const {proc,exe,log}=compile(folder,mod,source)
      accepted=proc.status===0
      if(accepted)output=ok(call(exe,[],folder)).trim()
      else{
        if(!/error/i.test(log)||!/type|effect/i.test(log))throw Error(key+'\n'+log)
        diagnostic=log
      }
    }else if(lang==='ts'){
      const messages=diagnose(source)
      accepted=messages.length===0
      diagnostic=messages.join('\n')
      if(accepted)output=runNode(folder,key,emit(source)).trim()
    }else{
      // A syntax failure would be an invalid control for these valid JS bodies.
      runNode(folder,key,source,true)
      accepted=true
      output=runNode(folder,key,source).trim()
    }
    records.push({lang,boundary,name,source,accepted,diagnostic,output})
  }
  return {records,files}
}

export async function run(lines){
  pin()
  const folder=mkdtempSync(join(tmpdir(),'cape-s07-'))
  assert.equal(hash(readFileSync(koka)),tool.kokaBinary,'Unexpected Koka binary')
  const version=ok(call(koka,['--version'],folder))
  assert(version.includes(tool.kokaVersion))
  assert(ok(call('/usr/bin/clang',['--version'],folder)).includes(tool.clang))
  const typed=read('replay.ts'),js=erase(typed),built=emit(typed)
  assert.deepEqual(diagnose(typed),[])
  assert.equal(emit(js,true),built)
  const {records,files}=boundary(folder)
  const cases=lines.join('\n')+'\n'
  files['cases.txt']=cases
  files['traces/erased.mjs']=js
  files['traces/compiled.mjs']=built
  writeFileSync(join(folder,'cases.txt'),cases)
  const {proc,exe}=compile(folder,'replay',read('replay.kk'))
  ok(proc)
  const native=ok(call(exe,[],folder))
  const traces={}
  for(const [lang,source] of [['js',js],['ts',built]]){
    const {replay}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64')+'#'+lang)
    traces[lang]=lines.map(replay).join('\n')+'\n'
  }
  traces.kk=native
  for(const [lang,data] of Object.entries(traces)){
    if(data!==native){
      const rows=data.split('\n'),other=native.split('\n')
      const n=other.findIndex((line,i)=>line!==rows[i])
      throw Error('Disagreement at row '+n+' ['+lines[n]+'] '+lang+'='+rows[n]+' kk='+other[n])
    }
    files['traces/'+lang+'.txt']=data
  }
  return {files,records,actions:native.trimEnd().split('\n')}
}

export function save(files,check){
  for(const [name,content] of Object.entries(files)){
    if(check){
      if(read(name)!==content)throw Error('Rebuild differs for '+name)
    }else{
      if(name.includes('/'))mkdirSync(file(name.split('/')[0]+'/'),{recursive:true})
      writeFileSync(file(name),content)
    }
  }
}
