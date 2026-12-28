import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

// Independent route certificate. A branch can only transfer or finish.
// Repeated transfers never shorten a route, including at zero price.
function oracle(mode, k, t) {
  const own = mode==='shared' ? k+1 : 2
  const opposite = t===null ? null : 2+t
  const cases = {}
  if(mode!=='shared') {
    cases.A=[2,opposite]
    cases.B=[opposite,2]
  }
  if(mode!=='early') cases.P1=[k+1,k+1]
  cases.start=[1+own,1+own]
  return cases
}
function replay(p, goal, key, mode, k, t) {
  let pos='start', paid=0
  assert.equal(p.steps[0].to,key)
  for (const step of p.steps) {
    assert.equal(step.from,pos)
    const to=step.to
    const action=to==='start'?'Wait':to.startsWith('done')?'Finish '+to.slice(4):
      to.startsWith('P')?'Shared prep '+to.slice(1):pos==='start'?'Prepare '+to:'Switch'
    assert.equal(step.action,action)
    let price=1
    if (pos==='start') {
      assert(to==='start' || (mode!=='early' && to==='P1') || (mode!=='shared' && ['A','B'].includes(to)))
    } else if (pos==='A'||pos==='B') {
      if (to!=='done'+pos) {
        assert(t!==null)
        assert.equal(to,pos==='A'?'B':'A')
        price=t
      }
    } else {
      assert.match(pos,/^P[1-4]$/)
      const j=+pos[1]
      if (j===k) assert.match(to,/^done[AB]$/)
      else assert.equal(to,'P'+(j+1))
    }
    assert.equal(step.cost,price)
    paid+=price
    pos=to
  }
  assert.equal(pos,'done'+goal)
  assert.equal(p.node,pos)
  assert.equal(p.cost,paid)
}

export function verify(rows) {
  const keys=new Set()
  let decisions=0, witnesses=0
  for (const {budget:b,reveal:r,prep:k,turn:t,results} of rows) {
    assert([1,2,3,4,5,6].includes(b)&&[0,1].includes(r)&&[1,2,3,4].includes(k)&&[0,1,2,null].includes(t))
    const key=JSON.stringify([b,r,k,t])
    assert(!keys.has(key))
    keys.add(key)
    for(const mode of ['early','shared','hybrid']) {
      const view=results[mode]
      const prices=oracle(mode,k,t)
      const options=Object.keys(prices)
      assert.deepEqual(view.moves.map(m=>m.first),options)
      const possible={}
      for(const move of view.moves) {
        const expected=prices[move.first]
        assert.equal(move.paths.length,2)
        for (const goal of [0,1]) {
          const p=move.paths[goal]
          if(expected[goal]===null) assert.equal(p,null)
          else {
            assert.equal(p.cost,expected[goal])
            replay(p,'AB'[goal],move.first,mode,k,t)
            witnesses++
          }
          decisions++
        }
        const flags=expected.map(c=>c!==null && b>=c)
        assert.deepEqual(move.fits,flags)
        possible[move.first]=Number(flags[0])+Number(flags[1])
        assert.equal(move.count,possible[move.first])
      }
      // Exhaust the possible mappings from observations to first actions.
      let best=0
      for (const x of options) for (const y of options) {
        if (r && x!==y) continue
        const attainable=[prices[x][0],prices[y][1]].filter(v=>v!==null && v<=b).length
        best=Math.max(attainable,best)
      }
      assert.equal(view.count,best)
      assert.equal(view.guarantee,best===2)
      assert.equal(view.blind,Math.max(...Object.values(possible)))
      const base=mode==='shared' ? k+1 : 2
      assert.deepEqual(view.known,[base,base])
      if (r) assert.deepEqual(view.choices,options.filter(key=>possible[key]===best))
      else {
        assert.equal(view.choices.length,2)
        view.choices.forEach((key,i)=>assert.equal(prices[key][i],base))
      }
    }
  }
  assert.equal(keys.size,192)
  return {settings:keys.size,decisions,witnesses}
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const {default:model}=await import('./model.js')
  console.log(verify(model.sweep()))
}
