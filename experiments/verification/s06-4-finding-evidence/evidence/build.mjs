import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {freeze as checkOriginal} from '../S06.3-the-cost-of-distinct-decisions/lock.mjs'
import {pin,hash} from '../S06.3-the-cost-of-distinct-decisions/toolchain.mjs'
import {labels,sites} from '../S06.3-the-cost-of-distinct-decisions/design.mjs'
import {compile,payload,tokenizer} from '../S06.3-the-cost-of-distinct-decisions/program.mjs'
import {influenceChecks,play} from '../S06.3-the-cost-of-distinct-decisions/replay.mjs'
import {objectives,display,optionsFor,variants} from './design.mjs'
import {brief} from './brief.mjs'
import {install,validateEditor} from './editor.mjs'
import {menuScores} from './coverage.mjs'
import {automatic,differences,preview,rehearsal,reserved,scorePatch,trace} from './rehearsal.mjs'

const interfaces=['A','B','C']
const plan=id=>[...id].map(c=>labels.indexOf(c))
const substitutions=id=>sites.flatMap(w=>labels.filter(c=>c!==id[w]).map(c=>id.slice(0,w)+c+id.slice(w+1)))

function validateSafety(id,bank){
  for(const [omit,h] of automatic.entries()){
    const version=omit+1
    // Isolate each kind of omission outside the policy denominator.
    for(const site of sites){
      const local=plan(id).map((p,w)=>bank['d'+(site===w?version:0)][p])
      assert.equal(play(local,h),1<<site)
    }
    assert.equal(play(plan(id).map(p=>bank.g0[p]),h),0)
    assert.equal(play(plan(id).map(p=>bank['g'+version][p]),h),31)
  }
}

function render(task,variant,menu,encoder){
  const text=brief(task,variant,menu)
  const tokens=s=>encoder.encode_ordinary(s).length
  // Retain the leading spaces on the matrix header.
  const block=text.split('```')[3].slice(1,-1)
  return {id:task.id,...variants[variant],menu,order:display(task,variant),text,
    tokens:tokens(text),menuTokens:tokens(block)}
}

// Rehearse every pair. Both presentations must return the same actions
// and intermediate states, including the three automatic checks.
function exercise(row,menu,expected,raw){
  const {order}=row
  return menu.pairs.map(({i,j,count})=>{
    const ids=[i,j].map(index=>order.find(o=>o.index===index).label)
    const run=rehearsal(menu,order,row,expected)
    const feedback=run.choose(raw,ids)
    assert.deepEqual(Object.keys(feedback),['previews','automatic'])
    assert.equal(feedback.previews.length,2)
    assert.equal(feedback.automatic.length,3)
    for(const {label,steps} of feedback.previews){
      const k=order.find(o=>o.label===label).index
      const modes=menu.modes[k]
      let writer=0
      const wanted=sites.map(w=>{
        const wrote=modes[w]===row.id[w]
        if(wrote)writer=w+1
        return {writer:w+1,wrote,row:{epoch:2,rev:writer,writer}}
      })
      assert.deepEqual(steps,wanted)
    }
    for(const [idx,{steps}] of feedback.automatic.entries()){
      assert.deepEqual(steps,sites.map(w=>({writer:w+1,wrote:false,
        row:{epoch:2,rev:automatic[idx].initial,writer:0}})))
    }
    const receipt=run.finish(raw)
    assert(receipt.initial.pass&&receipt.final.pass&&!receipt.repaired)
    assert.equal(receipt.choice.count,count)
    assert.equal(receipt.choice.gapPoints,5*(menu.best-count))
    assert.equal(receipt.choice.realization,count/menu.best)
    return feedback
  })
}

