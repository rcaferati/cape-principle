import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const local=name=>fileURLToPath(new URL(name,import.meta.url))
const read=name=>readFileSync(local(name),'utf8')
const raw=read('results.json')
const {seal,rows,verdicts}=JSON.parse(raw)
assert(seal && verdicts.length)
assert.equal(rows.length,1925)
assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
for(const r of rows){
  assert(/^[MRFSA]{5}$/.test(r.id) && new Set(r.id).size!==4)
  for(const k of ['mask','wrong','extra','missed']) assert.equal(r[k].length,38)
  for(const a of [r.guarded,r.distributed]) assert.equal(a.best.length,10)
  assert('auditMin' in r.guarded)
}
const parts={
  STYLE:read('style.css'),
  LOGIC:read('display.js'),
  ARCHIVE:raw.replaceAll('<','\\u003c')
}
const page=read('layout.html').replace(/\/\*(STYLE|LOGIC|ARCHIVE)\*\//g,(_,k)=>parts[k])
const destination=process.argv[2]?resolve(process.argv[2]):local('index.html')
assert(destination.endsWith('.html') && destination!==local('layout.html'))
writeFileSync(destination,page)
console.log(destination,createHash('sha256').update(page).digest('hex'))
