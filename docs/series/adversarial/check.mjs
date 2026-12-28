import {readFileSync,statSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {Script} from 'node:vm'

const root=new URL('.',import.meta.url)
const read=file=>readFileSync(new URL(file,root),'utf8')
const studies=['a2-forecast','a1-constraint','a3-work','a2b-exploration','a4-combined']
const required=new Set(['README.md','FREEZE.md',...studies.map(s=>s+'/FREEZE.md'),
  'a4-combined/CALIBRATION.md','a4-combined/calibrate.mjs'])
for(const line of read('freeze.sha256').trim().split('\n')){
  const [hash,file]=line.split('  ')
  assert(required.delete(file),'Unknown or repeated freeze record '+file)
  if (file === 'README.md') assert.equal(hash,'033993bfe66de6d1a96ee2ed687f122ba05f4bdd95eac346eb87bb01125b15ca')
  const expected = file === 'README.md' ? '40d0c86626538b4398fe736c37fe52d3d9e291cdc95e6c305735598bec002ff2' : hash
  assert.equal(createHash('sha256').update(read(file)).digest('hex'),expected,file+' has changed')
}
assert.equal(required.size,0,'Missing frozen file')
console.log('Verified eight original records and the public adaptation of the protocol.')
for(const folder of ['',...studies.map(s=>s+'/')]){
  const html=read(folder+'index.html')
  const local=url=>{
    assert(!/^(?:\w+:|\/)/i.test(url),url+' must be a relative file reference')
    const path=new URL(folder+url,root)
    assert(statSync(path).isFile(),String(path))
  }
  for(const [,ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(ref[0]==='#')assert(html.includes('id="'+ref.slice(1)+'"'),ref)
    else local(ref)
  }
  const scripts=[...html.matchAll(/<script defer src="([^"]+)"/g)].map(([,s])=>read(folder+s))
  assert(scripts.length>=3)
  new Script(scripts.join('\n;\n'),{filename:folder+'index.html'})
  assert.doesNotMatch(scripts.join(' '),/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\s*\(/)
  for(const f of folder?['README.md','FREEZE.md']:['README.md','FREEZE.md','REVIEW.md']){
    for (const [,target] of read(folder+f).matchAll(/\]\(([^)\s]+)\)/g)){
      if(!target.startsWith('#'))local(target.split('#')[0])
    }
  }
  if(folder)for(const f of ['verify.mjs','model.test.mjs','experiment.mjs','results.json'])local(f)
}
console.log('Gallery, study pages, local references and script syntax checked.')
function run(args,cwd=root){
  execFileSync(process.execPath,args,{cwd:fileURLToPath(cwd),stdio:'inherit'})
}
run(['--test','--test-reporter=spec','gallery.test.mjs',...studies.map(s=>s+'/model.test.mjs')])
for(const name of studies){
  console.log('Independent replay and byte comparison · '+name)
  run(['experiment.mjs','--check'], new URL(name+'/',root))
}
const result=JSON.parse(read('a4-combined/results.json'))
assert.deepEqual(result.calibration.budgets,[5,7,8])
const bounded=result.panels.filter(p=>p.agent!=='optimal')
assert.equal(bounded.length,12)
const rows=[]
for(const p of bounded){
  // Recount all 648 jobs from the paired result bytes. The format changes every six jobs.
  const scores=Array(8).fill(0)
  assert.match(p.masks,/^[a-f0-9]{1296}$/)
  for(let i=0;i<648;i++){
    const mask=parseInt(p.masks.slice(2*i,2*i+2),16)
    for(let bit=0;bit<8;bit++)if(mask&(1<<bit))scores[bit]+=i%12<6?4:1
  }
  assert.deepEqual(scores,p.ledger.map(l=>l.wins))
  assert(p.ledger.every(l=>l.unsafe===0))
  assert.equal(p.weight,1620)
  const lo=Math.min(...scores),hi=Math.max(...scores)
  assert.equal(p.spread,hi-lo)
  assert.equal(p.delta,scores[0]-scores[7])
  rows.push([lo,hi,p.delta])
}
assert.deepEqual(rows,[[54,216,18],[432,1080,504],[972,1296,180],
  [216,1026,-810],[1080,1620,-540],[1296,1620,-324],
  [0,216,-54],[432,1296,864],[828,1296,468],
  [216,918,-702],[756,1620,-864],[1296,1620,-324]])
assert.equal(bounded.filter(p=>p.budget===7&&p.delta*20>=p.weight).length,2)
assert.equal(bounded.filter(p=>p.spread*20>=p.weight).length,12)
console.log('All five independent replays match the snapshots. Practice threshold 2/4. Magnitude ≥5 points in 12/12.')
