'use strict'
// The reader can inspect the ground truth. Match candidate histories only
// on evidence visible to the controller, never on the reader's extra facts.
;(()=>{
  const choices=['max','log','index','bulk']
  const solution=(r,task)=>task==='audit'?r[0]:task==='withdraw'?r[2][1]:String(Math.max(4,+r[2][0]))
  function inspect(rows,row,task,store,budget){
    const [order,,rank,,dw,da]=row
    const n=order.length, m=rank[0], target=solution(row,task)
    const log=store==='log'||store==='bulk'
    const d=task==='arrive'?0:task==='audit'?(log?da:Infinity)
      :dw===0?0:log?dw:store==='index'?1:Infinity
    const buying=store==='bulk'&&d>0
    const spent=!Number.isFinite(d)?0:buying?(budget>=n?n:0):Math.min(d,budget)
    const received=log?order.slice(n-spent).split('').reverse().join(''):spent?rank[1]:''
    const status=d===Infinity?'lost':d>budget?'priced':buying&&spent===0?'missed':'delivered'
    let count=0,alternate=null,unique=0
    const groups=new Map()
    for(const candidate of rows){
      if(candidate[0].length!==n||candidate[2][0]!==m)continue
      if(spent&&(log?!candidate[0].endsWith(order.slice(n-spent)):candidate[2][1]!==rank[1]))continue
      count++
      const answer=solution(candidate,task)
      const key=task==='audit'?'orders':answer
      groups.set(key,(groups.get(key)||0)+1)
      // For an audit of an index, demonstrate a collision even with all
      // ranks visible. A zero-read withdrawal has seen none of those ranks.
      if(answer!==target&&!alternate&&(store!=='index'||task!=='audit'||candidate[2]===rank))alternate=candidate
    }
    unique=task==='audit'?count:groups.size
    if(!count||(unique===1)!==(status==='delivered'))throw Error('Incorrect observation partition')
    return {count,unique,alternate,groups:[...groups.entries()].sort(),target,received,spent,status,d}
  }
  function breakdown(view,bulk){
    const [,,,,delivered,lost,priced,spent,all,allSpent]=view
    return {counts:[bulk?all:delivered,priced,lost,bulk?delivered-all:0],spent:bulk?allSpent:spent}
  }
  function pairs(rows){
    const buckets=new Map(),result=[]
    for(const row of rows){
      const [order,screen,rank,writes,d]=row
      if(order.length!==6)continue
      const key=[screen,rank,writes,order.at(-1)].join()
      const bucket=buckets.get(key)||[[],[]],side=Number(d>2)
      for(const r of bucket[1-side])result.push(side?[r,row]:[row,r])
      bucket[side].push(row)
      buckets.set(key,bucket)
    }
    return result
  }
  globalThis.observations={choices,inspect,breakdown,pairs,solution}
})()
