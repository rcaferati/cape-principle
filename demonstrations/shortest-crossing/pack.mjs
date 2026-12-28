import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
import {read,at,verifyLock,sha} from './lock.mjs'
const mode=process.argv[2]
assert.ok(['--build','--check'].includes(mode))
const lock=verifyLock()
const recorded=JSON.parse(read('results.json'))
assert.equal(recorded.seal,lock.seal)
assert.equal(sha(read('results.json')),JSON.parse(read('receipt.json')).results)
execFileSync('python3',['-B','verify.py'],{cwd:at('.'),stdio:'inherit'})
const pages=[
 ['index','The Departure Board','Departure board','The Shortest <em>Crossing</em>','Plan a journey to the pier. When do you know enough to stop looking?'],
 ['proof','The Proof of Arrival','Proof of arrival','The Proof <em>of Arrival</em>','A route can be right before the planner has proved it. Follow the evidence one step at a time.'],
 ['timetable','The Evening Timetable','Evening timetable','The Evening <em>Timetable</em>','Sixteen passengers. Four stopping rules. How many answers can each planner justify before the end of the shift?']
]
for (const [j,[file,title,,head,deck]] of pages.entries()){
 const nav=pages.map(([f,,name],i)=>'<a '+(j===i?'aria-current="page" ':'')+'data-page="'+f+'" href="'+f+'.html"><span>0'+(i+1)+'</span>'+name+'</a>').join('')
 const next=pages[(j+1)%3]
 const parts={TITLE:title,ID:file,NAV:nav,KICKER:'0'+(j+1)+' &nbsp; / &nbsp; '+(j?'The Shortest Crossing':title),HEAD:head,DECK:deck,
   NEXT:next[0],UP:next[1],STYLE:read('style.css'),CONTENT:read(file+'.html.in'),
   JS:[read('rail.mjs').replaceAll('export ',''),'const record='+JSON.stringify(recorded)+'\nconst pageId="'+file+'"',read('shared.js'),
    j===2?'':read('scenery.js')+'\n'+read('map.js'),
    j===0?read('certificates.mjs').replaceAll('export ',''):'',read(file+'.js')].join('\n;\n')}
 const page=read('page.html.in').replace(/@@([A-Z]+)@@/g,(_,key)=>parts[key])
 assert.ok(!page.includes('@@')&&!page.includes('undefined</'))
 if(mode==='--build')writeFileSync(at(file+'.html'),page)
 else assert.equal(read(file+'.html')===page,true,file+' stale')
 console.log(file,page.length)
}
