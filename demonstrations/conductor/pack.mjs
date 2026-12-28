import {writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {strict as assert} from 'node:assert'
import {at,read,sha,verifyLock} from './lock.mjs'
import {priceTable} from './plans.mjs'
const mode=process.argv[2]
assert.ok(['--build','--check'].includes(mode),'Pass --build or --check')
verifyLock()
execFileSync('python3',['-B','verify.py'],{cwd:at('.'),stdio:'inherit'})
const table=priceTable()
const results=JSON.parse(read('results.json'))
for (const [arm,row] of Object.entries(table)) for (const [metric,bytes] of Object.entries(row)) {
  assert.equal(sha(bytes),results.digests[arm][metric])
}
const budget='<div class="budget"><label for="budget" class="label">Budget</label><button id="decrease" aria-label="Reduce budget">−</button><input id="budget" type="range" min="0" max="6" value="3"><button id="increase" aria-label="Increase budget">+</button><span id="allowance"></span><button class="plain" id="reset">Reset ↺</button></div>'
const fees='<label>Ordering fee <select id="fee">'+[0,1,2,3].map(n=>`<option value="${n}">${n}${n===1?' op':' ops'}</option>`).join('')+'</select></label><label>Policy <select id="policy"><option value="mandatory">Mandatory</option><option value="optional">Optional</option></select></label>'
const systems=['Individualist','Composer','Engineer','Conductor'].map((name,j)=>`<button data-arm="${'ABCD'[j]}"><i>${'ABCD'[j]}</i> ${name}</button>`).join('')
const pages=[
 {file:'index.html',PAGE:'studio',TITLE:'Studio',HEAD:'The <em>Conductor</em>',KICKER:'Creative agency &nbsp; / &nbsp; Predictable execution',
  DECK:'Six instruments, one bar, three commands. Can you change the whole ensemble and keep the exceptions you meant to hear?'},
 {file:'theatre.html',PAGE:'theatre',TITLE:'Execution Theatre',HEAD:'The Execution <em>Theatre</em>',KICKER:'The Conductor &nbsp; / &nbsp; Delivery orders',
  DECK:'Six ways for the same three commands to arrive. Listen for the bass and strings, then restore submission order.'},
 {file:'agency.html',PAGE:'agency',TITLE:'Architecture of Agency',HEAD:'The Architecture <em>of Agency</em>',KICKER:'The Conductor &nbsp; / &nbsp; Creative choice',
  DECK:'Switch the two capabilities on and off. Which arrangements can the same planner guarantee within the same budget?'}
]
const moduleBody=name=>read(name).replace(/^import .* from '.\/conductor.mjs'\s*$/m,'').replace(/^export /gm,'')
for (const page of pages) {
  const NAV=pages.map((p,j)=>{
    const label=`0${j+1} &nbsp;${p.TITLE}`
    return p===page?`<span aria-current="page">${label}</span>`:`<a data-destination="${p.file}" href="${p.file}">${label}</a>`
  }).join('')
  const [BAR,SOUND,PANEL,BELOW]=read(page.PAGE+'.html.in').replace('@@BUDGET@@',budget).replace('@@FEES@@',fees).replace('@@ARMS@@',systems).split('@@SPLIT@@')
  const DELIVERIES=Object.values(results.raw).reduce((sum,row)=>sum+row.deliveries,0).toLocaleString('en-US')
  const ctx={...page,NAV,BAR,SOUND,PANEL,BELOW,DELIVERIES,STYLE:read('style.css'),MODEL:moduleBody('conductor.mjs'),
    PLANS:moduleBody('plans.mjs'),AUDIO:moduleBody('audio.mjs'),SHARED:read('shared.js'),SCRIPT:read(page.PAGE+'.js')}
  const html=read('page.html.in').replace(/@@([A-Z]+)@@/g,(_,key)=>{
    assert.equal(typeof ctx[key],'string',key)
    return ctx[key]
  })
  assert.ok(!html.includes('@@'))
  if(mode==='--build')writeFileSync(at(page.file),html)
  else assert.ok(html===read(page.file),'Rebuild '+page.file)
  console.log(mode,page.file)
}
