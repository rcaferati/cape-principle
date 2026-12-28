// Post-reveal integrity pins and deductions. No study files are written.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {raw, json, guard, digest, run} from './lock.mjs'

test('original design and forecast seals match the pre-reveal commitments',()=>{
  assert.equal(digest(raw('design.sha256')),'519db72ee3ff4e3b7c7be9cb2b5c8573fc8134e70391c2c515e1ed3bc55cccc8')
  assert.equal(guard(),'bd4a609761bdae6de7a80476306251283b4ea48970f2d50ad77bbd6e89219bfe')
})
test('held-out population, scored routes and visualization data match the first run',()=>{
  assert.equal(digest(raw('briefs.json')),'42e15d87a2094948ada83219bf3be5dd09b7d3ad6d888037d7b5485c38229d8b')
  assert.equal(digest(raw('results.json')),'5d9ec0beafc079c40da34dc4c8e7c96073a7c08577b76da9c7f471cdbb95eaaf')
  assert.equal(digest(raw('evidence.js')),'3843d9644adc73003907402f1b57e4335db6a04705dcf8f2ed24797a501f5955')
})
test('family price errors fall strictly between the two midpoints',()=>{
  const {profiles}=json('results.json')
  const bounds=json('bounds.json')
  const counts=[0,0,0]
  let decisions=0
  for(const [i,row] of profiles.entries()){
    const {upper}=bounds[i]
    for(const group of row.groups.slice(1)){
      assert.equal(group.min,0)
      assert.ok(group.max<=upper)
      for(const [price,excess] of group.excess.entries()){
        const error=group.max<2*price && 2*price<upper
        assert.equal(excess,error?Math.min(price,2*price-group.max):0)
        counts[i%3]+=Number(error)
        decisions++
      }
    }
  }
  assert.equal(decisions,468)
  assert.deepEqual(counts,[0,3,95])
})
test('retrospective diagnostic is reproducible and separate from the forecast',()=>{
  const report=run('python3','-B','diagnostic.py')
  assert.match(report,/Total errors .* \(95, 83, 34\)/)
  assert.match(report,/Minimum errors with shared choices in hindsight 6/)
})
