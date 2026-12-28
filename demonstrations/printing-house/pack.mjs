// Generate independent file:// documents from the frozen engine and observations.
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
 ['index','The Proof Table','Proof table','The <em>Printing House</em>','One date needs correcting. How much of an illustrated atlas must you send back to the press?'],
 ['cabinet','The Cabinet of Plates','Cabinet of plates','The <em>Cabinet</em> of Plates','Design an edition, then change the press. Can the printer still make the very same book?'],
 ['cost','The Cost of a Correction','Cost of a correction','The Cost of a <em>Correction</em>','Which work falls to the editor, and which work moves into the press? Change the terms and compare.']
]
const rose=Array.from({length:12},(_,i)=>'<path transform="rotate('+30*i+')" d="M0 0Q-20 -25 0 -46Q20 -25 0 0L0 -42M-9 -24L0 -9L9 -24"/>').join('')+'<circle r="8" fill="currentColor"/>'
for(const [j,[file,title,,head,deck]] of pages.entries()){
 const nav=pages.map(([f,,name],i)=>'<a '+(j===i?'aria-current="page" ':'')+'data-page="'+f+'" href="'+f+'.html"><span>0'+(i+1)+'</span>'+name+'</a>').join('')
 const next=pages[(j+1)%3]
 const parts={TITLE:title,ID:file,ROSE:rose,NAV:nav,KICKER:'0'+(j+1)+' &nbsp; / &nbsp; '+(j? 'The Printing House':title),HEAD:head,DECK:deck,
   NEXT:next[0],UP:next[1],STYLE:read('style.css'),CONTENT:read(file+'.html.in'),
   JS:[read('press.mjs').replaceAll('export ',''),j<2?read('art.js'):'', 'const record='+JSON.stringify(recorded)+'\nconst pageId="'+file+'"',read('shared.js'),read(file+'.js')].join('\n;\n')}
 const html=read('page.html.in').replace(/@@([A-Z]+)@@/g,(_,key)=>parts[key])
 assert.ok(!html.includes('@@')&&!html.includes('undefined</'))
 if(mode==='--build')writeFileSync(at(file+'.html'),html)
 else assert.equal(read(file+'.html')===html,true,file+' needs repacking')
 console.log(file,html.length)
}
