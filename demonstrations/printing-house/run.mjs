import {strict as assert} from 'node:assert'
import {existsSync,writeFileSync} from 'node:fs'
import {at,read,sha,verifyLock} from './lock.mjs'
import {presses,seq,approved,correction,submit,execute as applyWire,judge,compare} from './press.mjs'
const utc=()=>new Date().toISOString()
const encode=x=>JSON.stringify(x)+'\n'
const load=f=>JSON.parse(read(f))
const save=(name,x)=>writeFileSync(at(name),encode(x),{flag:'wx',flush:true})
const routes=['R','P','X']
function execute(base,...params){
  const before=JSON.stringify(base)
  const res=applyWire(base,...params)
  assert.equal(JSON.stringify(base),before)
  assert.deepEqual(res.book.plates,base.plates)
  if(res.code!=='accepted')assert.equal(res.book,base)
  return res
}
function small(q,n,method){
  const base=approved(n),m=n+1
  const letter=q===2?(method==='P'?'B':'A'):(method==='P'?'D':'C')
  let forms=0,accepted=0
  const states=new Map()
  function walk(i,items){
    if(i<m){
      walk(i+1,items)
      for(const v of (i===0?[1896,1897]:seq(q)))walk(i+1,[...items,[i,v]])
      return
    }
    forms++
    // Missing positional values cannot describe a valid replacement.
    if(method==='R'&&items.length<m)return
    const wire=method==='R'?['R',1,...items.map(e=>e[1])]:[method,1,...(method==='X'?[1]:[]),...items]
    const r=execute(base,letter,wire,method==='X')
    if(r.code!=='accepted')return
    accepted++
    const key=JSON.stringify(r.book.fields)
    if(!states.has(key)||states.get(key)>r.detail.values)states.set(key,r.detail.values)
  }
  walk(0,[])
  const hist=Array(m+1).fill(0)
  let ok=states.size===2*q**n
  for(const [key,min] of states){
    const differences=JSON.parse(key).filter((v,i)=>base.fields[i]!==v).length
    if(min!==(method==='R'?m:differences))ok=false
    hist[min]++
  }
  return {row:[q,n,method,forms,accepted,states.size,hist],ok}
}
function observe(seal){
  const scope=[],sweep=[],exhaustive=[],price=[]
  let bothPalettesPass=true,allMinima=true
  for(const n of seq(12,1)){
    const base=approved(n),special=base.fields.slice()
    special[Math.min(4,n)]=7
    for(const [id,{q,route}] of Object.entries(presses)){
      const res=execute(base,id,submit(base,special,route))
      scope.push([n,id,q**n,judge(base,special,res)==='pass'])
    }
    for(const k of seq(n+1,1)){
      const goal=correction(base,k)
      const obs=routes.map(t=>{
        const wire=submit(base,goal,t)
        const outcomes=(t==='P'?['B','D']:['A','C']).map(id=>execute(base,id,wire,t==='X'))
        if(outcomes.some(x=>judge(base,goal,x)!=='pass'))bothPalettesPass=false
        assert.deepEqual(outcomes[0].detail,outcomes[1].detail)
        return outcomes[0].detail
      })
      sweep.push([n,k,...obs])
    }
  }
  for(const q of [2,8])for(const n of [1,2,3])for(const method of routes){
    const {row,ok}=small(q,n,method)
    exhaustive.push(row)
    if(!ok)allMinima=false
  }
  for(const k of seq(7,1))for(const f of seq(9))for(const full of [0,1])
    for(const ext of [0,1])for(const c of [0,1]){
      const {best,p}=compare(7,k,f,full,ext,c)
      price.push([k,f,full,ext,c,best.route,best.total,p.total])
    }
  const base=approved(6),before=JSON.stringify(base)
  const bad=[['R',1,1897,0,0,0,0,0,0],['P',1,[0,1897],[4,0]],['R',1,1897],
    ['P',0,[0,1897]],['P',1,[4,7]],['P',1,[0,1897],[0,1897]],['P',1,[7,1]],
    ['X',1,0,[0,1897]],['X',1,1],submit(base,correction(base,7),'P')]
  const controls=bad.map((wire,i)=>{
    const goal=i===8?base.fields:correction(base,i===9?7:1)
    const res=execute(base,wire[0]==='P'?'B':'A',wire,true)
    assert.equal(JSON.stringify(base),before)
    assert.deepEqual(res.book.plates,base.plates)
    if(res.code!=='accepted')assert.equal(res.book,base)
    return [wire,judge(base,goal,res),res.book.fields]
  })
  const six=scope.filter(r=>r[0]===6)
  const detail=sweep.find(r=>r[0]===6&&r[1]===1).slice(2)
  const sum=i=>exhaustive.reduce((a,r)=>a+r[i],0)
  const breakeven=ext=>price.find(([k,,full,e,c,,a,b])=>k===1&&full&&ext===e&&!c&&a===b)?.[1]??null
  const observed={
    editions:six.map(r=>r[2]),exception:six.map(r=>r[3]),
    correction:{supplied:detail.map(d=>d.values),bytes:detail.map(d=>d.bytes),copied:detail.map(d=>d.copied)},
    sweep:{targets:sweep.length,bothPalettesPass,fullTies:sweep.filter(([n,k,r,p])=>n+1===k&&r.values===p.values).length,
      plate12:scope.filter(([n,id])=>n===12&&'AC'.includes(id)).map(r=>r[2])},
    exhaustive:{forms:sum(3),distinctSum:sum(5),rejected:sum(3)-sum(4),allMinima},
    price:{rows:price.length,fullBreakEven:breakeven(0),fullWithFreeCopy:breakeven(1),
      atEight:price.find(([k,f,full,ext,c])=>k===1&&f===8&&full&&!ext&&!c).slice(-2)},
    controls:controls.map(r=>r[1])
  }
  return {seal,scope,sweep,exhaustive,price,controls,observed}
}
const mode=process.argv[2]
assert.ok(['--record','--check'].includes(mode),'Use --record once or --check for read-only replay.')
const {seal,utc:frozen}=verifyLock()
const first=mode==='--record'
if(first) {
  for(const name of ['run-start.json','results.json','receipt.json'])assert.ok(!existsSync(at(name)),'Already present '+name)
  const now=utc()
  assert.ok(now>frozen)
  save('run-start.json',{utc:now,seal})
}
const start=load('run-start.json')
assert.ok(start.seal===seal&&start.utc>frozen)
const result=observe(seal)
assert.equal(verifyLock().seal,seal)
if(first)save('results.json',result)
assert.ok(read('results.json')===encode(result),'Recording differs from replay')
const predicted=load('predictions.json'),errors=[]
for(const name of new Set([...Object.keys(predicted),...Object.keys(result.observed)])){
  try {assert.deepEqual(result.observed[name],predicted[name])}
  catch {errors.push({name,actual:result.observed[name],predicted:predicted[name]})}
}
const receipt={seal,started:start.utc,ended:utc(),results:sha(encode(result)),errors}
if(first) save('receipt.json',receipt)
const stored=load('receipt.json')
assert.ok(stored.ended>=start.utc)
assert.deepEqual(stored,{...receipt,ended:stored.ended})
console.log(JSON.stringify(result.observed))
console.log('Forecast differences:',errors.length)
if(errors.length){console.error(JSON.stringify(errors));process.exitCode=1}
