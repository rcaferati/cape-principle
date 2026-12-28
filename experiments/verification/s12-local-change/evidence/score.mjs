import assert from 'node:assert/strict'

// Score the writes that happened. The admission rules are absent here.
// Required private deliveries depend on the input, never on what was saved.
function observe({n,kind,x,gap},line) {
  const required=new Set([0])
  if (kind==='P') for (let i=2;i<=n;i++) {
    if (x & (1 << (2*i-2))) required.add(i)
  }
  const tokens=line.split(' ')
  assert.equal(tokens.length,6)
  let stale=0,first=-1,privateCount=0,rev='-'
  for (const [index,token] of tokens.entries()) {
    const [action,reported]=token.split('/')
    const id=index===gap || index>n ? 0 : (index<gap ? index+1 : index)
    const code=action[0]
    assert.equal(token,code+id+'/'+reported)
    if (index>n) assert.equal(code,'I')
    else if (index===gap) {
      assert.equal(code,'N')
      assert(required.delete(0))
      rev='1'
    } else {
      assert('UGDFPW'.includes(code))
      if (code==='P') {
        assert(required.delete(id),'Unauthorized private write')
        privateCount++
      }
      if (code==='W') {
        assert(kind==='C'||id===1)
        stale++
        if (first===-1) first=index+1
        rev='0'
      }
    }
    assert.equal(reported,rev)
  }
  return [stale,required.size,privateCount,first,Number(rev)]
}

function aggregate(rows) {
  const [stale,missed,local,first,final]=[0,1,2,3,4].map(i=>rows.map(r=>r[i]))
  const pass=rows.every(([bad,missing,,,end])=>bad===0 && missing===0 && end===1)
  return {stale,missed,private:local,first,final,pass}
}

// Project the recorded truth table onto each possible query mask. Store
// the smallest passing and failing configuration for each answer pattern.
// Sorting masks by width before testing them would change the witness order.
function certificates(records) {
  const count=records.length
  const bits=new Uint8Array(count)
  const min=records.map(()=>Infinity)
  const proof=records.map(()=>[])
  const opposite=records.map(()=>new Int16Array(count))
  const accept=new Int16Array(count), reject=new Int16Array(count)
  for (let mask=0;mask<count;mask++) {
    if (mask) bits[mask]=1+bits[mask&(mask-1)]
    accept.fill(-1)
    reject.fill(-1)
    for (let x=count-1;x>=0;x--) {
      const bucket=records[x].pass?accept:reject
      bucket[x&mask]=x
    }
    for (let x=0;x<count;x++) {
      const other=(records[x].pass?reject:accept)[x&mask]
      opposite[x][mask]=other
      if (other!==-1 || bits[mask]>min[x]) continue
      if (bits[mask]<min[x]) {
        proof[x]=[]
        min[x]=bits[mask]
      }
      proof[x].push(mask)
    }
  }
  for (const [x,record] of records.entries()) {
    assert(proof[x].length,'Full facts did not determine the verdict')
    const witnesses=[]
    for (let mask=0;mask<count;mask++) {
      if (bits[mask]>=min[x]) continue
      const y=opposite[x][mask]
      assert(y>=0 && ((y^x)&mask)===0 && records[x].pass!==records[y].pass)
      witnesses.push(y)
    }
    Object.assign(record,{size:min[x],masks:proof[x],witnesses})
  }
}

export function score(cases,lines) {
  assert.equal(cases.length,lines.length)
  const worlds=[]
  let i=0
  while (i<cases.length) {
    const {n,kind}=cases[i]
    const table=[]
    for (let x=0;x<4**n;x++) {
      const rows=[[],[]]
      for (let gap=0;gap<=n;gap++) {
        for (let version=0;version<=1;version++,i++) {
          assert.deepEqual(cases[i],{n,kind,x,gap,version})
          rows[version].push(observe(cases[i],lines[i]))
        }
      }
      const original=aggregate(rows[0]), proposed=aggregate(rows[1])
      assert(original.pass,'Original contract failure. Suspend interpretation.')
      table.push({n,kind,x,original,proposed})
    }
    for (const v of ['original','proposed']) certificates(table.map(w=>w[v]))
    worlds.push(...table)
  }
  return {worlds}
}

export function verdicts(predictions,{worlds},differences) {
  const index=new Map(worlds.map(w=>[[w.n,w.kind,w.x].join('/'),w.proposed]))
  const at=(n,x,kind='C')=>index.get([n,kind,x].join('/'))
  const count=(rows,criterion)=>rows.filter(criterion).length
  const sum=arr=>arr.reduce((a,b)=>a+b,0)
  const largest=worlds.filter(w=>w.kind==='C' && w.n===5)
  const four=largest.filter(w=>(w.x & 170)===170)
  const results={
    original:count(worlds,w=>!w.original.pass),
    missed:sum(worlds.map(w=>sum(w.original.missed)+sum(w.proposed.missed))),
    final:sum(worlds.map(w=>count(w.proposed.final,(v,j)=>v!==w.original.final[j]))),
    atStart:count(worlds,({proposed:p})=>p.stale[0]!==0 || p.missed[0]!==0 || p.final[0]!==1),
    empty:at(0,0).size,
    singlePass:at(1,3).size,
    singleFail:at(1,1).size,
    unrelated:at(5,1023,'U').size,
    private:at(5,1023,'P').size,
    coupled:at(5,1023).size,
    privateWrites:sum(worlds.filter(w=>w.n===5 && w.kind==='P').map(w=>sum(w.proposed.private))),
    privateDelta:count(worlds.filter(w=>w.kind==='U'),w=>{
      const p=at(w.n,w.x,'P')
      return p.pass!==w.proposed.pass || p.size!==w.proposed.size
    }),
    passing:count(largest,w=>w.proposed.pass),
    failures:count(largest,w=>!w.proposed.pass && w.proposed.size===2),
    passLaw:count(worlds,w=>w.proposed.pass && w.proposed.size!==(w.kind==='C'?w.n:1)),
    failLaw:count(worlds,w=>!w.proposed.pass && w.proposed.size!==2),
    stale:sum(largest.map(w=>sum(w.proposed.stale))),
    last:count(at(5,256).stale,bad=>bad>0),
    proofs:at(5,682).masks.length,
    badProofs:at(5,341).masks.length,
    fourPass:count(four,w=>w.proposed.pass),
    fourFail:count(four,w=>!w.proposed.pass),
    agreement:differences
  }
  assert.deepEqual(predictions.map(p=>p.id),Object.keys(results))
  return predictions.map(f=>({...f,actual:results[f.id]}))
}