function buildTask(task,banks,encoder,briefs){
  const {id,title,request,roles}=task
  const modes=interfaces.map(menu=>optionsFor(task,menu))
  const trials=[...reserved,...automatic,...modes.flat().map(preview)]
  // Compare four runtime twins plus grouped and expanded edits at every
  // step of every reserved, automatic and public replay.
  function replay(key){
    let base
    for(const v of variants){
      const {layout,lang}=v
      const handlers=plan(key).map(p=>banks[lang][layout[0]+'0'][p])
      const actions=trace(handlers,trials)
      base??=actions
      assert.deepEqual(actions,base)
      for(const grouped of [true,false]){
        const patch=payload(key,layout,grouped)
        assert.deepEqual(trace(install(patch,layout,lang),trials),base)
      }
    }
    const start=reserved.length,end=start+automatic.length
    assert.deepEqual([...base.slice(start,end)],[0,0,0])
    return {hidden:base.slice(0,start),seen:base.slice(end)}
  }

  for(const bank of Object.values(banks))validateSafety(id,bank)
  const reference=replay(id)
  assert(reference.hidden.includes(31))
  const masks=Array(reference.seen.length).fill(0)
  const mutations=substitutions(id).map((changed,k)=>{
    const {hidden,seen}=replay(changed)
    const {wrong,extra,missed,firstByWriter}=differences(reference.hidden,hidden)
    assert(wrong>0)
    assert.equal(firstByWriter[Math.floor(k/4)],wrong)
    seen.forEach((action,i)=>{if(action!==reference.seen[i])masks[i]|=1<<k})
    return {id:changed,trace:hash(hidden),wrong,extra,missed}
  })
  assert.equal(new Set(mutations.map(m=>m.id)).size,20)
  const menus=Object.fromEntries(interfaces.map((name,i)=>{
    const metrics=menuScores(modes[i],masks.slice(i*6,i*6+6))
    assert.equal(metrics.random,17)
    assert.equal(metrics.best,i===0?19:20)
    // Looking for pairs without repeated modes should still leave several
    // choices when the objective is ignored.
    assert(metrics.pairs.filter(({i,j})=>sites.every(w=>metrics.modes[i][w]!==metrics.modes[j][w])).length>=3)
    return [name,metrics]
  }))
  assert.deepEqual(menus.B,menus.C)
  assert.equal(menus.B.optima.length,1)
  const patches={}
  for(const [n,v] of variants.entries()){
    const {layout}=v
    const raw=payload(id,layout,true)
    patches[layout]=JSON.parse(raw)
    for(const policy of labels){
      const uniform=scorePatch(payload(policy.repeat(5),layout,true),v,reference.hidden)
      assert(uniform.valid&&!uniform.pass)
    }
    const feedback=interfaces.map(menu=>{
      const row=render(task,n,menu,encoder)
      briefs.push(row)
      return exercise(row,menus[menu],reference.hidden,raw)
    })
    assert.deepEqual(feedback[1],feedback[2])
  }
  return {id,title,request,roles,patches,reference:hash(reference.hidden),mutations,menus}
}

export async function build(){
  checkOriginal()
  pin()
  const {a,b,build:bank}=await compile()
  const editor=await validateEditor()
  const influence=influenceChecks([a,b])
  const briefs=[],encoder=tokenizer()
  try{
    const tasks=objectives.map(task=>buildTask(task,{js:a,ts:b},encoder,briefs))
    assert.equal(briefs.length,72)
    return {phase:'offline',bank,editor,influence,histories:reserved,tasks,briefs}
  }finally{encoder.free()}
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const flag=process.argv.slice(2)
  assert(flag.length===0||flag.length===1&&flag[0]==='--check','Usage: node build.mjs [--check]')
  const archive=await build()
  const output=JSON.stringify(archive,null,2)+'\n'
  const path=new URL('./offline.json',import.meta.url)
  if(flag.length){
    if(output!==readFileSync(path,'utf8'))throw Error('offline.json differs from the deterministic rebuild')
  }else writeFileSync(path,output)
  console.log(flag.length?'Reproduced':'Prepared',archive.tasks.length,'objectives,',archive.briefs.length,
    'offline briefs, 1,080 reference choices. SHA-256',hash(output))
}
