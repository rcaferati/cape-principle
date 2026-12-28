// Offline design search. Keep the first matched fixture passing the structural
// checks, before computing any behavior estimates. This is not a launch seed.
import {objectives} from '../design.mjs'

const policies='MRFSA'
const targets=['MRFSA','RFSAM','FSAMR','SAMRF','AMRFS','MFARS']
const rotations=['RFS','RSF','FRS','FSR','SRF','SFR']
const sites=[0,1,2,3,4]
const bits=Array.from({length:1024},(_,i)=>i.toString(2).split('1').length-1)
const size=n=>bits[n&1023]+bits[n>>10]
const full=(1<<20)-1
const triples=[]
for(let i=0;i<7;i++)for(let j=i+1;j<8;j++)for(let k=j+1;k<9;k++)triples.push([i,j,k])

export function rng(seed){
  const next=n=>Math.floor((seed=(Math.imul(1664525,seed)+1013904223)>>>0)*n/2**32)
  function shuffle(array){
    for(let i=array.length-1;i>0;i--){
      const j=next(i+1)
      ;[array[i],array[j]]=[array[j],array[i]]
    }
    return array
  }
  return {next,shuffle}
}

// In a fresh trial, permission determines the first diverging action.
// In a competing trial only a successful reply newer than the reference
// row can expose a policy substitution. Full program replay checks this
// shortcut independently of construction.
const accepts=(goal,mode)=>goal==='A'||goal===mode
function cell(goal,mode){
  let mask=0
  for(const other of policies)if(other!==goal)
    mask=2*mask+Number(accepts(goal,mode)!==accepts(other,mode))
  return mask
}
const permissions=Object.fromEntries([...policies].map(g=>
  [g,Object.fromEntries([...'RFS'].map(m=>[m,cell(g,m)]))]))
function staticMasks(rows,id){
  return rows.map(row=>sites.reduce((mask,w)=>mask|(permissions[id[w]][row[w]]<<(4*w)),0))
}
function check(masks){
  let best=0,total=0,wins=0,all=0
  for(const mask of masks)all|=mask
  if(all!==full)return null
  for(const [i,j,k] of triples){
    const count=size(masks[i]|masks[j]|masks[k])
    total+=count
    if(count>best){best=count;wins=0}
    if(count===best)wins++
  }
  return {best,total,wins}
}
function competing(id,rows,base,timing){
  let blocked=0,failed=0,tie=0,stale=0
  const statuses=[]
  const actual=base.map((mask,i)=>{
    const {rev,failed:bad}=timing[i]
    let live=0,valid=mask
    for(const w of sites)if(bad.includes(String(w+1)))valid&=~(15<<(4*w))
    statuses.push(valid)
    for(const w of sites){
      const r=Number(rev[w])
      if(bad.includes(String(w+1))){
        if(accepts(id[w],rows[i][w])&&r>live)failed++
        continue
      }
      if(r<=live){
        valid&=~(15<<(4*w))
        if(accepts(id[w],rows[i][w])){
          blocked++
          if(r===live)tie++
          else stale++
        }
      }else if(accepts(id[w],rows[i][w]))live=r
    }
    return valid
  })
  if(!blocked||!failed||!tie||!stale)return null
  const summary=check(actual)
  return summary&&{...summary,actual,statuses}
}

function schedules({next,shuffle}){
  const failures=shuffle([true,true,true,true,true,false,false,false,false])
  return failures.map(fail=>{
    const rev=[1,2,3,4,5]
    const w=next(4)
    rev[w+1]=rev[w]
    if(next(2))rev[w]++
    return {rev:rev.join(''),failed:fail?String(next(5)+1):''}
  })
}

export function fixture(index){
  const key=objectives[index].id,id=targets[index],rotation=rotations[index]
  const {shuffle,next}=rng(61793+index*7919)
  const bag=[...rotation].map((m,i)=>m.repeat(i+2)).join('')
  let searched=0
  for(let draw=1;draw<=500000;draw++){
    const columns=sites.map(()=>shuffle([...bag]))
    const a=Array.from({length:9},(_,r)=>columns.map(c=>c[r]).join(''))
    if(new Set(a).size!==9)continue
    const am=staticMasks(a,id),first=check(am)
    if(first?.best!==19)continue
    const perm=shuffle([...sites])
    const b=a.map(row=>perm.map(w=>row[w]).join(''))
    const bm=staticMasks(b,id),second=check(bm)
    if(second?.best!==20||second.wins<3||second.total!==first.total)continue
    for(let attempt=1;attempt<=3000;attempt++){
      searched++
      const timing=schedules({next,shuffle})
      const limited=competing(id,a,am,timing)
      if(limited?.best!==19)continue
      const expressive=competing(id,b,bm,timing)
      if(expressive?.best!==20||expressive.total!==limited.total||expressive.wins!==1)continue
      // Multiple apparently complete sets remain if one handles failures but
      // ignores the shared row. Make the ordering effect observable.
      if(check(expressive.statuses).wins<2)continue
      return {id,key,a,b,timing,rotation,perm,draw,attempt,searched}
    }
  }
  throw Error('No matched fixture for '+id)
}
