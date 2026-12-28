import {strict as assert} from 'node:assert'
import test from 'node:test'
import {read} from './lock.mjs'
import {search,inspect,assess,evidence,ledger,arranged,prices,rules,parseEdge} from './rail.mjs'
const record=JSON.parse(read('results.json'))
test('The initial search prefix on both maps is indistinguishable',()=>{
 const [a,b]=record.maps
 assert.deepEqual(a.steps[0],b.steps[0])
 for(const [m,verdict] of [[a,'wrong'],[b,'unproved']]){
   const at=(brief,i)=>assess(m,brief,inspect(m.steps,brief,'manual',i))
   assert.equal(at('F',1).verdict,'verified')
   assert.equal(at('T',1).verdict,verdict)
   assert.equal(at('T',2).verdict,'verified')
   assert.deepEqual(at('T',1).costs,[3,2,1,[4,6,8,10]])
 }
})
test('All statements made by manual stopping are justified or explicitly classified',()=>{
 for(const m of record.maps)for(const brief of ['F','T'])for(const [j,s] of m.steps.entries()){
   if(s.time===null)continue
   const attempt=inspect(m.steps,brief,'manual',j+1)
   const output=assess(m,brief,attempt)
   assert.equal(output.stop,j+1)
   assert.equal(output.tests.length,1)
   const correct=brief==='T'?s.time===m.best:(s.time<=15||m.best>15)
   assert.equal(output.verdict==='wrong',!correct)
   if(attempt.certified)assert.ok(correct)
   assert.equal(output.verdict==='verified',attempt.certified)
   if(!s.open.length)assert.ok(attempt.certified)
 }
})
test('The ferry accepts exactly 15, but the conservative exclusion rule requires more than 15',()=>{
 const s=search(['SP15','SA1','AP1'])[0]
 assert.ok(evidence(s,'F').sufficient)
 assert.ok(!evidence(s,'T').sufficient)
 const unresolved=search(['SP16','SA15','AP2'])[0]
 assert.ok(!evidence(unresolved,'F').sufficient)
 const late=search(['SP16','SA16','AP2'])[0]
 assert.ok(evidence(late,'F').sufficient)
 assert.equal(evidence(late,'F').answer,'NONE')
})
test('Stable tie order, impossible routes, cycles and positive edge weights',()=>{
 assert.throws(()=>parseEdge('SA0'))
 assert.throws(()=>parseEdge('AP-2'))
 const steps=search(['SP14','SA4','AP10','AS1'])
 assert.equal(steps.at(-1).route,'SP')
 assert.equal(steps.length,2)
 assert.deepEqual(steps.at(-1).open,[])
 for(const rule of rules){
  const stuck=inspect(search(['SA1','AS1']),'T',rule)
  assert.equal(stuck.answer,'NONE')
  assert.equal(stuck.certified,true)
 }
})
test('Manual certificate cannot validate a spurious leg or wrong cost',()=>{
 const m=record.maps[0],at=inspect(m.steps,'T','first')
 assert.throws(()=>assess(m,'T',{...at,answer:'SXP'}))
 assert.throws(()=>assess(m,'T',{...at,costs:[3,2,2,[]]}))
})
test('Every charged bound is present at that step and paid once',()=>{
 for(const [index,job] of record.jobs.entries()){
   const m=record.maps[Math.floor(index/2)]
   for(const run of job.runs){
     const seen=new Set()
     for(const [step,charged] of run.tests){
       const s=m.steps[step-1]
       for(const item of charged){
         assert.ok(!seen.has(item))
         assert.ok(s.open.some(([p])=>p===item))
         seen.add(item)
       }
       if(job.id.endsWith('T')||s.time>15)for(const [path] of s.open)assert.ok(seen.has(path))
     }
     assert.equal(run.costs[1],seen.size)
     assert.deepEqual(run.costs[3],prices.map(b=>run.costs[0]+b*seen.size+run.costs[2]))
   }
 }
})
test('Every recorded queue, price and budget spends all and only available work',()=>{
 for(const q of record.queues){
   const ordered=arranged(record.jobs,q.order)
   let previous=0
   for(let budget=0;budget<=192;budget++){
     const report=ledger(record.jobs,q,budget)
     let left=budget
     for(const [i,row] of report.rows.entries()){
       const job=ordered[i],run=job.runs[rules.indexOf(q.rule)],required=run.costs[3][q.b]
       assert.equal(row.id,job.id)
       assert.equal(row.spent,Math.min(left,required))
       assert.equal(row.verdict,left>=required?run.verdict:'unfinished')
       left-=row.spent
     }
     assert.equal(report.left,left)
     assert.equal(report.spent+left,budget)
     assert.ok(report.count.verified>=previous)
     previous=report.count.verified
     assert.equal(Object.values(report.count).reduce((a,b)=>a+b),16)
     assert.ok(report.rows.filter(r=>r.verdict==='unfinished'&&r.spent>0).length<=1)
   }
 }
})
test('Aggregate savings do not fix the ranking for every queue',()=>{
 const totals=o=>rules.map(rule=>ledger(record.jobs,record.queues.find(q=>q.rule===rule&&q.b===1&&q.order===o),60).count.verified)
 assert.deepEqual(totals('forward'),[6,9,8,10])
 assert.deepEqual(totals('reverse'),[2,3,6,5])
 const sums=brief=>[2,3].map(i=>record.jobs.filter(j=>j.id.endsWith(brief)).reduce((v,j)=>v+j.runs[i].costs[3][1],0))
 assert.deepEqual(sums('F'),[63,48])
 assert.deepEqual(sums('T'),[65,75])
})
