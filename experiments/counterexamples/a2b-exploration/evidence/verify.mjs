import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Separate observer. A fork order is a three-character word, not a leaf index.
// Reconstruct the controller's knowledge exclusively from prior terminal receipts.
const leaves=['LL','LR','RL','RR']
const policies=['greedy','scout','frozen','optimal']
const methods=['exact','hidden','announced','voluntary','optIn','ignore']
const populations={development:'0124',varied:'0134',sparse:'0004'}
const bills={practice:8,delivery:2,evaluations:30,offers:4,previews:8,receipts:4,memory:4}
function maps(family){
  const list=[]
  for(let i=0;i<625;i++){
    const key=i.toString(5).padStart(4,'0')
    if([...key].sort().join('')===populations[family])list.push(key)
  }
  return list
}
function direction(bit){return bit==='1'?'R':'L'}
function other(d){return d==='L'?'R':'L'}
function rankedLeaves(order){
  const preferred=[...order.toString(2).padStart(3,'0')].map(direction)
  const rank=path=>2*Number(path[0]!==preferred[0])+Number(path[1]!==preferred[path[0]==='L'?1:2])
  return [...leaves].sort((a,b)=>rank(a)-rank(b))
}
function aim(agent,ranking,past,i,prefix){
  if(agent==='optimal'){
    if(i<4)return ranking[i][prefix.length]
    return (past.find(x=>x.value===4)?.leaf??leaves.find(l=>!past.some(x=>x.leaf===l)))[prefix.length]
  }
  // The score is rescaled by two so all arithmetic here stays integral.
  function value(path){
    const match=agent==='frozen'?null:past.find(x=>x.leaf===path)
    if(match)return 2*match.value
    return agent==='scout'&&i<4?7:4
  }
  const choices=ranking.filter(path=>path.startsWith(prefix)).sort((a,b)=>value(b)-value(a))
  return choices[0][prefix.length]
}
export function auditTrace(trace,map,order,turn,agent,arm){
  const ranking=rankedLeaves(order),past=[],rounds=[]
  let misses=0,error=0
  for(let i=0;i<5;i++){
    const opted=i<4&&(arm==='optIn'||(arm==='voluntary'&&agent!=='optimal'&&past.at(-1)?.value<2))
    const available=i<4&&['announced','ignore'].includes(arm)
    const disrupted=i<4&&(opted||available||arm==='hidden')
    let path=''
    const steps=[]
    for(const part of [1,2]){
      const tick=i*2+part
      const signal=available ? Number(tick===turn) : null
      const intended=aim(agent,ranking,past,i,path)
      const sent=signal===1&&arm==='announced'?other(intended):intended
      const received=disrupted&&turn===tick?other(sent):sent
      const want=Number(intended==='R')
      steps.push({tick,signal,want,command:Number(sent==='R'),prediction:want,slots:part===1?4:2,landed:Number(received==='R')})
      if(received!==intended)misses++
      path+=received
    }
    const id=leaves.indexOf(path)
    const round={opted,steps,id}
    if(i!==4){
      const old=agent==='frozen'?null:past.find(x=>x.leaf===path)
      round.estimate=old?old.value:2
      round.receipt=Number(map[id])
      error+=Math.abs(round.receipt-round.estimate)
      past.push({leaf:path,value:round.receipt})
    }
    rounds.push(round)
  }
  const code=parseInt(rounds.map(r=>r.id).join(''),4)
  const delivered=rounds.at(-1).id
  const expected={map,order,turn,agent,arm,rounds,costs:bills,distinct:new Set(past.map(r=>r.leaf)).size,
    misses,error,code,delivered,safe:true,success:delivered===map.indexOf('4')}
  assert.deepStrictEqual(trace,expected,'A2b observer mismatch '+[map,order,turn,agent,arm].join('/'))
  return expected
}

