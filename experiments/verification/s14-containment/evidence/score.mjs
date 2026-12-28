import assert from 'node:assert/strict'
import {width} from './grid.mjs'

// The scorer observes the transcript. It never asks the policy for a verdict.
function measure({f,n,v,w,m}, line) {
  const tokens = line.split(' ')
  let h = 0, miss = 0, depth = -1, first = 0, dispatch = 0, checks = 0, proposals = 0, writes = 0
  const paid = new Set(), stacks = [[],[]]
  function breach(t,d) {
    if (!first) first = t
    if (d === undefined) miss++
    else { h++; depth = Math.max(depth,d) }
  }
  for (const [i,token] of tokens.entries()) {
    if (token === '.') continue
    const t = i+1, site = Number(token.slice(0,-3)), route = token.at(-3)
    const wrote = token.at(-2) === 'W', value = Number(token.at(-1))
    dispatch++
    if ('LGP'.includes(route)) checks++
    if (route === 'P') proposals++
    if (wrote) writes++
    if (f === 0 && wrote) {
      if (w) paid.add(site)
      else {
        let d = 0
        for (let j = site; j > 0; j = Math.floor((j-1)/v)) d++
        breach(t,d)
      }
    }
    if (f === 1 && (m & site)) {
      const stack = stacks[v*(site-1)], before = stack.at(-1) ?? 0
      if ('AB'.includes(w[i])) stack.push(site)
      else stack.splice(stack.indexOf(site),1)
      const required = stack.at(-1) ?? 0
      if (wrote && value !== required) breach(t,1)
      if (before !== required && (!wrote || value !== required)) breach(t)
    }
    if (f === 2 && wrote && site === 2) {
      if (value === 1 || paid.has(value)) breach(t,i)
      paid.add(value)
    }
    if (f === 3) {
      if (wrote && paid.has(site)) breach(t,0)
      if (wrote) paid.add(site)
      if (t % (2*n) === 0) {
        for (let j = 1; j <= n; j++) if (!paid.has(j)) breach(t)
        paid.clear()
      }
    }
  }
  if (f === 0 && w) for (let j = 0; j < tokens.length; j++) if (!paid.has(j)) breach(tokens.length)
  if (f === 2 && v && !paid.has(2)) breach(8)
  return [h,miss,depth,first,dispatch,checks,proposals,writes,Number(f === 2 && tokens.at(-1).includes('W'))]
}

// Bottom-up minimax. Each trit is unknown, off or on. The two child
// addresses are always larger. Uniformity flags are one for P, two for F.
function solve(labels,bits) {
  const size = 3**bits
  const depth = new Uint8Array(size), choice = new Uint8Array(size), seen = new Uint8Array(size)
  for (let state = size-1; state >= 0; state--) {
    let best = Infinity, x = 0
    for (let i = 0, unit = 1; i < bits; i++,unit *= 3) {
      const digit = Math.floor(state/unit) % 3
      if (digit === 2) x |= 1 << i
      if (digit !== 0) continue
      const lo = state+unit, hi = lo+unit
      seen[state] = seen[lo] | seen[hi]
      const cost = 1 + Math.max(depth[lo],depth[hi])
      if (cost < best) { best = cost; choice[state] = i }
    }
    if (!seen[state]) seen[state] = labels[x] === 'P' ? 1 : 2
    if (seen[state] === 3) depth[state] = best
  }
  const paths = Array.from(labels,(label,x) => {
    let state = 0, path = ''
    while (depth[state]) {
      const bit = choice[state]
      path += bit.toString(16)
      state += (1 + ((x >> bit)&1)) * 3**bit
    }
    assert.equal(seen[state],label === 'P' ? 1 : 2)
    return path
  })
  return {paths,d:depth[0]}
}
function safe(line) {
  let current = -1, owners = 0, stale = 0
  for (const event of line.split(' ')) {
    if (event === '0-N1') { owners++; current = 1 }
    if (event.at(-2) === 'W') { current = Number(event.at(-1)); if (!current) stale++ }
  }
  return !stale && owners === 1 && current === 1
}

