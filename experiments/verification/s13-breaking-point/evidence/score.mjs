import assert from 'node:assert/strict'

function prefixMask(path,B) {
  let mask=0
  for (const bit of path.slice(0,B)) mask|=1<<Number(bit)
  return mask
}

function analyze(input,policy,audit) {
  const {n,labels,sizes}=input
  assert.equal(policy.length,2*3**(2*n))
  const depth=parseInt(policy[0],16)
  const paths=[]
  // A reviewer sees only the current state. The hidden configuration is
  // consulted for a single answer after the query has been chosen.
  for (let x=0;x<labels.length;x++) {
    let state=0, path=''
    while (policy[2*state]!=='0') {
      const action=policy[2*state+1]
      const bit=Number(action)
      assert(bit>=0 && bit<2*n && !path.includes(action))
      path+=action
      const next=state+(1+((x>>bit)&1))*3**bit
      assert(parseInt(policy[2*next],16)<parseInt(policy[2*state],16))
      state=next
    }
    if(policy[2*state+1]!==labels[x]) audit.wrong++
    assert(path.length>=sizes[x],'Stopped below S12 lower bound')
    paths.push(path)
  }
  assert.equal(Math.max(...paths.map(p=>p.length)),depth)
  const budgets=[]
  for (let B=0;B<=10;B++) {
    let pass=0,fail=0,open=0,fit=0,pair=null
    for (const [x,path] of paths.entries()) {
      if (sizes[x]<=B) fit++
      if (path.length<=B) {
        if (labels[x]==='P') pass++
        else fail++
      } else {
        open++
        if (pair===null && labels[x]==='P') {
          const mask=prefixMask(path,B)
          const y=paths.findIndex((p,j)=>labels[j]==='F' && ((x^j)&mask)===0)
          assert(y>=0 && paths[y].length>B && paths[y].slice(0,B)===path.slice(0,B))
          pair=[x,y]
        }
      }
    }
    assert.equal(open>0,depth>B)
    assert.equal(pair!==null,open>0)
    budgets.push({pass,fail,open,fit,pair})
  }
  return {...input,depth,policy,paths,budgets}
}

function boundariesFor(coupled) {
  assert.deepEqual(coupled.map(t=>t.n),[0,1,2,3,4,5])
  return Array.from({length:11},(_,B)=>{
    const intervals=[]
    for (const {n,depth} of coupled) {
      if (depth<=B) continue
      const previous=intervals.at(-1)
      if (previous && previous[1]===n-1) previous[1]=n
      else intervals.push([n,n])
    }
    const first=intervals[0]?.[0]??null
    const persistent=first===null?null:intervals.length===1 && intervals[0][1]===coupled.at(-1).n
    return {first,intervals,persistent}
  })
}

export function score(cases,lines,audit) {
  assert.equal(lines.length,cases.length)
  const tables=cases.map((c,i)=>analyze(c,lines[i],audit))
  assert.equal(audit.wrong,0,'Wrong decisions. Interpretation suspended.')
  const boundaries=[0,1].map(v=>boundariesFor(tables.filter(t=>t.kind==='C' && t.version===v)))
  const {labels}=tables.find(t=>t.kind==='C' && t.n===5 && t.version===1)
  // All other nine facts are fixed. Only one alternative matches them.
  const fixed=Array.from({length:10},(_,bit)=>
    [...labels].filter((label,x)=>label!==labels[x^(1<<bit)]).length)
  return {tables,boundaries,fixed}
}

export function verdicts(predictions,{tables,boundaries,fixed},audit) {
  const largest=kind=>Math.max(...tables.filter(t=>t.kind===kind && t.version).map(t=>t.depth))
  const coupled=tables.filter(t=>t.kind==='C' && t.version===1)
  const top=coupled.at(-1)
  const b=top.budgets,c=boundaries[1]
  // Conflicts and wrong answers are fatal preconditions already checked by
  // grid() and analyze(). Never assign credit to a suspended run.
  const scores={
    conflicts:audit.conflicts,
    original:Math.max(...tables.filter(t=>!t.version).map(t=>t.depth)),
    empty:coupled[0].depth,one:coupled[1].depth,two:coupled[2].depth,
    three:coupled[3].depth,four:coupled[4].depth,five:coupled[5].depth,
    unrelated:largest('U'),private:largest('P'),
    cross0:c[0].first,cross4:c[4].first,cross5:c[5].first,cross9:c[9].first,
    cross10:coupled.filter(t=>t.depth>10).length,
    persistent:c.filter(o=>o.persistent===true).length,
    fit:b[5].fit,pass5:b[5].pass,fail5:b[5].fail,open5:b[5].open,
    open9:b[9].open,hiddenPass:b[9].pair?.[0]??-1,hiddenFail:b[9].pair?.[1]??-1,
    open10:b[10].open,fixedMin:Math.min(...fixed),fixedMax:Math.max(...fixed),
    gap:Math.max(...top.paths.map((path,x)=>path.length-top.sizes[x])),
    wrong:audit.wrong,agreement:audit.differences
  }
  assert.deepEqual(predictions.map(f=>f.id),Object.keys(scores))
  return predictions.map(f=>({...f,actual:scores[f.id]}))
}
