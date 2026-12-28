import {read,at,verifyLock} from './lock.mjs'
import {writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {brushes,traverse,measure,size} from './foundry.mjs'

const mode=process.argv[2]
assert.ok(['--build','--check'].includes(mode),'Pass --build or --check')
verifyLock()
for (const args of [['verify.py'],['overlap.py','--check']]) {
  execFileSync('python3',['-B',...args],{cwd:at('.'),stdio:'inherit'})
}
const graphs=Object.fromEntries(brushes.map(k=>[k,traverse(k)]))
assert.deepEqual(measure(graphs),JSON.parse(read('results.json')).curves)
const partitions=JSON.parse(read('overlap.json'))
for(let b=0;b<=16;b++) {
  const counts=Array(8).fill(0)
  for(let m=0;m<size;m++) {
    const set=(graphs.A.cost[m]<=b?1:0) | (graphs.B.cost[m]<=b?2:0) | (graphs.C.cost[m]<=b?4:0)
    counts[set]++
  }
  assert.deepEqual(counts,partitions[b])
}
const tabs=items=>items.map(([key,title])=>`<button data-brief="${key}">${title}</button>`).join('')
const pages=[
 {file:'index.html',PAGE:'workshop',TITLE:'The Workshop',KICKER:'The Workshop',
  HEAD:'The Pattern <em>Foundry</em>',
  DECK:'Draw an idea once. Give three brushes the same budget. Which can make the exact pattern you imagined?',
  OTHER:'universe.html',GO:'Universe of possibilities',
  NAV:'<span aria-current="page">01 &nbsp; Workshop</span><a href="universe.html" class="other">02 &nbsp; Universe ↗</a>',
  BRIEFS:tabs([['emblem','Emblem'],['poster','Poster'],['all','Free draw']])},
 {file:'universe.html',PAGE:'universe',TITLE:'The Universe of Possibilities',KICKER:'The Pattern Foundry',
  HEAD:'Universe of <em>Possibilities</em>',
  DECK:'All three brushes can draw every pattern. How much choice survives when you limit the number of operations?',
  OTHER:'index.html',GO:'Back to the Workshop',
  NAV:'<a href="index.html" class="other">01 &nbsp; Workshop ↗</a><span aria-current="page">02 &nbsp; Universe</span>',
  BRIEFS:tabs([['all','All patterns'],['emblem','Emblems'],['poster','Posters']])}
]
for(const page of pages){
  const [MAIN,EXTRA]=read(page.PAGE+'.html.in').split('@@BREAK@@')
  const config={...page,MAIN,EXTRA,STYLE:read('style.css'),MODEL:read('foundry.mjs').replace(/^export /gm,''),
    SHARED:read('shared.js'),SCRIPT:(page.PAGE==='universe'?'const partitions='+JSON.stringify(partitions)+'\n':'')+read(page.PAGE+'.js')}
  const html=read('page.html.in').replace(/@@([A-Z]+)@@/g,(_,key)=>{
    assert.equal(typeof config[key],'string','Missing '+key)
    return config[key]
  })
  assert.ok(!html.includes('@@'))
  if (mode==='--check') assert.ok(read(page.file)===html,'Rebuild '+page.file)
  else writeFileSync(at(page.file),html)
  console.log(mode,page.file)
}