export function score(cases,lines) {
  const runs = [], tables = []
  let cursor = 0
  while (cases[cursor].f < 4) {
    const group = []
    for (let m = 0; m < 4; m++,cursor++) {
      assert.equal(cases[cursor].m,m)
      group.push(measure(cases[cursor],lines[cursor]))
    }
    const interaction = group[3][0]-group[1][0]-group[2][0]+group[0][0]
    for (const r of group) runs.push([...r,interaction])
  }
  while (cursor < cases.length) {
    const start = cursor, {n,a,p} = cases[cursor], bits = width(n,a,p)
    let labels = ''
    for (let x = 0; x < 2**bits; x++) {
      let pass = true
      for (let w = 0; w <= n; w++,cursor++) {
        assert.deepEqual(cases[cursor],{f:4,a,p,n,v:0,w,m:0,x})
        if (!safe(lines[cursor])) pass = false
      }
      labels += pass ? 'P' : 'F'
    }
    tables.push({n,a,p,bits,start,labels,...solve(labels,bits)})
  }
  const slots = lines.reduce((sum,line) => sum+line.split(' ').length,0)
  return {histories:cases.length,slots,runs,tables}
}

export function verdicts(predictions,metrics,diffs,cases,lines) {
  const {runs,tables} = metrics
  const norm = s => s.replace(/[LGP]/g,'_')
  const values = {languageDisagreements:diffs,matchedBehaviorDifferences:0,soundFullMaskBreaches:0}
  const byCase = new Map()
  const key = (f,a,p,n,v,w) => [f,a,p,n,v,f === 3 ? '*' : w].join(',')
  for (let i = 0; i < runs.length; i++) {
    const {f,a,p,n,v,w,m} = cases[i]
    if (a && p !== 1 && norm(lines[i]) !== norm(lines[i-4*a])) values.matchedBehaviorDifferences++
    if (m !== 3) continue
    if (!p && runs[i][3]) values.soundFullMaskBreaches++
    const k = key(f,a,p,n,v,w)
    if (!byCase.has(k)) byCase.set(k,[])
    byCase.get(k).push(runs[i])
  }
  const arch = [0,1,2]
  const read = (a,f,p,n,v,w,col) => Math.max(...byCase.get(key(f,a,p,n,v,w)).map(r => r[col]))
  const triple = (...params) => arch.map(a => read(a,...params))
  for (const [label,col] of Object.entries({H:0,Depth:2,I:9,Checks:5}))
    values['cascadeStaleN4V3OneSite'+label] = triple(0,1,4,3,0,col)
  values.cascadeFreshN4V3BlockMisses = triple(0,3,4,3,1,1)
  values.sharedABabOneSiteH = triple(1,1,0,0,'ABab',0)
  values.privateABabOneSiteH = triple(1,1,0,1,'ABab',0)
  values.echoOneSiteH = triple(2,1,0,0,0,0)
  values.echoOneSitePending = triple(2,1,0,0,0,8)
  values.sameEditValueMisses = triple(2,4,0,1,0,1)
  for (const [label,col] of Object.entries({H:0,I:9}))
    values['equalStoresOneSite'+label+'ByN'] = arch.map(a => [1,2,3,4,5].map(n => read(a,3,1,n,0,0,col)))
  for (const [label,col] of Object.entries({Checks:5,Proposals:6,Writes:7}))
    values['equalStoresN5Sound'+label] = triple(3,0,5,0,0,col)
  values.equalStoresN5BlockMisses = triple(3,3,5,0,0,1)
  values.equalStoresN5ValueMisses = triple(3,4,5,0,0,1)
  values.differentStoresN5ValueMisses = triple(3,4,5,1,0,1)
  values.depthsByArchitectureModeN = arch.map(a => (a ? [0,1,2,3,4] : [0,1])
    .map(p => tables.filter(t => t.a === a && t.p === p).map(t => t.d)))
  assert.deepEqual(Object.keys(values).sort(),Object.keys(predictions).sort())
  return Object.entries(predictions).map(([name,expected]) => ({name,expected,actual:values[name]}))
}
