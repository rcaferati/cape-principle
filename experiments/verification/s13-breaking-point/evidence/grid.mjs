import assert from 'node:assert/strict'

// Each public problem has its own fact map. Do not fold different topologies
// together, or use certificate lengths to answer questions in the solver.
export function grid(worlds) {
  const cases=[]
  const conflicts=new Set()
  let repeated=false
  for (let n=0;n<=5;n++) {
    for (const kind of n<2?['C']:['U','P','C']) {
      const rows=worlds.filter(w=>w.n===n && w.kind===kind)
      for (const [version,key] of ['original','proposed'].entries()) {
        const labels=new Array(4**n), sizes=new Array(4**n)
        for (const w of rows) {
          const x=w.x, r=w[key]
          assert(Number.isInteger(x) && x>=0 && x<labels.length)
          assert.equal(typeof r.pass,'boolean')
          const label=r.pass?'P':'F'
          if(labels[x]!==undefined) {
            if(labels[x]!==label) conflicts.add([n,kind,key].join('/'))
            repeated=true
          }
          labels[x]=label
          sizes[x]=r.size
        }
        assert.equal(labels.join('').length,labels.length,'Incomplete S12 domain')
        cases.push({n,kind,version,labels:labels.join(''),sizes})
      }
    }
  }
  if(conflicts.size) throw Error('Missing information: opposite labels for '+[...conflicts].join(', '))
  assert(!repeated,'Duplicate S12 record')
  assert.equal(cases.reduce((s,c)=>s+c.labels.length,0),worlds.length*2,'Unexpected S12 table')
  return {cases,conflicts:conflicts.size}
}

export const inputLine=({n,kind,version,labels})=>[n,kind,version,labels].join(' ')

// Exercise the preflight on a contradictory copy without changing the archive.
export function testPreflight(worlds) {
  const w=worlds[0]
  const bad={...w,proposed:{...w.proposed,pass:!w.proposed.pass}}
  assert.throws(()=>grid([...worlds,bad]),/Missing information/)
  assert.throws(()=>grid(worlds.slice(1)),/Incomplete/)
  assert.throws(()=>grid([...worlds,w]),/Duplicate/)
}
