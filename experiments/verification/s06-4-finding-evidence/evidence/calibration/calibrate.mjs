import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {hash,pin} from '../../S06.3-the-cost-of-distinct-decisions/toolchain.mjs'
import {freeze as checkPreviousStudy} from '../../S06.3-the-cost-of-distinct-decisions/lock.mjs'
import {compile,tokenizer} from '../../S06.3-the-cost-of-distinct-decisions/program.mjs'
import {validateEditor} from '../editor.mjs'
import {fixture} from './fixtures.mjs'
import {present} from './presentation.mjs'
import {replay} from './programs.mjs'
import {rehearsal} from './rehearsal.mjs'

const path=name=>new URL(name,import.meta.url)
const args=process.argv.slice(2)
assert(args.length===0||args.length===1&&args[0]==='--check','Usage: node calibrate.mjs [--check]')
const bytes=readFileSync(path('../offline.json')),l1Sha256=hash(bytes)
assert.equal(l1Sha256,'e4ad50aec3872ec88a0fc68e93635408b83c501062e98c6f613343a40024e10b')
const original=JSON.parse(bytes)
checkPreviousStudy()
pin()
const {a:js,b:ts,build}=await compile()
assert.deepEqual(build,original.bank)
assert.deepEqual(await validateEditor(),original.editor)

const tasks=[],expected=new Map(),search=[]
for(const [i,source] of original.tasks.entries()){
  const design=fixture(i)
  const {key,rotation,perm,draw,attempt,searched}=design
  search.push({key,rotation,perm,draw,attempt,searched})
  for(const level of ['L1','L2','L3']){
    const result=replay(source,level,design,{js,ts})
    tasks.push(result.task)
    expected.set(result.task,result.expected)
  }
}
const encoder=tokenizer()
let briefs
try{briefs=present(tasks,encoder)}finally{encoder.free()}

let choices=0
for(const task of tasks){
  const rows=task.level==='L1'?original.briefs.filter(r=>r.id===task.id):
    briefs.filter(r=>r.key===task.key&&r.level===task.level)
  assert.equal(rows.length,12)
  const comparison=new Map()
  for(const row of rows){
    const menu=task.menus[row.menu],patch=JSON.stringify(task.patches[row.layout])
    const feedback=[]
    for(const {p,count} of menu.sets){
      const ids=p.map(i=>row.order.find(x=>x.index===i).label)
      const run=rehearsal(menu,row,expected.get(task))
      const evidence=run.choose(patch,ids)
      assert.equal(evidence.previews.length,p.length)
      assert.equal(evidence.automatic.length,3)
      for(const {label,steps} of evidence.previews){
        const k=row.order.find(x=>x.label===label).index
        let writer=0,rev=0
        for(const [w,step] of steps.entries()){
          const wrote=Boolean(menu.actions[k]&(1<<w))
          if(wrote){writer=w+1;rev=Number(menu.probes[k].rev[w])}
          assert.deepEqual(step,{writer:w+1,wrote,row:{epoch:2,writer,rev}})
        }
      }
      const receipt=run.finish(patch)
      assert(receipt.initial.pass&&receipt.final.pass)
      assert.equal(receipt.choice.count,count)
      assert.equal(receipt.choice.gapPoints,(menu.best-count)*5)
      if(row.menu!=='A')feedback.push(evidence)
      choices++
    }
    const key=row.layout+'/'+row.lang
    if(row.menu==='B')comparison.set(key,hash(JSON.stringify(feedback)))
    if(row.menu==='C')assert.equal(hash(JSON.stringify(feedback)),comparison.get(key))
  }
}
assert.equal(choices,13176)
const data={phase:'offline',l1Sha256,search,tasks,briefs}
const output=JSON.stringify(data)+'\n'
if(args.length){
  if(readFileSync(path('offline.json'),'utf8')!==output)throw Error('Offline calibration changed')
}else writeFileSync(path('offline.json'),output)
console.log(args.length?'Reproduced':'Calibrated',tasks.length,'tasks,',choices,
  'reference choices,',briefs.length+original.briefs.length,'candidate briefs. SHA-256',hash(output))
