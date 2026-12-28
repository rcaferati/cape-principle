// Read-only reproduction. All paths are resolved from the gallery directory.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {dirname,join,resolve} from 'node:path'
import {Script} from 'node:vm'

const root=fileURLToPath(new URL('.',import.meta.url))
const read=path=>readFileSync(join(root,path),'utf8')
const dirs=readdirSync(root).filter(d=>/^\d\d-[a-z]+$/.test(d)).sort()
const registry=[...read('journal.js').matchAll(/^\s*\['([a-z]+)','[^']+','[^']+'\]/gm)]
  .map((m,i)=>String(i+1).padStart(2,'0')+'-'+m[1])
assert.equal(dirs.length,10)
assert.deepEqual(registry,dirs,'Gallery registry and study folders differ')
const run=(cwd,args)=>execFileSync(process.execPath,args,{cwd:join(root,cwd),encoding:'utf8',maxBuffer:4*1024*1024})
const board=read('README.md')
const review=read('REVIEW.md')
function checkLinks(path){
  const source=read(path)
  const links=path.endsWith('.md') ? source.matchAll(/\]\(([^)]+)\)/g) : source.matchAll(/(?:src|href)="([^"]+)"/g)
  for(const [,link] of links){
    const target=link.split('#')[0]
    if(!target)continue
    assert(!/^(?:[a-z]+:|\/)/i.test(target),'Non-local resource in '+path+': '+link)
    assert(existsSync(resolve(root,dirname(path),target)),'Broken link in '+path+': '+link)
  }
}
function checkScript(path){
  const source=read(path)
  new Script(source,{filename:path})
  assert(!/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(/.test(source),path+' contains network access')
}
for(const f of ['README.md','index.html','REVIEW.md'])checkLinks(f)
for(const f of ['journal.js','gallery.js'])checkScript(f)
for(const dir of dirs){
  for(const file of ['README.md','index.html','experiment.mjs','verify.mjs','model.js','display.js','style.css','model.test.mjs','results.json'])
    assert(existsSync(join(root,dir,file)),dir+' is missing '+file)
  for(const page of ['index.html','README.md'])checkLinks(dir+'/'+page)
  for(const file of ['display.js','model.js'])checkScript(dir+'/'+file)
  const html=read(dir+'/index.html')
  assert(html.includes('data-study="'+dir.slice(0,2)+'"')&&html.includes('../journal.js'),dir+' has no navigation')
  assert(board.includes(dir+'/index.html')&&board.includes(dir+'/results.json')&&review.includes(dir+'/README.md'))
  assert(!/@import|url\s*\(/i.test(read(dir+'/style.css')),dir+' uses an unexpected CSS asset')
}
console.log('Checked local links, scripts and registry.')
const tests=run('.', ['--test','--test-reporter=spec',...dirs.map(dir=>dir+'/model.test.mjs')])
console.log(tests.trim().split('\n').slice(-8).join('\n'))
const reports=dirs.map(dir=>{
  const status=run(dir,['experiment.mjs','--check']).trim()
  assert(status,dir+' check returned silently')
  console.log('✓',dir,status.replace(/\s+/g,' '))
  return JSON.parse(read(dir+'/results.json'))
})

// Regression anchors for the cross-study comparisons, taken from the verified
// snapshots. These supplement each study's independent execution checker.
const [choice,undo,brief,fault,proof,composition,coverage,team,memory,tour]=reports
const average=(kind,mode,k=3)=>choice.rows.find(r=>r.kind===kind&&r.mode===mode&&r.k===k&&r.b===2)
  .successes.reduce((a,b)=>a+b,0)/choice.menuCounts[kind]
assert.deepEqual([average('base','scan'),average('shortcut','lookup'),average('shortcut','scan'),average('shortcut','scan',4)],[6,7,4.75,7])
const saves=undo.rows.find(x=>x.n===8).checkpoints.find(c=>c.every===4&&c.price===1)
assert.deepEqual([saves.whole[0],saves.whole[6],saves.scoped].map(a=>Math.max(...a)),[14,19,14])
assert.deepEqual(brief.comparisons,{earlyLeads:48,tie:141,sharedLeads:3})
const opening=(b,r)=>brief.rows.find(x=>x[0]===b&&x[1]===r&&x[2]===1&&x[3]===null).slice(4)
assert.deepEqual([opening(2,0),opening(2,1),opening(3,1)],[[2,2,2],[1,2,2],[2,2,2]])
const losses=k=>fault.data.find(([n,f,p,h])=>n===8&&f===k&&p===2&&h===1).slice(5,8)
assert.deepEqual([losses(2),losses(3)],[[9,8,5],[9,11,6]])
assert.deepEqual(['title','accent','all'].map(g=>proof.cases.find(c=>c.goal===g&&c.n===6).ambiguous[3]),[0,62,0])
const reachable=mask=>composition.rows[mask][0].filter(x=>x>=0).length
assert.deepEqual([15,1008,1009].map(reachable),[16,8,16])
assert.deepEqual(composition.reachBySize[6],[0,0,0,5,205])
assert.equal(coverage.overlap[2][0],36)
assert.equal(coverage.rows.find(x=>x.b===2&&x.w===80).baseline,320)
const writers=team.data.find(({q})=>q.A===1&&q.B===1&&q.edit==='disjoint'&&q.refresh===1)
assert.deepEqual(writers.paired[6],[784,40,0,100])
const [l,c]=['lock','cas'].map(m=>writers.counts[m][6].slice(2,5))
assert.deepEqual([l,c],[[501,501,140],[512,512,100]])
assert.deepEqual([l,c].map(([a,b,j])=>100*(a+b)+55*j),[107900,107900])
assert.deepEqual(['early','late'].map(n=>memory.examples.find(x=>x.name===n).at40),[[5,3,3,3],[5,6,6,6]])
const {canvas,drafts,parts}=tour.rows.find(p=>p.e===3&&p.s===1&&p.n===8&&p.u===6)
assert.deepEqual([canvas,drafts,parts].map(r=>r[7]),[47,43,33])
assert.deepEqual([canvas,drafts,parts].map(r=>r.filter(c=>c<=16).length),[2,3,2])
console.log('All ten studies, independent checks, snapshots and comparison anchors passed.')
