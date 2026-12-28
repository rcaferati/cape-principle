import assert from 'node:assert/strict'
import {hash} from './toolchain.mjs'
import {labels,sites,influence} from './design.mjs'

// The actual row includes both revision and identity. Every history has one
// reply per writer, so the set of actions plus order recovers every prefix.
export function play(handlers,h){
  const view={epoch:2,writer:0,rev:h.initial}
  let actions=0
  for(const r of h.events){
    const before=view.rev,writer=view.writer
    const wrote=handlers[r.w](r,view)
    if(wrote)actions|=1<<r.w
    if(view.rev!==(wrote?r.rev:before)||view.writer!==(wrote?r.w+1:writer)||view.epoch!==2)
      throw Error('Action and observed state disagree')
  }
  return actions
}

function run(program,orders){
  const traces=new Uint8Array(orders.length)
  for(let i=0;i<orders.length;i++)traces[i]=play(program,orders[i])
  return traces
}

export function influenceChecks(modules){
  const pairs=[]
  for(const w of sites){
    const [ok,failed]=influence(w)
    const [first,second]=ok.events
    for(const code of modules)for(const bank of ['d0','g0'])for(const handler of code[bank]){
      const writers=Array(5).fill(handler)
      assert.equal(play(writers,ok),1<<first.w)
      assert.equal(play(writers,failed),1<<second.w)
    }
    pairs.push([first.w+1,second.w+1])
  }
  return pairs
}

// Compare the first action that differs. All earlier states were identical.
// A later overwrite can conceal a fault in the terminal row.
export function compare(correct,observed,orders){
  let mask=0,extra=0,missed=0
  for(let i=0;i<orders.length;i++){
    const change=correct[i]^observed[i]
    if(!change)continue
    if(i<9){mask|=1<<i;continue}
    for(const r of orders[i].events)if(change&(1<<r.w)){
      if(observed[i]&(1<<r.w))extra++
      else missed++
      break
    }
  }
  return {mask,wrong:extra+missed,extra,missed}
}

export function replay(plan,modules,histories){
  const install=(prefix,global=0,site=-1,choice=-1,skip=0)=>modules.map(bank=>
    plan.map((orig,i)=>{
      const variant=prefix==='d'&&i===site?skip:global
      return bank[prefix+variant][i===site&&choice>=0?choice:orig]
    }))
  function twins(handlers){
    const a=run(handlers[0],histories),b=run(handlers[1],histories)
    assert.deepEqual(a,b,'JS and TS disagree')
    return a
  }
  const correct=twins(install('d'))
  assert.deepEqual(correct,twins(install('g')))
  assert(correct.subarray(15,135).includes(31),'Five interacting publications required')
  const output={trace:hash(correct),mask:[],wrong:[],extra:[],missed:[]}
  const add=actions=>{
    const delta=compare(correct,actions,histories)
    assert(delta.mask>0&&delta.wrong>0,'Missing public or reserved witness')
    for(const key of Object.keys(delta))output[key].push(delta[key])
  }
  for(const w of sites){
    for(let p=0;p<labels.length;p++)if(p!==plan[w]){
      const faulty=twins(install('d',0,w,p))
      assert.deepEqual(faulty,twins(install('g',0,w,p)),'Substitution has different consequences')
      add(faulty)
    }
    for(let skip=1;skip<=3;skip++){
      add(twins(install('d',0,w,-1,skip)))
      // A local request to omit a check has no effect on the common commit.
      assert.deepEqual(twins(install('g',0,w,-1,skip)),correct,'A local edit escaped the guard')
    }
  }
  for(let global=1;global<=3;global++)add(twins(install('g',global)))
  return output
}
