// The portable pages embed the same engine as the sealed replay.
import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
import {at,read,verifyLock} from './lock.mjs'
const mode=process.argv[2]
assert.ok(['--check','--build'].includes(mode),'Pass --build or --check')
verifyLock()
execFileSync('python3',['-B','verify.py'],{cwd:at('.'),stdio:'inherit'})
const data=JSON.parse(read('results.json'))
const pages=[
 ['index','The Cutting Table','The <em>Last Cut</em>','Twelve metres of silk. Four banners. One decision that still belongs to the client.'],
 ['tree','The Tree of Possible Futures','The Tree of <em>Possible Futures</em>','Start with the first delivery. Follow every second delivery and see which exhibitions the client could still choose.'],
 ['price','The Price of Freedom','The Price of <em>Freedom</em>','When does keeping a choice open cost more? Explore material, deadlines and the limits of planning.']
]
for (const [j,[file,title,head,deck]] of pages.entries()) {
  const nav=pages.map(([f],i)=>`<a ${i===j?'aria-current="page"':''} href="${f}.html"><span>0${i+1}</span>${['Cutting table','Future tree','Price of freedom'][i]}</a>`).join('')
  const fields={ID:file,TITLE:title,HEAD:head,DECK:deck,STYLE:read('style.css'),NAV:nav,
    KICKER:'0'+(j+1)+' &nbsp; / &nbsp; '+title,CONTENT:read(file+'.html.in'),
    NEXT:pages[(j+1)%3][0]+'.html',UP:pages[(j+1)%3][1],
    JS:[read('silk.mjs').replaceAll('export ',''),j<2?read('atelier.js'):'',
      j===2?'const record='+JSON.stringify(data):'',read('shared.js'),read(file+'.js')].join('\n;\n')}
  const page=read('page.html.in').replace(/@@([A-Z]+)@@/g,(_,k)=>fields[k])
  assert.ok(!page.includes('@@')&&!page.includes('undefined</'),'Missing template field')
  const out=file+'.html'
  if(mode==='--build')writeFileSync(at(out),page)
  else assert.ok(read(out)===page,'Stale '+out)
  console.log(out,page.length)
}
