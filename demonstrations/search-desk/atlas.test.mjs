// Read the outcome atlas by response positions, without the component's reducer.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import {atlasRows, atlasLayout} from './atlas-data.mjs'

const recorded = JSON.parse(readFileSync(new URL('results.json', import.meta.url))).panels.overlap
const acceptedOld = {A:'rfcp', B:'', C:'', 'B-R':'r', 'B-F':'f', 'B-C':'c', 'B-P':'', 'C-off':'rfcp'}
const total = 40320 / 4 // Two disjoint result-before-preview constraints.
const alphabet = 'rRfFcCpP'

// In full overlap an omitted preview check cannot admit an old preview.
// Its request is never issued if the old results are rejected.
function expected(order, admitted) {
  const masks = Array(9).fill(0)
  let base = '', final = ''
  for (const field of 'rfcp') {
    const old = order.indexOf(field) + 1
    const fresh = order.indexOf(field.toUpperCase()) + 1
    const accepted = admitted.includes(field)
    base += old > fresh ? '1' : '2'
    final += accepted && old > fresh ? '1' : '2'
    // Obsolete data persists until a later fresh write, or the end.
    const stop = old < fresh ? fresh : 9
    if (accepted) for (let step = old; step < stop; step++) masks[step]++
  }
  return {base, final, masks, exposed:masks.filter(Boolean).length, writes:admitted.length}
}

const orders = atlasRows('A')
const groups = atlasLayout(orders)
test('one legal order per original address, including both preview dependencies', () => {
  assert.equal(orders.length, total)
  let prior = ''
  for (const {order} of orders) {
    assert.equal([...order].sort().join(''), 'CFPRcfpr')
    assert.ok(order.indexOf('r') < order.indexOf('p') && order.indexOf('R') < order.indexOf('P'))
    const key = [...order].map(x => alphabet.indexOf(x)).join('')
    assert.ok(key > prior, 'Duplicated or reordered schedule '+order)
    prior = key
  }
})

for (const [variant,old] of Object.entries(acceptedOld)) {
  test(variant+' · every intermediate exposure and final origin agrees with the position oracle', () => {
    const rows = variant === 'A' ? orders : atlasRows(variant)
    assert.equal(rows.length, total)
    const histogram = {}
    let unsafe = 0, writes = 0
    for (const [i,row] of rows.entries()) {
      const {order,base,final,masks,exposed,writes:count} = row
      assert.equal(order, orders[i].order)
      assert.deepEqual({base,final,masks,exposed,writes:count}, expected(order,old), variant+' '+order)
      histogram[final] = (histogram[final] ?? 0)+1
      unsafe += Number(exposed > 0)
      writes += count
    }
    assert.deepEqual(histogram,recorded[variant].histogram)
    assert.equal(unsafe,recorded[variant].unsafe)
    assert.equal(writes,recorded[variant].staleWrites)
    if (variant !== 'A') assert.deepEqual(atlasLayout(rows),groups, 'A point changed its baseline address')
  })
}

test('a current ending can conceal old data at every preceding step', () => {
  const recovered = orders.filter(x => x.final === '2222')
  assert.equal(recovered.length,840)
  // Each old response must precede its replacement. At odd steps at least one pair is open.
  assert.ok(recovered.every(x => [1,3,5,7].every(k => x.masks[k] > 0)))
  assert.deepEqual([4,5,6,7].map(n => recovered.filter(x => x.exposed === n).length),[12,66,228,534])
  const atStep = rows => Array.from({length:9},(_,step) => rows.filter(x => x.masks[step]>0).length)
  assert.deepEqual(atStep(recovered), [0,840,690,840,744,840,690,840,0])
  assert.deepEqual(atStep(orders), [0,5040,6840,7980,8652,9090,9330,9450,9240])
  const ever = Array.from({length:9},(_,step) => orders.filter(x => x.masks.slice(0,step+1).some(Boolean)).length)
  assert.deepEqual(ever, [0,5040,7920,9360,9936,10080,10080,10080,10080])
})

test('all 10,080 orders map to distinct points in 16 contiguous, proportionate baseline sectors', () => {
  const tau = Math.PI*2
  const mod = x => (x % tau + tau) % tau
  const close = (a,b) => assert.ok(Math.abs(a-b) < 1e-8, 'Geometry mismatch '+a+' vs '+b)
  const points = new Set(), indicesSeen = new Set()
  assert.equal(groups.length, 16)
  assert.deepEqual(groups.map(g=>g.base).sort(),Object.keys(recorded.A.histogram).sort())
  const sorted = [...groups].sort((a,b) => mod(a.start)-mod(b.start))
  for (const [i,{base,indices,dots,start,end}] of sorted.entries()) {
    const size = recorded.A.histogram[base]
    assert.equal(indices.length,size)
    assert.equal(dots.length,size)
    close(end-start,tau*size/total)
    close(mod(sorted[(i+1)%sorted.length].start-start),end-start)
    for (const [j,{x,y}] of dots.entries()) {
      const index = indices[j]
      assert.equal(orders[index].base,base)
      if (j>0) {
        const prior = indices[j-1]
        const delta = orders[index].exposed - orders[prior].exposed
        assert.ok(delta>0 || (delta===0 && index>prior), 'Duration and original address order')
      }
      indicesSeen.add(index)
      assert.ok(x>0 && x<700 && y>0 && y<700)
      const angle = Math.atan2(x-350,350-y)
      assert.ok(mod(angle-start) < end-start,'Dot outside its sector '+base)
      points.add(x.toFixed(3)+','+y.toFixed(3))
    }
  }
  assert.equal(indicesSeen.size,total)
  assert.equal(points.size,total)
})
