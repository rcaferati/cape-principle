import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

// The checker uses sets of switch names, no XOR transitions or graph search.
const labels=['∅','A','B','AB','C','AC','BC','ABC','D','AD','BD','ABD','CD','ACD','BCD','ABCD']
const names=['A','B','C','D','AB','AC','AD','BC','BD','CD']
const jobs={uniform:labels,single:['A','B','C','D'],pair:['AB','AC','BC','AD','BD','CD']}
const reference={singles:15,pairs:1008,anchored:1009,all:1023}
const active=lights=>[...lights].sort().join('') || '∅'

// Commuting involutions with positive cost. No shortest plan needs a repeated command.
function* subsets(selected,i=0,chosen=[]) {
  if(i===selected.length) {yield chosen;return}
  yield* subsets(selected,i+1,chosen)
  yield* subsets(selected,i+1,chosen.concat(selected[i]))
}
function goalOf(plan) {
  const str=plan.join('')
  return [...'ABCD'].filter(d=>str.split(d).length%2===0).join('') || '∅'
}

// Treat single toggles as edges incident on a fifth, unobserved vertex.
// Every component contributes exactly one parity constraint on five bits.
function capacity(selected) {
  const groups=[...'ABCD*'].map(d=>[d])
  for(const cmd of selected) {
    const [a,b]=[...cmd,'*']
    const from=groups.find(g=>g.includes(a)),to=groups.find(g=>g.includes(b))
    if(from!==to) {
      from.push(...to)
      groups.splice(groups.indexOf(to),1)
    }
  }
  return 2**(5-groups.length)
}

function replay(result,prices,selected,unit) {
  for(const [i,target] of labels.entries()) {
    const route=result[i]
    if(prices[i]===-1) {
      assert.equal(route,null,'unreachable target')
      continue
    }
    const lights=new Set()
    let paid=0
    for(const {id,after} of route.path) {
      assert.ok(selected.includes(id),'inactive command')
      for(const bit of id) {
        if(lights.has(bit)) lights.delete(bit)
        else lights.add(bit)
      }
      paid+=unit==='calls'?1:id.length
      assert.equal(labels[after],active(lights),'intermediate state')
    }
    assert.equal(active(lights),target,'target identity')
    assert.equal(route.price,paid,'price paid')
    assert.equal(paid,prices[i],'optimal price')
  }
}

export function verify(model,data=model.sweep()) {
  const units=['calls','flips']
  assert.deepEqual(data.commands,names)
  assert.deepEqual(data.states,labels)
  assert.deepEqual(data.units,units)
  assert.deepEqual(model.presets,reference)
  assert.equal(data.rows.length,1024)
  const counts=Array.from({length:11},()=>Array(5).fill(0))
  let plans=0,settings=0,trials=0
  for(let mask=0;mask<1024;mask++) {
    const selected=names.filter((_,i)=>Math.floor(mask/2**i)%2)
    const alternatives=new Map()
    for(const plan of subsets(selected)) {
      const key=goalOf(plan)
      if(!alternatives.has(key)) alternatives.set(key,[])
      alternatives.get(key).push({calls:plan.length,flips:plan.join('').length})
      plans++
    }
    assert.equal(alternatives.size,capacity(selected),'component count')
    counts[selected.length][Math.log2(alternatives.size)]++
    if(selected.every(s=>s.length===2)) {
      for(const state of alternatives.keys()) assert.ok(state==='∅'||state.length%2===0,'pair parity')
    }
    assert.equal(data.rows[mask].length,2)
    for(const [index,unit] of units.entries()) {
      const prices=labels.map(d=>alternatives.has(d)?Math.min(...alternatives.get(d).map(x=>x[unit])):-1)
      assert.deepEqual(data.rows[mask][index],prices,'per-state prices')
      replay(model.solve(mask,unit),prices,selected,unit)
      for(const [w,goals] of Object.entries(jobs)) {
        const curve=[]
        for(let b=0;b<=8;b++) {
          const expected=goals.filter(g=>alternatives.get(g)?.some(x=>x[unit]<=b))
          const found=model.affordable([...prices],b,w).map(i=>labels[i])
          assert.deepEqual(found,expected,'affordable identities')
          curve.push(expected.length)
          settings++
          trials+=goals.length
        }
        assert.deepEqual(model.curve(prices,w),curve,'coverage curve')
        for(const [name,key] of Object.entries(reference)) if(mask===key) {
          const profile=data.profiles.find(r=>r.name===name&&r.unit===unit)
          assert.equal(profile.mask,mask)
          assert.deepEqual(profile.coverage[w],curve,'preset curve')
          assert.equal(profile.total,alternatives.size===16?prices.reduce((a,b)=>a+b):null,'preset cost')
        }
      }
    }
  }
  assert.equal(data.profiles.length,8)
  assert.deepEqual(data.reachBySize,counts,'distribution by catalog size')
  return {catalogs:1024,plans,settings,trials}
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) console.log(verify((await import('./model.js')).default))
