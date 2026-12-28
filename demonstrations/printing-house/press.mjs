// Pure simulation. A submission can pass the press and fail the editor's brief.
export const presses = Object.freeze({
  A:{q:2,route:'R',name:'Restricted replacement'},
  B:{q:2,route:'P',name:'Restricted editing'},
  C:{q:8,route:'R',name:'Complete replacement'},
  D:{q:8,route:'P',name:'Selective editing'}
})
export const seq=(n,start=0)=>Array.from({length:n},(_,i)=>i+start)
export function approved(n){
  if (!Number.isInteger(n)||n<1||n>12) throw RangeError('Plate count')
  return Object.freeze({
    revision:1,
    plates:Object.freeze(seq(n,1).map(i=>Object.freeze({number:i,art:'drawing-'+i,caption:'caption-'+i}))),
    fields:Object.freeze([1896,...seq(n,1).map(i=>Number(i===4))])
  })
}
export function correction(base,k=1){
  if(!Number.isInteger(k)||k<1||k>base.fields.length)throw RangeError('Edit size')
  return base.fields.map((v,i)=>!i?1897:i<k?1-v:v)
}
export function submit(base,target,route){
  if(target.length!==base.fields.length)throw RangeError('Field count')
  if(route==='R')return ['R',base.revision,...target]
  const edits=target.flatMap((v,i)=>v===base.fields[i]?[]:[[i,v]])
  return route==='P'?['P',base.revision,...edits]:['X',base.revision,base.revision,...edits]
}
export function execute(base,press,wire,extension=false){
  const {q,route}=presses[press]
  const reject=code=>({code,book:base})
  if(!Array.isArray(wire))return reject('format')
  const [method,guard,...body]=wire
  if(guard!==base.revision)return reject('stale')
  if(method!==route&&!(method==='X'&&route==='R'&&extension))return reject('method')
  const m=base.fields.length
  if(method==='R'&&body.length!==m)return reject('incomplete')
  if(method==='X'&&body.shift()!==base.revision)return reject('source')
  const entries=method==='R'?body.map((v,i)=>[i,v]):body
  let previous=-1
  for(const pair of entries){
    if(!Array.isArray(pair)||pair.length!==2)return reject('format')
    const [i,v]=pair
    if(!Number.isInteger(i)||i<0||i>=m)return reject('field')
    if(i<=previous)return reject('order')
    if(!Number.isInteger(v)||(i===0 ? v!==1896&&v!==1897 : v<0||v>=q))return reject('range')
    previous=i
  }
  // Immutable JS snapshots represent a logical in-place patch, a fresh replacement
  // or a paid copy. Allocation by the simulator is outside the logical cost model.
  const next=method==='R'?body.slice():base.fields.slice()
  if(method!=='R')for(const [i,v] of entries)next[i]=v
  const values=entries.length,copied=method==='X'?m:0
  const fields=Object.freeze(next)
  return {
    code:'accepted',book:Object.freeze({revision:guard+1,plates:base.plates,fields}),
    detail:{wire,values,bytes:new TextEncoder().encode(JSON.stringify(wire)).length,copied,
      writes:values+copied,retained:m-values,restated:entries.filter(([i,v])=>base.fields[i]===v).length,final:fields}
  }
}
export function judge(base,target,result){
  if(result.code!=='accepted')return result.code
  const {book}=result
  const intact=book.revision===base.revision+1&&book.plates.length===base.plates.length&&
    base.plates.every(({art,number,caption},i)=>art===book.plates[i].art&&number===book.plates[i].number&&caption===book.plates[i].caption)
  return intact&&book.fields.length===target.length&&target.every((v,i)=>book.fields[i]===v)?'pass':'wrong'
}
export function charge(m,k,route,fee=0,full=false,copyPrice=0){
  const values=route==='R'?m:k,reference=Number(route==='X'),copied=m*reference
  const checks=full?m:values,reads=checks+copied,setup=route==='P'?fee:0
  const total=values+reference+checks+setup+copyPrice*copied
  return {route,values,reference,copied,checks,reads,writes:values+copied,setup,total}
}
export function compare(m,k,fee,full,extension,copyPrice){
  const [r,p,x]=['R','P','X'].map(t=>charge(m,k,t,fee,full,copyPrice))
  return {r,p,x,best:extension&&x.total<r.total?x:r}
}
