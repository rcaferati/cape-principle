import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
import {read,at,verifyLock,sha} from './lock.mjs'
import {auditExecutions} from './execution.mjs'
import {orderCount,shuffleReference} from './shuffle.mjs'
const mode=process.argv[2]
assert.ok(['--build','--check'].includes(mode))
const {seal}=verifyLock(),record=JSON.parse(read('results.json'))
assert.equal(record.seal,seal)
assert.equal(sha(read('results.json')),JSON.parse(read('receipt.json')).results)
for (const args of [['verify.py'],['archive.py','--check']])execFileSync('python3',['-B',...args],{cwd:at('.'),stdio:'inherit'})
console.log('Independent execution checks',auditExecutions(record.jobs))
const pages=[
 ['index','Split replay','The Same <em>Agent</em>','Two copies of one planner. Twelve identical cards in different orders. Which copy will finish the commission?'],
 ['ledger','Ledger of outcomes','The Ledger <em>of Outcomes</em>','A tie can hide a trade. See which commissions changed hands when the catalogue was rearranged.'],
 ['curves','Performance curves','The Performance <em>Curves</em>','Give the planner another unit of work. Does a lead grow, disappear or change hands?'],
 ['evidence','Evidence room','The Evidence <em>Room</em>','What happened when real models encountered a different tool, a different order or a shorter route?']
]
// A signed duration is lossless for every delivery, cutoff and exhaustion count.
const reference=shuffleReference(record.jobs)
const compact=record.jobs.map(({id,family,targets,min,rounds},i)=>({id,family,targets,min,
 uniform:reference[i].orders/orderCount,distinctLast:reference[i].lastSlots,
 rounds:rounds.map(row=>row.map(x=>x.runs.map(r=>r.events.length*(r.states.length?1:-1))))}))
const filters=(replay)=>`<section class="filters" aria-label="Study settings">
<label>World<select id="family"></select></label>
${replay?'<label>Commission<select id="job"></select></label><label>Round<select id="round"></select></label>':'<label>Scope<select id="size"><option value="0">All briefs</option><option value="1">Local · 1 object</option><option value="3">Distributed · 3 objects</option></select></label>'}
<label>Planner<select id="policy"></select></label>
<label>Against interleaved<select id="compare"><option value="1">Grouped</option><option value="2">Shuffled</option></select></label>
<label class="allow">Planning units <output for="budget" id="allowance"></output><input type="range" id="budget" min="0" max="40"></label>
<button class="plain" id="primary">Primary setting</button>
</section>`
for (const [i,[file,title,head,deck]] of pages.entries()){
 const nav=pages.map(([f,name],j)=>'<a '+(i===j?'aria-current="page" ':'')+'data-page="'+f+'" href="'+f+'.html"><span>0'+(j+1)+'</span>'+name+'</a>').join('')
 const next=pages[(i+1)%pages.length]
 const evidence=i===3, replay=i===0
 const data=evidence?'const archive='+read('archive.json'):'const jobs='+JSON.stringify(replay?record.jobs:compact)
 const parts={TITLE:title,ID:file,NAV:nav,KICKER:'08'+(evidence?'B · Recorded studies':'A · Controlled comparison')+' &nbsp; / &nbsp; 0'+(i+1)+' · '+title,HEAD:head,DECK:deck,
   NEXT:next[0],UP:next[1],STYLE:read('style.css')+(evidence?read('evidence.css'):''),
   CONTENT:(evidence?'':filters(replay))+read(file+'.html.in')+(evidence||replay?'':'<details><summary>How representative are the shuffles?</summary><div id="shuffleStudy" class="notes"></div></details>'),
   JS:[data,'const pageId="'+file+'"',read('shared.js'),evidence?'':read(replay?'art.js':'stats.js'),read(file+'.js'),
       evidence?'function redraw(){renderEvidence();sync()}':'','boot()'].join('\n;\n')}
 const page=read('page.html.in').replace(/@@([A-Z]+)/g,(_,key)=>parts[key])
 assert.ok(!page.includes('@@')&&!page.includes('undefined</'))
 if(mode==='--build')writeFileSync(at(file+'.html'),page)
 else assert.equal(read(file+'.html')===page,true,file+' stale')
 console.log(file,page.length)
}
