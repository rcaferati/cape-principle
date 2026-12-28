import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Independent observer. Build every document as a list of booleans,
// partition by complete transcripts, and judge each class by the full text.
const methods = ['ack','fields','snapshot','record']
const goals = ['title','accent','all']
const pages = [1,2,4,8,16]
const fees = [0,1,2,3,4]
function documentAt(n,id) {
  const bits = id.toString(2).padStart(n+1,'0').split('').reverse().map(Number)
  const k = bits.slice(1).filter(Boolean).length
  return {id,bits,k}
}
function truth(doc,goal) {
  const fields = doc.bits.slice(1,goal === 'title' ? 1 : goal === 'accent' ? 2 : undefined)
  return doc.bits[0] === 1 && fields.every(x => x === 0)
}
function partition(docs,goal,view) {
  const grouped = new Map()
  const all = docs.map(doc => {
    const {indexes,record,path} = view(doc)
    const transcript = JSON.stringify([indexes.map(i => [i, doc.bits[i]]), record ? doc.k : null])
    if (!grouped.has(transcript)) grouped.set(transcript,{yes:[],no:[]})
    const cell = grouped.get(transcript)
    cell[truth(doc,goal) ? 'yes' : 'no'].push(doc.id)
    return {doc,cell,path,observed:indexes.reduce((s,i) => s + 2**i,0),k:record ? doc.k : null}
  })
  return all.map(({doc,cell,path,observed,k}) => {
    const mixed = cell.yes.length && cell.no.length
    const verdict = mixed ? 'open' : truth(doc,goal) ? 'pass' : 'fail'
    return {world:doc.id,path,observed,k,...cell,verdict}
  })
}

function oracleView(doc,goal,method) {
  const indexes = [], path = []
  if (method === 'fields') {
    const length = goal === 'title' ? 1 : goal === 'accent' ? 2 : doc.bits.length
    const failed = doc.bits.slice(0,length).findIndex((v,i) => v !== Number(i===0))
    const stop = failed === -1 ? length : failed + 1
    for (let i=0; i<stop; i++) {
      indexes.push(i)
      path.push([i,doc.bits[i]])
    }
  }
  if (method === 'snapshot') indexes.push(...doc.bits.keys())
  if (method === 'record') indexes.push(0)
  return {indexes,record:method === 'record',path}
}

// Each required field can by itself invalidate the clean output. Without
// a summary, every required field must therefore be read on the clean case.
function price(n,goal,page,fee) {
  const required = goal === 'title' ? 1 : goal === 'accent' ? 2 : n+1
  let chunks = 0
  for (let i=0; i<=n; i+=page) chunks++
  const loss = goal === 'accent' && n > 1
  const ambiguous = [2**(n+1),0,0,loss ? 2**n-2 : 0]
  const bounds = [null,1+required,1+chunks,loss ? null : 2+fee]
  const probes = [0,required,chunks,1]
  return methods.map((method,i) => ({
    method,write:1,setup:i===3?fee:0,observation:probes[i],ambiguous:ambiguous[i],bound:bounds[i]
  }))
}

export function verify(model) {
  const cases = []
  let transcripts = 0, mixtures = 0, prices = 0
  for (let n=1; n<=8; n++) {
    const docs = Array.from({length:2**(n+1)},(_,i) => documentAt(n,i))
    for (const goal of goals) {
      const ambiguous = []
      for (const method of methods) {
        const expected = partition(docs,goal,doc => oracleView(doc,goal,method))
        const actual = model.outcomes(n,goal,method)
        assert.equal(actual.length,expected.length)
        for (const [i,row] of expected.entries()) {
          assert.deepEqual(actual[i],row,'transcript ' + [n,goal,method,i])
          assert.equal(model.pass(i,goal),truth(docs[i],goal))
          assert.equal(model.changed(i),docs[i].k)
          transcripts++
        }
        ambiguous.push(expected.filter(r => r.verdict === 'open').length)
      }
      // In the interactive view the reader can add arbitrary field probes.
      if (n<=4) for (const {bits,id:reads} of docs) for (const record of [false,true]) {
        const indexes = [...bits.keys()].filter(i => bits[i] || (record && i===0))
        const expected = partition(docs,goal,() => ({indexes,record}))
        for (const {world,path,...evidence} of expected) {
          assert.deepEqual(model.inspect(n,goal,world,record,reads),evidence,'evidence for ' + [n,goal,world,record,reads])
          mixtures++
        }
      }
      const bounds = []
      for (const page of pages) for (const fee of fees) {
        const expected = price(n,goal,page,fee)
        assert.deepEqual(model.compare(n,goal,page,fee),expected,'price ' + [n,goal,page,fee])
        assert.deepEqual(ambiguous,expected.map(x => x.ambiguous))
        bounds.push(expected.map(x => x.bound))
        prices += methods.length
      }
      cases.push({n,goal,worlds:docs.length,ambiguous,bounds})
    }
  }
  assert.deepEqual(model.sweep(),{methods,pages,fees,cases},'snapshot')
  return {transcripts,mixtures,prices}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {default:model} = await import('./model.js')
  console.log(verify(model))
}
