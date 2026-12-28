// Supplementary 08A regression tests. Recorded observations remain read-only.
import test from 'node:test'
import assert from 'node:assert/strict'
import {read, verifyLock} from './lock.mjs'
import {apply, delivered, orders, prepare, score, work} from './model.mjs'

const {jobs, seal, observed} = JSON.parse(read('results.json'))
assert.equal(seal, verifyLock().seal)
const brief = (family, targets='A') => ({
  family, targets, accept:Object.fromEntries([...targets].map(t => [t,'123']))
})
const card = (id, override={}) => Object.freeze({
  id, target:id[0], value:Number(id[1]), permit:true, damage:false, requires:0, cost:1, ...override
})

test('Scan and Batch never request a card beyond the deciding block', () => {
  for (const block of [1,4]) {
    const prefix = ['A1','B1','C1','D1'].slice(0,block)
    let reads = 0
    const trace = work(brief('museum'), (...args) => {
      assert.equal(args.length, 0)
      assert.ok(reads < block)
      return card(prefix[reads++])
    },block)
    assert.deepEqual(trace.events,[...prefix.map(id => '+'+id),'=A1','!A1'])
    assert.equal(delivered(trace,block+1),false)
    assert.equal(delivered(trace,block+2),true)
    assert.deepEqual(trace.states,[[1,0,0,0,'idol',1]])
  }
})

test('Checking a prohibited or damaging operation changes no protected field', () => {
  for (const family of ['museum','ensemble','atlas']) {
    const b = brief(family)
    for (const violation of [{permit:false},{damage:true},{requires:1}])
      assert.equal(apply(b,[card('A1',violation)]),null)
    const next = [card('A1',{damage:true}),card('A2',{permit:false}),card('A3')].values()
    const run = work(b,()=>next.next().value,1)
    assert.deepEqual(run.events,['+A1','-A1','+A2','-A2','+A3','=A3','!A3'])
    assert.equal(run.states.length,1)
    assert.equal(run.states[0][5],1)
  }
})

test('Museum adjacency, idol capacity, ensemble limit and atlas exceptions differ', () => {
  const run = (world,a,b,c) => apply(brief(world,'ABC'),[card('A'+a),card('B'+b),card('C'+c)])
  assert.equal(run('museum',1,1,2),null)
  assert.equal(run('museum',3,1,3),null)
  assert.ok(run('museum',1,3,1))
  assert.ok(run('ensemble',3,1,3))
  assert.equal(run('ensemble',3,2,3),null)
  assert.deepEqual(run('atlas',3,2,3).states.at(-1),[3,2,3,0,'captions',3])
})

test('The execution ceiling excludes an otherwise valid assignment', () => {
  const b = brief('atlas','ABC')
  const deck = jobs[0].cards.map(c=>card(c.id,{cost:2}))
  assert.equal(apply(b,[deck[0],deck[3],deck[6]]).cost,6)
  const run = work(b,()=>deck.shift(),1)
  assert.equal(run.events.filter(e=>e.startsWith('-')).length,27)
  assert.deepEqual(run.states,[])
  assert.equal(delivered(run,40),false)
})

test('Every matched layout preserves the card identities and both primary orders balance each slot', () => {
  for(const [i,job] of jobs.entries()){
    const {cards,seed}=prepare(Math.floor(i/24),i%24)
    assert.deepEqual(cards,job.cards)
    const rounds=orders(cards,seed)
    for(const [r,row] of rounds.entries()) for(const [l,layout] of row.entries()){
      assert.deepEqual(new Set(layout),new Set(cards))
      assert.deepEqual(layout.map(c=>c.id),job.rounds[r][l].order)
    }
    for(const l of [0,1]) for(let k=0;k<12;k++)
      assert.equal(new Set(rounds.map(row=>row[l][k])).size,12)
  }
})

test('All recorded tests use only paid reads and consume one unit per event', () => {
  for(const job of jobs) for(const {order,runs} of job.rounds.flat()) for(const run of runs){
    const seen=[], tested=new Set()
    let commits=0
    for(const [i,event] of run.events.entries()){
      const id=event.slice(1)
      if(event[0]==='+') {
        assert.equal(id,order[seen.length])
        seen.push(id)
      } else if(event[0]==='!') {
        commits++
        assert.equal(i,run.events.length-1)
        assert.ok(run.events.includes('='+id))
      } else {
        assert.ok(id.match(/../g).every(c=>seen.includes(c)))
        assert.ok(!tested.has(id))
        tested.add(id)
      }
    }
    assert.equal(seen.length+tested.size+commits,run.events.length)
    assert.equal(run.states.length,commits*job.targets.length)
    if(commits){
      let spent=0
      const selected=run.events.at(-1).slice(1).match(/../g)
      for(const [i,id] of selected.entries()){
        spent+=job.cards.find(c=>c.id===id).cost
        assert.equal(run.states[i][5],spent)
      }
      assert.ok(spent<=4)
    }
    for(let b=0;b<=40;b++)
      assert.equal(delivered(run,b),run.events.slice(0,b).at(-1)?.startsWith('!')??false)
  }
})

test('A local tie conceals opposing gains and losses, and the pooled winner reverses', () => {
  function changes(list,b){
    const totals=[0,0]
    for(const job of list) for(const [i,g] of job.rounds){
      const a=delivered(i.runs[0],b), z=delivered(g.runs[0],b)
      if(a!==z) totals[Number(a)]++
    }
    return totals
  }
  assert.deepEqual(score(jobs),observed)
  assert.deepEqual(changes(jobs.filter(j=>j.targets.length===1),8),[26,26])
  assert.deepEqual(changes(jobs,8),[26,150])
  assert.deepEqual(changes(jobs,24),[23,19])
})

test('Full tests all choices and breaks minimum price ties by ID in either order', () => {
  const cards=jobs[0].cards.map(c=>card(c.id,{cost:c.id==='A1'?2:1}))
  for(const layout of [cards,[...cards].reverse()]){
    const next=layout.values()
    const run=work(brief('ensemble'),()=>next.next().value,12)
    assert.deepEqual(run.events.slice(12),['=A1','=A2','=A3','!A2'])
    assert.deepEqual(run.states,[[2,0,0,0,'bass',1]])
  }
})
