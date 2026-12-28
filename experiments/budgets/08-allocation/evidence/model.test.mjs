import test from 'node:test'
import assert from 'node:assert/strict'
import model from './model.js'
import reader from '../06-upgrades/model.js'

const {optimize,minimum,prices,trace} = model
const purchases = result => result && result.plans.map(({j,p,cost})=>[j,p,cost])

test('the default optimum beats both endpoints and the equal split',()=>{
  const {rows,original,peak,winners,cheapest,next}=optimize(100,50)
  assert.equal(original,17)
  assert.deepEqual([rows[0].k,rows[50].k,rows[100].k],[50,27,20])
  assert.equal(peak,52)
  assert.deepEqual(winners,[1])
  assert.deepEqual(purchases(cheapest),[[1,99,100]])
  assert.deepEqual(purchases(next),[[1,100,101]])
  // Paying for the next size can unlock several sizes at once.
  assert.equal(optimize(101,50).peak,55)
})

test('the same 36 credits move from all agent to all interface as the work budget rises',()=>{
  for(const [b,x,k] of [[6,36,6],[30,9,16],[63,4,25],[134,1,39],[768,0,102]]) {
    const result=optimize(36,b)
    assert.deepEqual(result.winners,[x])
    assert.equal(result.peak,k)
  }
  assert.equal(optimize(36,30).next.cost,47)
})

test('the base-price tier nearest 50/n minimizes inspections at each target before the interface cap binds',()=>{
  for (let U=0;U<=100;U++) for (let n=1;n<=120;n++) {
    const top=Math.min(6,Math.floor(Math.sqrt(U)))
    const j=Math.min(top,Math.round(50/n))
    const cost=level=>(10-level)*n+n*n-Math.floor((U-level*level)*n*n/100)
    for (let tier=0;tier<=top;tier++) assert.ok(cost(j)<=cost(tier))
  }
})

test('the CAPE 07 opening purchase reaches the optimum with ten avoidable credits',()=>{
  const {rows,cheapest,peak}=optimize(135,50)
  assert.deepEqual([rows[36].j,rows[36].p,rows[36].k,peak],[6,99,100,100])
  assert.deepEqual(purchases(cheapest),[[5,100,125]])
  assert.equal(optimize(136,50).peak,120)
})

test('all winning allocations and all cheapest purchases are separate sets',()=>{
  assert.deepEqual(optimize(100,20).winners,[4,9])
  const result=optimize(36,50)
  assert.deepEqual(result.winners,[...Array.from({length:21},(_,i)=>i),25])
  assert.deepEqual(purchases(result.cheapest),[[2,25,29],[3,20,29]])
  assert.deepEqual(purchases(result.next),[[2,34,38],[3,29,38]])
  assert.deepEqual(optimize(100,50,4,1).winners,[0])
  assert.deepEqual(optimize(100,50,1,4).winners,[36,37,38,39,40])
})

test('the actual reader fits the last guaranteed size and fails on the next worst case',()=>{
  for(const [U,b,m,d] of [[100,50],[36,30],[36,50],[100,50,1,4],[136,47],[136,48],[0,0]]) {
    const {peak,rows,winners}=optimize(U,b,m,d)
    for(const x of winners) {
      const {j,p}=rows[x]
      for(const n of [peak,peak+1]) {
        if(n<1 || n>120) continue
        const fits=reader.run(Array(n).fill(10),10*j,p,10*b).complete
        assert.equal(fits,n===peak)
        const result=trace(n,b,j,p)
        assert.equal(result.fits,fits)
        assert.equal(result.work,(10-j)*n)
        assert.equal(result.extra,n*n-Math.floor(p*n*n/100))
        assert.equal(result.total,result.work+result.extra)
      }
    }
  }
  assert.equal(optimize(136,47).peak,117)
  assert.equal(optimize(136,47).next,null)
  assert.equal(optimize(136,48).peak,120)
  assert.equal(optimize(136,48).next,null)
})

