import assert from 'node:assert/strict'

// Obligations come from the original routes, even if a route is later cut.
// Reconstruct counts from actual writes, independently of the policy decision.
function count(c,line) {
  const {n,k,mask,cut,order}=c
  const steps=line.split(' ')
  assert.equal(steps.length,2*n)
  const visits=new Set()
  let first=-1, duplicates=0, writes=0, a=0, b=0
  for (const [i,token] of steps.entries()) {
    const action=token[0], store=Number(token.slice(1))
    const isB=order[i]==='B'
    const j=isB?++b:++a
    assert.equal(store,isB && j>k ? n+j : j)
    if (!(mask & (isB?2:1))) {
      assert.equal(action,'D')
    } else if (isB && ((cut===1 && j===1)||(cut===2 && j===n))) {
      assert.equal(action,'C')
    } else if (action==='W') {
      writes++
      if (visits.has(store)) {
        if (first===-1) first=i+1
        duplicates++
      }
      visits.add(store)
    } else assert.equal(action,'R')
  }
  assert.equal(a,n)
  assert.equal(b,n)
  let missed=0
  for (let store=1;store<=2*n;store++) {
    if (store<=n || store>n+k) missed+=Number(!visits.has(store))
    else assert(!visits.has(store),'Unrequested store changed')
  }
  assert.equal(writes-duplicates+missed,2*n-k)
  return {duplicates,missed,writes,first}
}

export function score(cases,lines) {
  assert.equal(cases.length,lines.length)
  const groups=[]
  for (let i=0;i<cases.length;i+=4) {
    const {n,k,order,cut,policy}=cases[i]
    const arms=cases.slice(i,i+4).map((c,m)=>{
      assert.deepEqual(c,{n,k,order,cut,policy,mask:m})
      return count(c,lines[i+m])
    })
    const group={n,k,order,cut,policy}
    for (const key of ['duplicates','missed','writes']) {
      const [off,a,b,both]=arms.map(r=>r[key])
      group[key]=[off,a,b,both,both-a-b+off]
    }
    group.firsts=arms.map(r=>r.first)
    groups.push(group)
  }
  return {groups}
}

export function verdicts(predictions,{groups},differences) {
  const intact=groups.filter(g=>g.cut===0)
  const at=(n,k,policy,order='A'.repeat(n)+'B'.repeat(n),cut=0)=>{
    const found=groups.find(g=>g.n===n && g.k===k && g.policy===policy &&
      g.order===order && g.cut===cut)
    assert(found,'Missing forecast case')
    return found
  }
  const I=(n,k,p,order)=>at(n,k,p,order).duplicates[4]
  const prevented=(n,k,p,order,cut=1)=>at(n,k,p,order).duplicates[3]-
    at(n,k,p,order,cut).duplicates[3]
  const small=intact.filter(g=>g.n===4 && g.k===4 && g.policy===2)
  const result={
    solo:groups.reduce((s,g)=>s+g.duplicates[0]+g.duplicates[1]+g.duplicates[2],0),
    disjoint:intact.filter(g=>!g.k && g.duplicates[4]!==0).length,
    always:intact.filter(g=>g.policy===0 && g.duplicates[4]!==g.k).length,
    increment:I(32,32,0)-I(32,31,0),
    fixed:I(32,2,0),
    full:I(32,32,0),
    gap:Math.max(...intact.filter(g=>g.policy===1).map(g=>g.duplicates[4])),
    plateau:I(32,32,1)-I(32,1,1),
    batched:I(32,32,2),
    paired:I(32,32,2,'AB'.repeat(32)),
    small:small.reduce((s,g)=>s+g.duplicates[4],0),
    perfect:small.filter(g=>g.duplicates[3]===0).length,
    perStore:intact.filter(g=>g.policy===3 && (g.duplicates[3] || g.missed[3])).length,
    global:at(32,0,4).missed[3],
    floor:at(32,32,3).missed[4],
    protect:prevented(32,32,0),
    escape:prevented(32,32,1),
    double:prevented(2,2,2,'AABB'),
    remote:prevented(2,1,2,'BBAA',2),
    price:at(2,1,2,'BBAA',2).missed[3]-at(2,1,2,'BBAA').missed[3],
    agreement:differences
  }
  assert.deepEqual(predictions.map(p=>p.id),Object.keys(result))
  return predictions.map(p=>({...p,actual:result[p.id]}))
}
