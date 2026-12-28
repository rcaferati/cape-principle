// Rebuild each portable HTML page from source and the audited record.
import {writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {strict as assert} from 'node:assert'
import {at,read,verifyLock} from './lock.mjs'
const mode=process.argv[2]
assert.ok(['--check','--build'].includes(mode),'Use --build or --check')
verifyLock()
execFileSync('python3',['-B','verify.py'],{cwd:at('.'),stdio:'inherit'})
const recorded=JSON.parse(read('results.json'))
const pages=[
 ['index','The Night Shift','The <em>Observatory</em>','Eight exposures before dawn','Four telescopes survey the same sky. Each follows the same rule. Only one can use the survey to decide where to point next.'],
 ['allocation','The Allocation Experiment','The <em>Allocation</em> Experiment','Take the controls','Choose where to point the telescope. At dawn, compare your plan with the best one possible from the evidence you had.'],
 ['intelligence','The Architecture of Intelligence','The Architecture <em>of Intelligence</em>','Four experiments','How much could this agent deliver, and how much does it actually deliver? Change one constraint at a time.']
]
for(const [j,[id,title,head,kicker,deck]] of pages.entries()){
  const nav=pages.map(([file],i)=>`<a href="${file}.html" ${i===j?'aria-current="page"':''}><b>0${i+1}</b> ${['Night shift','Allocation','Intelligence'][i]}</a>`).join('')
  const variables={TITLE:title,ID:id,HEAD:head,KICKER:kicker,DECK:deck,NAV:nav,
    STYLE:read('style.css'),CONTENT:read(id+'.html.in'),NEXT:pages[(j+1)%3][0]+'.html',UP:pages[(j+1)%3][1],
    JS:[read('observatory.mjs').replaceAll('export ',''),j===2?'':read('sky.js'),
      'const record='+JSON.stringify(j===2?recorded:recorded.observed)+';',
      read('shared.js'),read(id+'.js')].join('\n;\n')}
  const page=read('page.html.in').replace(/@@([A-Z]+)@@/g,(_,k)=>variables[k])
  assert.ok(!page.includes('@@'))
  const file=id+'.html'
  if(mode==='--build') writeFileSync(at(file),page)
  else assert.ok(page===read(file),'Stale '+file)
  console.log(file,page.length)
}
