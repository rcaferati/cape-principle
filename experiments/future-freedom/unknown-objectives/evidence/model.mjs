// Shortest verified delivery via primitive moves. This module does not see forecasts.
import assert from 'node:assert/strict'

function moves(world) {
  const links = Object.fromEntries([...world.stations].map(id => [id,[]]))
  for (const [a,b,w] of world.roads) {
    links[a].push([b,w])
    links[b].push([a,w])
  }
  return links
}

export function planner(world) {
  const links = moves(world)
  // Integer distance buckets. Reachability is keyed by position, completed
  // stages, scans in this stage, and remaining access to the checkpoint.
  function solve(task, cache, fee, mode) {
    const pending = [], best = new Map()
    function put(at, stage, mask, jump, cost, path) {
      const key = at + '/' + stage + '/' + mask + '/' + Number(jump)
      if (best.has(key) && best.get(key) <= cost) return
      best.set(key,cost)
      ;(pending[cost] ??= []).push({key,at,stage,mask,jump,path})
    }
    put(world.start,0,0,!!mode,0,'')
    for (let t=0; t<pending.length; t++) for (const {key,at,stage,mask,jump,path} of pending[t] ?? []) {
      if (best.get(key) !== t) continue
      if (stage === task.stages.length && task.finish.includes(at)) return [t+1,path+'.']
      if (jump) put(cache,stage,mask,mode==='repeat',t+fee,path+'!')
      const keep = jump && mode!=='start'
      if (stage < task.stages.length) {
        const [need,sites] = task.stages[stage]
        const bit = 1 << world.stations.indexOf(at)
        if (sites.includes(at) && !(mask&bit)) {
          const collected = mask|bit
          const ready = collected.toString(2).split('1').length-1 === need
          put(at,stage+Number(ready),ready ? 0 : collected,keep,t+1,path+'*')
        }
      }
      for (const [next,price] of links[at]) put(next,stage,mask,keep,t+price,path+next)
    }
    throw Error('No route')
  }
  return task => ({
    id:task.id, base:solve(task),
    runs:world.caches.flatMap(([id,fee]) => world.modes.map(mode=>solve(task,id,fee,mode)))
  })
}

export function checkBriefs(world, briefs) {
  const seen = new Set(), names = new Set()
  assert.equal(briefs.length,144)
  function sites(s,n) {
    assert(typeof s==='string' && s.length>=1 && s.length<=n)
    assert([...s].every(c=>world.stations.includes(c)))
    assert.equal([...new Set(s)].sort().join(''),s)
  }
  for (const [i,task] of briefs.entries()) {
    assert.equal(task.id,i+1)
    assert(typeof task.family==='string' && task.family.trim())
    names.add(task.family)
    assert.equal(task.family,briefs[i-i%36].family)
    sites(task.finish,4)
    assert(task.stages.length>=1 && task.stages.length<=3)
    for (const [k,pool] of task.stages) {
      sites(pool,5)
      assert(Number.isInteger(k) && k>=1 && k<=Math.min(3,pool.length))
    }
    seen.add(JSON.stringify([task.stages,task.finish]))
  }
  assert.equal(names.size,4)
  assert.equal(seen.size,144)
}