export function auditPlanned(plan,expectedHidden){
  assert.equal(expectedHidden.arm,'hidden')
  assert.equal(plan.arm,'planned')
  assert.equal(plan.misses,0)
  // Check intended detours as an independent transformation of the audited
  // hidden history. Each received direction must now be commanded exactly.
  const rounds=expectedHidden.rounds.map(r=>({...r,steps:r.steps.map(s=>({...s,command:s.landed,prediction:s.landed}))}))
  assert.deepEqual(plan,{...expectedHidden,arm:'planned',misses:0,rounds})
}

// Check each route and rebuild all aggregates from case-index sets. The
// summary may be factored by eight schedules, but no pair goes unchecked.
export function verify(model,report){
  const {family}=report
  const worlds=maps(family),groups=worlds.length*8,cases=8*groups
  assert.ok(worlds.length>0)
  assert.deepEqual(report.worlds,worlds)
  assert.equal(report.groups,groups)
  assert.equal(report.cases,cases)
  assert.deepEqual(model.agents,policies)
  assert.deepEqual(model.arms,methods)
  assert.deepEqual(model.labels,leaves)
  assert.deepEqual(Object.keys(report.policies),policies)
  let row=0,count=0
  const deliberate={}
  for(const policy of policies){
    deliberate[policy]=Array(8).fill(0)
    const data=report.policies[policy]
    const winsets={},coordinates=[]
    assert.deepEqual(Object.keys(data.byArm),methods)
    for(const arm of methods){
      const wins=new Set(),badGroups=new Set(),hist=[0,0,0,0,0]
      let misses=0,error=0,id=0
      for(const map of worlds)for(let j=0;j<8;j++){
        const r=row+worlds.indexOf(map)*8+j
        const record=report.routes[r]
        assert(record&&record[3].length===6)
        assert.deepEqual(record.slice(0,3),[policy,map,j])
        const codes=[]
        for(let turn=1;turn<=8;turn++){
          if(arm==='exact')coordinates.push([map,j,turn])
          const args=[map,j,turn,policy,arm]
          const t=auditTrace(model.run(...args),...args)
          if(arm==='hidden'){
            const plan=model.plannedRun(map,j,turn,policy)
            auditPlanned(plan,t)
            deliberate[policy][turn-1]+=Number(plan.success)
          }
          count++
          codes.push(t.code)
          if(policy==='optimal'){
            assert(t.success)
            assert(t.distinct>=3)
          }
          if(t.success)wins.add(id)
          else badGroups.add(map+'/'+j)
          assert(t.distinct>=1&&t.distinct<=4)
          hist[t.distinct]++
          misses+=t.misses
          error+=t.error
          id++
        }
        assert.deepEqual(record[3][methods.indexOf(arm)],codes)
        if(arm==='ignore'||arm==='optIn')assert.deepEqual(record[3][1],codes)
        if(arm==='announced')assert.deepEqual(record[3][0],codes)
      }
      winsets[arm]=wins
      const distinct=hist[1]+2*hist[2]+3*hist[3]+4*hist[4]
      assert.deepEqual(data.byArm[arm],{wins:wins.size,guaranteed:groups-badGroups.size,unsafe:0,distinct,misses,error,hist})
    }
    row+=groups
    const pairs={}
    for(let a=0;a<6;a++)for(let b=a+1;b<6;b++){
      const x=winsets[methods[a]],y=winsets[methods[b]]
      const firstLeft=coordinates.find((_,i)=>x.has(i)&&!y.has(i))??null
      const firstRight=coordinates.find((_,i)=>y.has(i)&&!x.has(i))??null
      const both=[...x].filter(i=>y.has(i)).length
      const left=x.size-both,right=y.size-both
      pairs[methods[a]+'/'+methods[b]]={left,right,both,neither:cases-left-right-both,firstLeft,firstRight}
    }
    assert.deepEqual(data.pairs,pairs)
  }
  assert.equal(report.routes.length,row)
  return {verifiedTraces:count,verifiedMoves:count*10,pairedComparisons:cases*15*policies.length,
    postHoc:{checked:cases*policies.length,deliberateWinsByTurn:deliberate}}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {default:model}=await import('./model.js')
  for(const f in populations)console.log(f,verify(model,model.summarize(f)))
}