// Price every possible purchase directly. Count successful sizes without
// using the analytic capacity, its inverse or the split optimizer.
function catalogue(b,m,d) {
  const offers=[]
  for(let j=0;j<=6;j++) for(let p=0;p<=100;p++) {
    let k=0
    for(let n=1;n<=120;n++) {
      const manual=n*n-Math.floor(p*n*n/100)
      if((10-j)*n+manual<=10*b) k++
    }
    offers.push({j,p,k,cost:m*j*j+d*p})
  }
  return offers
}

test('forward enumeration agrees for all 16 prices, 121 targets and every split of sampled budgets',()=>{
  const budgets=[0,1,6,20,30,34,47,48,50,63,110,120,134,768,1559,1560]
  const credits=[0,1,10,35,36,37,50,99,100,101,136,200,543,544]
  for(let m=1;m<=4;m++) for(let d=1;d<=4;d++) for(const b of budgets) {
    const offers=catalogue(b,m,d)
    const targets=[]
    for(let n=0;n<=120;n++) {
      let price=Infinity, plans=[]
      const first=Array(7).fill(null)
      for(const {j,p,k,cost} of offers) {
        if(k<n) continue
        if(first[j]===null) first[j]=p
        if(cost>price) continue
        if(cost<price) plans=[]
        price=cost
        plans.push([j,p,cost])
      }
      const tiers=prices(n,b,m,d)
      assert.equal(tiers.length,7)
      for(let j=0;j<=6;j++) {
        const row=tiers[j], p=first[j]
        assert.equal(row.j,j)
        assert.equal(row.p,p)
        assert.equal(row.agent,m*j*j)
        assert.equal(row.tool,p===null ? null : d*p)
        assert.equal(row.cost,p===null ? null : m*j*j+d*p)
      }
      const result=minimum(n,b,m,d)
      if(price===Infinity) assert.equal(result,null)
      else {
        assert.equal(result.cost,price)
        assert.deepEqual(purchases(result),plans)
      }
      targets.push(result)
    }
    for(const U of credits) {
      const result=optimize(U,b,m,d)
      const best=Math.max(...offers.filter(o=>o.cost<=U).map(o=>o.k))
      assert.equal(result.original,offers[0].k)
      assert.equal(result.peak,best)
      assert.equal(result.rows.length,U+1)
      const winners=[]
      for(let x=0;x<=U;x++) {
        const row=result.rows[x]
        const {j,p}=row
        assert.equal(row.x,x)
        assert.equal(row.y,U-x)
        assert.ok(Number.isInteger(j) && Number.isInteger(p))
        assert.ok(j>=0 && j<=6 && m*j*j<=x && (j===6 || m*(j+1)**2>x))
        assert.ok(p>=0 && p<=100 && d*p<=U-x && (p===100 || d*(p+1)>U-x))
        assert.equal(row.unused,U-m*j*j-d*p)
        assert.equal(row.k,offers[j*101+p].k)
        if(row.k===best) winners.push(x)
      }
      assert.deepEqual(result.winners,winners)
      assert.deepEqual(result.cheapest,targets[best])
      assert.deepEqual(result.next,targets[best+1]??null)
    }
  }
})

test('budgets, prices and targets are bounded integers',()=>{
  for(const args of [[0,10,0,0],[121,10,0,0],[10,-1,0,0],[10,20,7,0],[10,20,0,101]])
    assert.throws(()=>trace(...args),RangeError)
  for(const [fn,limit] of [[optimize,544],[minimum,120]]) {
    for(const x of [-1,0.5,limit+1,NaN]) assert.throws(()=>fn(x,50),RangeError)
    for(const b of [-1,1.5,1561,Infinity]) assert.throws(()=>fn(10,b),RangeError)
    for(const price of [0,1.5,5,NaN]) {
      assert.throws(()=>fn(10,50,price,1),RangeError)
      assert.throws(()=>fn(10,50,1,price),RangeError)
    }
  }
})
