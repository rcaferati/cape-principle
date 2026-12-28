import assert from 'node:assert/strict'
import {test} from 'node:test'
import {history,suite} from '../S06.3-the-cost-of-distinct-decisions/design.mjs'
import {erase} from '../S06.3-the-cost-of-distinct-decisions/erase.mjs'
import {payload,term} from '../S06.3-the-cost-of-distinct-decisions/program.mjs'
import {play} from '../S06.3-the-cost-of-distinct-decisions/replay.mjs'
import {install,starter,validateEditor} from './editor.mjs'

const layouts=['distributed','guarded']
const manual=history('12345','mmmmm','12345')
const retry=history('12345','rrrrr','12345')

test('the typed and erased starters, compiled fixtures and editor agree',async()=>{
  for(const layout of layouts)assert.equal(starter(layout,'js'),erase(starter(layout,'ts')))
  const {histories,builds}=await validateEditor()
  assert.equal(histories,375)
  assert.equal(builds.length,4)
  for(const build of builds)assert.deepEqual(build.diagnostics,[])
})

test('named rules override all in either key order and missing rules start fresh',()=>{
  for(const layout of layouts)for(const lang of ['js','ts']){
    const all=term('R',layout),w4=term('F',layout)
    for(const patch of [{all,w4},{w4,all},{w4}]){
      const handlers=install(JSON.stringify(patch),layout,lang)
      assert.equal(play(handlers,manual),31)
      assert.equal(play(handlers,retry),patch.all?23:0)
      assert.equal(play(handlers,history('12345','fffff','12345')),8)
    }
    const original=install('{}',layout,lang)
    assert.equal(play(original,manual),31)
    assert.equal(play(original,retry),0)
  }
})

test('an equivalent predicate can use negation, numeric comparisons, writer IDs and ternaries',()=>{
  const cases=suite()
  for(const layout of layouts){
    const policy=`r.mode === 'm' || r.mode === (r.w < 3 ? 'r' : r.w === 3 ? 'f' : 's')`
    const all=layout==='guarded'?policy:`!(r.epoch !== v.epoch || !r.ok || v.rev >= r.rev) && (${policy})`
    const handlers=install(JSON.stringify({all}),layout,'js')
    const expected=install(payload('RRRFS',layout,true),layout,'ts')
    for(const h of cases)assert.equal(play(handlers,h),play(expected,h))
  }
})

test('only the shared commit enforces login, success and freshness after an unrestricted edit',()=>{
  const cases=suite()
  for(const layout of layouts){
    const handlers=install('{"all":"true"}',layout,'js')
    assert.equal(play(handlers,retry),31)
    for(const h of cases.slice(6,9))assert.equal(play(handlers,h),layout==='guarded'?0:31)
  }
})

test('invalid keys, duplicate JSON fields, unsupported syntax and side effects are rejected',()=>{
  const reject=raw=>assert.throws(()=>install(raw,'distributed','js'))
  for(const raw of [null,'','null','1','[]','{"w6":"false"}','{"w1":null}','{"__proto__":"true"}',
    '{"all":"true","all":"false"}','{"w1":"true","w\\u0031":"true"}','{"w1":true}',' '.repeat(4096)+'{}'])
    reject(raw)
  for(const all of ['','true) //','r.ok) || (true','r.mode','r.mode === "retry"','r.ok === 1',
    'v.writer = 1','v.rev++','r.constructor','r["ok"]','r.ok()','r.unknown','r.mode.includes("m")',
    'r.ok ? true : 2','true || process.exit()','1 && true','true; false','false as boolean',' '.repeat(512)+'true'])
    reject(JSON.stringify({all}))
  assert.throws(()=>starter('common','ts'))
  assert.throws(()=>install('{}','distributed','jsx'))
})
