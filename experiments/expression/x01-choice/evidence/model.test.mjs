import {test} from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import {verify} from './verify.mjs'

const {catalogs,orders,trial,tally} = model
const average = (kind,k,mode='scan') => tally(kind,mode,k,2).successes.reduce((a,b)=>a+b)/orders[kind].length

test('full sweep agrees with independent subset enumeration',()=>{
  assert.deepEqual(verify(model),{menus:174,settings:288,trials:87696})
})
test('free access and append-only scanning preserve the old plans',()=>{
  for (const menu of orders.both) {
    const basic = menu.filter(x=>catalogs.base.includes(x))
    const stable = [...basic,...menu.filter(x=>!basic.includes(x))]
    for (const goal of model.targets) for (let k=0;k<=5;k++) {
      for (const [mode,expanded] of [['scan',stable],['lookup',menu]]) {
        const first = trial(basic,goal,mode,k,3)
        if (first.path) assert(trial(expanded,goal,mode,k,3).path.length <= first.path.length)
      }
    }
  }
})
test('a useful command lowers average scan coverage at three reads, wins at four',()=>{
  assert.equal(average('base',3),6)
  assert.equal(average('shortcut',3),4.75)
  assert.equal(average('shortcut',4),7)
  assert.equal(average('shortcut',0,'lookup'),7)
  assert.equal(average('shortcut',3,'mandatory'),0)
  assert.equal(average('shortcut',3,'index'),20/3)
})
test('aliases help one brief while hiding others, including in the index',()=>{
  const menu = ['A','A′','B','C']
  assert.equal(trial(menu,1,'scan',1,1).status,'success')
  assert.equal(trial(menu,3,'index',2,2).status,'undiscovered')
  assert.equal(trial(menu,3,'index',3,2).status,'success')
  assert.equal(trial(catalogs.base,7,'lookup',0,2).status,'over')
  assert.throws(()=>trial(menu,7,'scan',-1,1),RangeError)
})
test('wrong intermediate states and target totals cannot hide in a correct mean',()=>{
  const snapshot=model.sweep()
  const broken={...model,trial(...args){
    const out=trial(...args)
    if(out.path?.length===2) out.path[0].after=0
    return out
  }}
  assert.throws(()=>verify(broken,snapshot),/intermediate/)
  snapshot.rows[0].successes.reverse()
  assert.throws(()=>verify(model,snapshot),/summary/)
})
