// Standalone calculation for the worked example, separate from the archived trials.
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const modes = ['trusted','local','shared','defective','bypass','both']

// The low k bits are the enabled routes. Further bits are specified in decision-cost.md.
function check(k, mode, world) {
  const bit = i => Boolean(world & (1 << i))
  const correct = i => {
    if (mode === 'trusted' || mode === 'bypass') return true
    if (mode === 'defective') return false
    return bit(mode === 'local' ? k+i : k)
  }
  const bypass = i => (mode === 'both' && bit(k+1+i)) || (mode === 'bypass' && bit(k+i))
  let safe = true
  for (let gap=0; gap<=k; gap++) {
    // The owner closes the window. After the owner, no stale write is possible.
    for (let i=0; i<gap; i++) {
      if (bit(i) && (bypass(i) || !correct(i))) safe=false
    }
  }
  return safe
}

export function calculate(k,mode) {
  assert(Number.isInteger(k) && k>=0 && k<=5)
  assert(modes.includes(mode))
  const bits = k + ({trusted:0,local:k,shared:1,defective:0,bypass:k,both:k+1})[mode]
  const labels = Array.from({length:2**bits}, (_,x)=>Number(check(k,mode,x)))

  // Repeated differences give the full multilinear coefficient. For every
  // nonconstant table here its degree meets the ask-every-bit upper bound.
  const difference = labels.slice()
  for (let step=1; step<difference.length; step*=2)
    for (let x=0; x<difference.length; x+=2*step)
      difference[x]=difference[x+step]-difference[x]
  const constant = labels.every(y=>y===labels[0])
  if (!constant) assert.notEqual(difference[0],0,'Need another lower bound')
  const depth = constant ? 0 : bits
  return {bits,depth,labels:labels.map(y=>y?'P':'F').join('')}
}

export function review() {
  const grid = modes.map(mode=>Array.from({length:6},(_,k)=>calculate(k,mode).depth))
  for (let k=0; k<=5; k++) {
    const expected = k ? [0,2*k,k+1,k,2*k,2*k+1] : Array(6).fill(0)
    assert.deepEqual(grid.map(row=>row[k]),expected)
    if (k) {
      const {labels}=calculate(k,'both')
      const x=2**(k+1)-1 // All routes on and good shared check
      const y=x+2**(2*k) // Only the final bypass changes
      assert.equal(labels[x],'P')
      assert.equal(labels[y],'F')
    }
  }
  const limit = grid.map(row=>row.findLastIndex(d=>d<=6))
  assert.deepEqual(limit,[5,3,5,5,3,2])
  return grid
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  for (const [index,row] of review().entries())
    console.log(modes[index].padEnd(11),row.join(' '))
  console.log('Checked 36 tables and five final bypass pairs.')
}
