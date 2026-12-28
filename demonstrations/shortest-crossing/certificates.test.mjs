import {strict as assert} from 'node:assert'
import test from 'node:test'
import {read} from './lock.mjs'
import {inspect} from './rail.mjs'
import {verifiedManual} from './certificates.mjs'

const {maps}=JSON.parse(read('results.json'))
const mapFor=id=>maps.find(m=>m.id===id)
const submit=(map,brief,step)=>inspect(map.steps,brief,'manual',step)

test('All 58 eligible manual stops match the audited boundaries at all four prices',()=>{
 let accepted=0,blocked=0
 for(const map of maps)for(const brief of ['F','T'])for(const [i,s] of map.steps.entries()){
   const step=i+1,attempt=submit(map,brief,step)
   if(s.route===null){
     // The frozen planner advances to a later candidate. Never show that
     // certificate, or a relabelled version, at a boundary with no candidate.
     assert.throws(()=>verifiedManual(map,brief,step,attempt),/stop/)
     assert.throws(()=>verifiedManual(map,brief,step,{...attempt,stop:step}),/No complete route/)
     blocked++
     continue
   }
   const ferry=brief==='F',timely=s.time<=15
   const answer=ferry&&!timely?'NONE':s.route
   const correct=ferry?timely||map.best>15:s.time===map.best
   const required=ferry&&timely?[]:s.open
   const proven=required.every(([,t])=>ferry?t>15:t>=s.time)
   const legs=answer==='NONE'?0:answer.length-1
   const c=s.work+legs,h=required.length
   assert.deepEqual(verifiedManual(map,brief,step,attempt),{
     rule:'manual',stop:step,answer,verdict:!correct?'wrong':proven?'verified':'unproved',
     tests:[[step,required.map(([prefix])=>prefix)]],costs:[s.work,h,legs,[c,c+h,c+2*h,c+3*h]]
   })
   accepted++
 }
 assert.deepEqual([accepted,blocked],[58,2])
})

test('A correct guess cannot be promoted to a certificate by changing its flag',()=>{
 for(const [id,brief] of [['twin','T'],['late','F']]){
   const map=mapFor(id),attempt=submit(map,brief,1)
   assert.equal(verifiedManual(map,brief,1,attempt).verdict,'unproved')
   assert.throws(()=>verifiedManual(map,brief,1,{...attempt,certified:true}),/certification/)
 }
 // The late ferry has one prefix over 15 and one still under. Both matter.
 const map=mapFor('late'),attempt=submit(map,'F',1)
 assert.equal(attempt.answer,'NONE')
 assert.throws(()=>verifiedManual(map,'F',1,{...attempt,certified:true,
   tests:[[1,['SB']]],costs:[3,1,0,[3,4,5,6]]}),/bound tests/)
 assert.throws(()=>verifiedManual(map,'F',1,{...attempt,costs:[3,2,100,[103,105,107,109]]}),/charges/)
})

test('A tied route cannot replace the earliest candidate, even after discovery',()=>{
 const map=mapFor('tie')
 for(const step of [1,2]){
   const attempt=submit(map,'T',step)
   assert.equal(attempt.answer,'SP')
   assert.throws(()=>verifiedManual(map,'T',step,{...attempt,answer:'SAP'}),/answer/)
 }
})

test('Reject missing, extra, duplicated, reordered or misplaced checks and incorrect bills',()=>{
 const map=mapFor('twin'),attempt=submit(map,'T',1)
 const reject=(change,message)=>assert.throws(()=>verifiedManual(map,'T',1,{...attempt,...change}),message)
 for(const tests of [[],[[1,[]]],[[1,['SA','SA']]],[[1,['SB','SA']]],[[2,['SA','SB']]],
   [[1,['SA','SB']],[1,[]]],[[1,['SA',,'SB']]]])reject({tests},/bound tests/)
 for(const costs of [[0,0,0,[0,0,0,0]],[2,2,1,[3,5,7,9]],[3,1,1,[4,5,6,7]],
   [3,2,1,[4,6,8]],[3,2,1,[4,6,,10]],[3,2,1,[4,6,8,'10']]])reject({costs},/charges/)
 for(let b=0;b<4;b++){
   const costs=structuredClone(attempt.costs)
   costs[3][b]++
   reject({costs},/charges/)
 }
 reject({rule:'first'},/stop/)
 reject({stop:2},/stop/)
 reject({certified:0},/certification/)
 assert.throws(()=>verifiedManual(map,'?',1,attempt),/request/)
})

test('Corrupting both the attempt and the snapshot cannot conceal an omitted branch',()=>{
 const map=structuredClone(mapFor('late'))
 map.steps[0].open.shift()
 const attempt=submit(map,'F',1)
 assert.equal(attempt.certified,true)
 assert.throws(()=>verifiedManual(map,'F',1,attempt),/map evidence/)
 const other=mapFor('detour')
 assert.throws(()=>verifiedManual({...other,best:14},'T',1,submit(other,'T',1)),/map evidence/)
})
