import test from 'node:test'
import assert from 'node:assert/strict'
import {read} from './lock.mjs'
import {approved,correction,submit,execute,judge,presses,charge,compare,seq} from './press.mjs'
const data=JSON.parse(read('results.json'))
const book=approved(6)
test('An accepted proof can still fail the assignment',()=>{
  const target=correction(book)
  for(const [id,{route}] of Object.entries(presses)){
    const goal=target.slice()
    goal[4]=0
    const wrong=execute(book,id,submit(book,goal,route))
    assert.equal(wrong.code,'accepted')
    assert.equal(wrong.book.fields[0],1897)
    assert.equal(judge(book,target,wrong),'wrong')
    const right=execute(book,id,submit(book,target,route))
    assert.equal(judge(book,target,right),'pass')
    for(const change of [{number:0},{caption:'lost'},{art:'new'}]){
      const plates=book.plates.map((v,i)=>i===3?{...v,...change}:v)
      assert.equal(judge(book,target,{...right,book:{...right.book,plates}}),'wrong')
    }
    assert.equal(judge(book,target,{...right,book:{...right.book,plates:book.plates.toReversed()}}),'wrong')
  }
})
test('Immutable input and atomic rejection after a legal edit',()=>{
  for(const bad of [[7,0],[-1,1],[4,2],[1.1,0],[1,'1'],[0,1896],[2,3,1],[],null]){
    const r=execute(book,'B',['P',1,[0,1897],bad])
    assert.notEqual(r.code,'accepted')
    assert.equal(r.book,book)
    assert.deepEqual(r.book.fields,[1896,0,0,0,1,0,0])
  }
  assert.throws(()=>book.fields[4]=0)
  assert.throws(()=>book.plates[0].caption='test')
  assert.throws(()=>approved(0))
  assert.throws(()=>approved(13))
  assert.throws(()=>correction(book,8))
})
test('Guards reject stale proofs, copies and conflicting submission modes',()=>{
  const wire=submit(book,correction(book),'P')
  const next=execute(book,'B',wire).book
  assert.equal(execute(next,'D',wire).code,'stale')
  assert.equal(execute(next,'C',['X',2,1],true).code,'source')
  for(const [id,method] of [['A','P'],['B','R'],['C','X'],['D','X']]){
    assert.equal(execute(book,id,submit(book,correction(book),method)).code,'method')
  }
  assert.equal(execute(book,'A',['R',1,1897]).code,'incomplete')
  assert.equal(execute(book,'A',['R',1,1897,0,0,0,7,0,0]).code,'range')
  assert.equal(execute(book,'C',['R',1,1897,0,0,0,7,0,0]).code,'accepted')
})
test('Any border at any plate exposes both independent design dimensions',()=>{
  for(const [id,{route,q}] of Object.entries(presses))for(const n of seq(12,1)){
    const b=approved(n)
    for(const plate of seq(n,1))for(const border of seq(8)){
      const goal=b.fields.slice()
      goal[plate]=border
      const out=execute(b,id,submit(b,goal,route))
      if(border>=q)assert.equal(out.code,'range')
      else{
        assert.equal(judge(b,goal,out),'pass')
        assert.equal(out.detail.values,route==='R'?n+1:Number(b.fields[plate]!==border))
        assert.deepEqual(out.book.plates,b.plates)
      }
    }
  }
})
test('Every paid action can be accounted for separately',()=>{
  for(const [n,k,R,P,X] of data.sweep){
    assert.equal(R.bytes,12+2*n)
    assert.equal(P.bytes,16+6*(k-1)+Math.max(0,k-10))
    assert.equal(X.bytes,P.bytes+2)
    for(const [i,route] of ['R','P','X'].entries()){
      const a=charge(n+1,k,route,0,false,0)
      const d=[R,P,X][i]
      for(const key of ['writes','values','copied'])assert.equal(a[key],d[key])
      assert.equal(a.reads,a.checks+d.copied)
      assert.equal(a.total,2*d.values+Number(i===2))
    }
  }
})
test('Break-even law and copy choice for all interactive settings',()=>{
  for(const n of seq(12,1))for(const k of seq(n+1,1))for(const f of seq(9))for(const full of [0,1])for(const ext of [0,1])for(const c of [0,1]){
    const m=n+1,v=full?m:k
    const a=compare(m,k,f,full,ext,c)
    const tie=Math.min(2*m-k-v,ext?1+c*m:Infinity)
    assert.equal(a.best.total-a.p.total,tie-f)
    assert.equal(a.best.route,ext&&k+1+v+c*m<2*m?'X':'R')
  }
})
