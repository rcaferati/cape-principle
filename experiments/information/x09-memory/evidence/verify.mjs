import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// No imports from the simulator. Reconstruct the source directly from
// the history. Count costs from sufficient statistics of each prefix.
const count = (text,re) => (text.match(re) || []).length
const modes = ['fresh','cached','entry','document']
const examples = {
  unique:'NNNNNNNNN',stable:'NRRRRRRRR',churn:'NMMMMMMMM',
  unrelated:'NUUUUUUUU',mixed:'NRMRUMRMR',early:'NMMMRRRRR',late:'NRRRRRMMM'
}

function sourceAt(history) {
  const key = 'ABCDEFGHIJKLMNOPQRST'[count(history,/N/g)-1]
  const revision = 1 + count(history.slice(history.lastIndexOf('N')),/M/g)
  const stamp = history.length-count(history,/R/g)
  return {key,value:[key,revision].join('·'),revision,stamp}
}

export function exact(history,p,k,v) {
  const m = count(history,/N/g), q = count(history,/M/g), u = count(history,/U/g)
  const length = history.length, h = length-m
  const base = k*length+(p+1)*m
  return [
    (p+k)*length,
    base+(k+p+2)*q,
    base+v*h+(p+2)*q,
    base+v*h+(p+2)*(q+u)
  ]
}

// The last candidate is determined solely by the most recent event
// that required this policy to load. Check every intermediate artifact.
function oracle(prefix,policy,p,k,v) {
  const prior = prefix.slice(0,-1)
  const event = prefix.at(-1)
  const truth = sourceAt(prefix)
  const same = event !== 'N' && policy !== 0
  const fresh = [['read',p]]
  const load = [...fresh,['store',1]]
  const check = [['validate',v]]
  const renewal = [['invalidate',1],...load]
  const rejected = [['reject',k],...renewal]
  const cached = same ? sourceAt(prior.replace(policy===3 ? /R+$/ : /[RU]+$/,'')) : null
  const observed = same && policy>=2 ? policy===2 ? truth.revision : truth.stamp : null
  const stale = same && policy===1 && event==='M'
  const preparation = [
    fresh,
    event==='N' ? load : stale ? rejected : [],
    event==='N' ? load : event==='M' ? [...check,...renewal] : check,
    event==='N' ? load : event==='R' ? check : [...check,...renewal]
  ][policy]
  const total = exact(prefix,p,k,v)[policy]
  const cost = total - exact(prior,p,k,v)[policy]
  return {row:prefix.length,event,truth,candidate:cached,observed,
    proposal:stale ? cached.value : truth.value,answer:truth.value,
    phases:[...preparation,['commit',k]],cost,total}
}

export function verify(model,snapshot=model.sweep()) {
  const prices = []
  for (const p of [1,2,4,8]) for (const k of [1,2,4]) for (const v of [0,1,2,4])
    prices.push([p,k,v])
  assert.deepEqual(snapshot.modes,modes)
  assert.deepEqual(snapshot.prices,prices)
  assert.deepEqual(model.presets,examples)
  let prefixes = 0, runs = 0, boundaryChecks = 0
  const verifyWord = (word,price) => {
    const traces = model.compare(word,...price)
    assert.equal(traces.length,4)
    for (let policy=0;policy<4;policy++) {
      const trace = traces[policy]
      assert.equal(trace.length,word.length)
      for (let i=0;i<word.length;i++) {
        const prefix = word.slice(0,i+1)
        const expected = oracle(prefix,policy,...price)
        assert.deepEqual(trace[i],expected,'record ' + [word,i,policy,...price])
        assert.equal(model.completions(trace,expected.total-1),i)
        assert.equal(model.completions(trace,expected.total),i+1)
        prefixes++
        boundaryChecks+=2
      }
      runs++
    }
  }
  // Independently enumerate every word from base-four digits.
  const schedules = new Map()
  const winners = {fresh:0,cached:0,entry:0,document:0,tie:0}
  const dictionary = new Map()
  for (const {word,prefixes:refs} of snapshot.schedules) {
    assert.ok(!schedules.has(word),'duplicate schedule')
    schedules.set(word,refs)
  }
  for (let length=1;length<=5;length++) {
    for (let i=0;i<4**(length-1);i++) {
      const word = length===1 ? 'N' :
        'N' + Array.from(i.toString(4).padStart(length-1,'0'),x => 'UMRN'[x]).join('')
      const refs = schedules.get(word)
      assert.equal(refs?.length,length,'missing schedule ' + word)
      for (const [j,ref] of refs.entries()) {
        assert.ok(Number.isInteger(ref) && ref>=0 && ref<snapshot.costs.length)
        const prefix = word.slice(0,j+1)
        if (dictionary.has(prefix)) assert.equal(dictionary.get(prefix),ref)
        else {
          dictionary.set(prefix,ref)
          assert.deepEqual(snapshot.costs[ref],prices.map(price => exact(prefix,...price)),'prefix ' + prefix)
        }
      }
      for (const price of prices) {
        verifyWord(word,price)
        const totals = exact(word,...price)
        const winner = totals.findIndex(cost => totals.filter(x => x<=cost).length===1)
        winners[winner<0?'tie':modes[winner]]++
      }
      schedules.delete(word)
    }
  }
  assert.equal(schedules.size,0)
  assert.equal(new Set(dictionary.values()).size,snapshot.costs.length)
  assert.deepEqual(snapshot.winners,winners,'sweep winner counts')
  const summaries = Object.entries(examples).map(([name,word]) => {
    verifyWord(word,[4,4,1])
    const totals = modes.map((_,i) => Array.from(word,(_,j) => exact(word.slice(0,j+1),4,4,1)[i]))
    const at40 = totals.map(row => row.reduce((a,t) => a+Number(t<=40),0))
    return {name,word,totals,at40}
  })
  assert.deepEqual(snapshot.examples,summaries,'example budgets')
  return {schedules:dictionary.size,prices:prices.length,examples:summaries.length,runs,prefixes,boundaryChecks}
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {default:model} = await import('./model.js')
  console.log(verify(model))
}
