// One paid first step. Once the brief arrives the optimal suffix may depend on it.
const Commitment = (() => {
  'use strict'
  const modes = ['early','shared','hybrid']
  const goals = ['A','B']
  const switches = [null,0,1,2]
  function edges(node, mode, k, turn) {
    const list = []
    const add = (to, action, cost=1) => list.push({from:node,to,action,cost})
    if (node === 'start') {
      if (mode !== 'shared') for (const g of goals) add(g,'Prepare '+g)
      if (mode !== 'early') add('P1','Shared prep 1')
      add('start','Wait')
    } else if (goals.includes(node)) {
      add('done'+node,'Finish '+node)
      if (turn !== null) add(node === 'A' ? 'B' : 'A','Switch',turn)
    } else if (node.startsWith('P')) {
      const j = Number(node.slice(1))
      if (j < k) add('P'+(j+1),'Shared prep '+(j+1))
      else for (const g of goals) add('done'+g,'Finish '+g)
    }
    return list
  }

  // Weighted shortest paths, including free transfer and a paid wait loop.
  function paths(first, mode, k, turn) {
    const open = [{node:first.to,cost:first.cost,steps:[first]}]
    const found = new Map()
    while (open.length) {
      open.sort((a,b) => a.cost-b.cost)
      const path = open.shift()
      if (found.has(path.node)) continue
      found.set(path.node,path)
      for (const e of edges(path.node,mode,k,turn))
        open.push({node:e.to,cost:path.cost+e.cost,steps:[...path.steps,e]})
    }
    return goals.map(g => found.get('done'+g) ?? null)
  }

  function solve(budget=2, reveal=1, prep=1, turn=null) {
    if (!Number.isInteger(budget) || budget<1 || budget>6 || ![0,1].includes(reveal) ||
        !Number.isInteger(prep) || prep<1 || prep>4 || !switches.includes(turn))
      throw RangeError('Invalid decision problem')
    const results = {}
    for (const mode of modes) {
      const moves = edges('start',mode,prep,turn).map(first => {
        const pathsByGoal = paths(first,mode,prep,turn)
        const fits = pathsByGoal.map(p=>Boolean(p && p.cost <= budget))
        return {first:first.to, paths:pathsByGoal, fits, count:fits.filter(Boolean).length}
      })
      const known = goals.map((_,i)=>Math.min(...moves.map(m=>m.paths[i]?.cost ?? Infinity)))
      const blind = Math.max(...moves.map(m=>m.count))
      const count = reveal ? blind : known.filter(c=>c<=budget).length
      const best = goals.map((_,i)=>moves.find(m=>m.paths[i]?.cost===known[i]).first)
      const choices = reveal ? moves.filter(m=>m.count===blind).map(m=>m.first) : best
      results[mode] = {known,blind,count,guarantee:count===goals.length,choices,moves}
    }
    return {budget,reveal,prep,turn,results}
  }
  function sweep() {
    const rows=[]
    for(let b=1;b<=6;b++) for(const r of [0,1]) for(let k=1;k<=4;k++) for(const t of switches)
      rows.push(solve(b,r,k,t))
    return rows
  }
  return {solve,sweep,modes}
})()
if (typeof module !== 'undefined') module.exports = Commitment
